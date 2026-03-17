import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Habit, HabitLog, HabitStats, HabitFrequency } from '@/types';

// Extended Habit type for store usage
interface StoreHabit extends Omit<Habit, 'logs'> {
  currentStreak: number
  longestStreak: number
  isActive: boolean
  logs?: HabitLog[]
}

interface HabitState {
  // Data
  habits: StoreHabit[];
  habitLogs: Record<string, HabitLog[]>; // habitId -> logs
  selectedHabit: StoreHabit | null;
  
  // UI State
  viewMode: 'list' | 'calendar' | 'stats';
  selectedDate: Date;
  isFormOpen: boolean;
  editingHabit: StoreHabit | null;
  
  // Actions - CRUD
  setHabits: (habits: StoreHabit[]) => void;
  addHabit: (habit: StoreHabit) => void;
  updateHabit: (id: string, updates: Partial<StoreHabit>) => void;
  deleteHabit: (id: string) => void;
  
  // Logging
  logHabit: (habitId: string, date: Date, data?: Partial<HabitLog>) => void;
  unlogHabit: (habitId: string, date: Date) => void;
  updateLog: (habitId: string, logId: string, updates: Partial<HabitLog>) => void;
  
  // Stats
  calculateStreak: (habitId: string) => number;
  calculateSuccessRate: (habitId: string, period: 'week' | 'month') => number;
  getHabitStats: (habitId: string) => HabitStats;
  
  // Selection
  selectHabit: (habit: StoreHabit | null) => void;
  setSelectedDate: (date: Date) => void;
  
  // UI Actions
  setViewMode: (mode: 'list' | 'calendar' | 'stats') => void;
  openForm: (habit?: StoreHabit) => void;
  closeForm: () => void;
  
  // Helpers
  getHabitsForDay: (date: Date) => StoreHabit[];
  isHabitCompletedOnDate: (habitId: string, date: Date) => boolean;
  getLogsForDate: (date: Date) => HabitLog[];
  getLogsForHabitAndDate: (habitId: string, date: Date) => HabitLog | undefined;
  getActiveHabits: () => StoreHabit[];
}

// Helper function to check if a habit is scheduled for a specific day
const isHabitScheduledForDay = (habit: { frequency: string; daysOfWeek?: number[] | null }, date: Date): boolean => {
  const dayOfWeek = date.getDay();
  
  switch (habit.frequency) {
    case 'daily':
      return true;
    case 'weekly':
      // Weekly habits are shown every day, but tracked weekly
      return true;
    case 'custom':
      if (!habit.daysOfWeek || habit.daysOfWeek.length === 0) return false;
      return habit.daysOfWeek.includes(dayOfWeek);
    default:
      return true;
  }
};

// Helper to get date string for comparison
const getDateString = (date: Date): string => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split('T')[0];
};

export const useHabitStore = create<HabitState>()(
  persist(
    (set, get) => ({
      // Initial Data
      habits: [],
      habitLogs: {},
      selectedHabit: null,
      
      // Initial UI State
      viewMode: 'list',
      selectedDate: new Date(),
      isFormOpen: false,
      editingHabit: null,
      
      // CRUD Actions
      setHabits: (habits) => set({ habits }),
      
      addHabit: (habit) => set((state) => ({
        habits: [...state.habits, habit],
        habitLogs: { ...state.habitLogs, [habit.id]: [] }
      })),
      
      updateHabit: (id, updates) => set((state) => ({
        habits: state.habits.map((habit) =>
          habit.id === id ? { ...habit, ...updates, updatedAt: new Date() } : habit
        ),
        selectedHabit: state.selectedHabit?.id === id 
          ? { ...state.selectedHabit, ...updates, updatedAt: new Date() }
          : state.selectedHabit,
      })),
      
      deleteHabit: (id) => set((state) => {
        const { [id]: _, ...remainingLogs } = state.habitLogs;
        return {
          habits: state.habits.filter((habit) => habit.id !== id),
          habitLogs: remainingLogs,
          selectedHabit: state.selectedHabit?.id === id ? null : state.selectedHabit,
        };
      }),
      
      // Logging
      logHabit: (habitId, date, data) => set((state) => {
        const logs = state.habitLogs[habitId] || [];
        const dateStr = getDateString(date);
        
        // Check if already logged for this date
        const existingLogIndex = logs.findIndex(
          (log) => getDateString(new Date(log.date)) === dateStr
        );
        
        const newLog: HabitLog = {
          id: data?.id || `${habitId}-${dateStr}`,
          habitId,
          userId: data?.userId || '',
          date: new Date(date),
          completed: data?.completed ?? true,
          count: data?.count ?? 1,
          note: data?.note,
          createdAt: existingLogIndex >= 0 ? logs[existingLogIndex].createdAt : new Date(),
        };
        
        let updatedLogs: HabitLog[];
        if (existingLogIndex >= 0) {
          updatedLogs = [...logs];
          updatedLogs[existingLogIndex] = newLog;
        } else {
          updatedLogs = [...logs, newLog];
        }
        
        // Update habit stats
        const habit = state.habits.find((h) => h.id === habitId);
        const streak = get().calculateStreak(habitId);
        
        return {
          habitLogs: {
            ...state.habitLogs,
            [habitId]: updatedLogs,
          },
          habits: habit ? state.habits.map((h) =>
            h.id === habitId
              ? {
                  ...h,
                  totalCompletions: h.totalCompletions + (existingLogIndex >= 0 ? 0 : 1),
                  currentStreak: streak,
                  longestStreak: Math.max(h.longestStreak, streak),
                  updatedAt: new Date(),
                }
              : h
          ) : state.habits,
        };
      }),
      
      unlogHabit: (habitId, date) => set((state) => {
        const logs = state.habitLogs[habitId] || [];
        const dateStr = getDateString(date);
        
        const updatedLogs = logs.filter(
          (log) => getDateString(new Date(log.date)) !== dateStr
        );
        
        const streak = get().calculateStreak(habitId);
        
        return {
          habitLogs: {
            ...state.habitLogs,
            [habitId]: updatedLogs,
          },
          habits: state.habits.map((h) =>
            h.id === habitId
              ? {
                  ...h,
                  totalCompletions: Math.max(0, h.totalCompletions - 1),
                  currentStreak: streak,
                  updatedAt: new Date(),
                }
              : h
          ),
        };
      }),
      
      updateLog: (habitId, logId, updates) => set((state) => {
        const logs = state.habitLogs[habitId] || [];
        
        return {
          habitLogs: {
            ...state.habitLogs,
            [habitId]: logs.map((log) =>
              log.id === logId ? { ...log, ...updates } : log
            ),
          },
        };
      }),
      
      // Stats
      calculateStreak: (habitId) => {
        const state = get();
        const habit = state.habits.find((h) => h.id === habitId);
        if (!habit) return 0;
        
        const logs = state.habitLogs[habitId] || [];
        if (logs.length === 0) return 0;
        
        // Sort logs by date descending
        const sortedLogs = [...logs].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        
        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);
        
        for (const log of sortedLogs) {
          const logDate = new Date(log.date);
          logDate.setHours(0, 0, 0, 0);
          
          const diffDays = Math.floor(
            (currentDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24)
          );
          
          if (diffDays > 1) break;
          
          if (log.completed) {
            streak++;
            currentDate = logDate;
          } else {
            break;
          }
        }
        
        return streak;
      },
      
      calculateSuccessRate: (habitId, period) => {
        const state = get();
        const habit = state.habits.find((h) => h.id === habitId);
        if (!habit) return 0;
        
        const logs = state.habitLogs[habitId] || [];
        const days = period === 'week' ? 7 : 30;
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const startDate = new Date(today);
        startDate.setDate(startDate.getDate() - days + 1);
        
        const relevantLogs = logs.filter((log) => {
          const logDate = new Date(log.date);
          logDate.setHours(0, 0, 0, 0);
          return logDate >= startDate && logDate <= today;
        });
        
        // Count expected days based on frequency
        let expectedDays = 0;
        for (let i = 0; i < days; i++) {
          const checkDate = new Date(startDate);
          checkDate.setDate(checkDate.getDate() + i);
          if (isHabitScheduledForDay(habit, checkDate)) {
            expectedDays++;
          }
        }
        
        if (expectedDays === 0) return 0;
        
        const completedDays = relevantLogs.filter((log) => log.completed).length;
        return Math.round((completedDays / expectedDays) * 100);
      },
      
      getHabitStats: (habitId) => {
        const state = get();
        const habit = state.habits.find((h) => h.id === habitId);
        
        if (!habit) {
          return {
            currentStreak: 0,
            longestStreak: 0,
            totalCompletions: 0,
            successRate: 0,
            weeklyCompletion: [],
            monthlyCompletion: [],
          };
        }
        
        const logs = state.habitLogs[habitId] || [];
        
        // Weekly completion (last 7 days)
        const weeklyCompletion: number[] = [];
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dayLogs = logs.filter((log) => 
            getDateString(new Date(log.date)) === getDateString(date)
          );
          weeklyCompletion.push(dayLogs.some((l) => l.completed) ? 1 : 0);
        }
        
        // Monthly completion (last 30 days)
        const monthlyCompletion: number[] = [];
        for (let i = 29; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dayLogs = logs.filter((log) => 
            getDateString(new Date(log.date)) === getDateString(date)
          );
          monthlyCompletion.push(dayLogs.some((l) => l.completed) ? 1 : 0);
        }
        
        return {
          currentStreak: habit.currentStreak,
          longestStreak: habit.longestStreak,
          totalCompletions: habit.totalCompletions,
          successRate: get().calculateSuccessRate(habitId, 'month'),
          weeklyCompletion,
          monthlyCompletion,
        };
      },
      
      // Selection
      selectHabit: (habit) => set({ selectedHabit: habit }),
      
      setSelectedDate: (date) => set({ selectedDate: date }),
      
      // UI Actions
      setViewMode: (mode) => set({ viewMode: mode }),
      
      openForm: (habit) => set({ 
        isFormOpen: true, 
        editingHabit: habit || null 
      }),
      
      closeForm: () => set({ 
        isFormOpen: false, 
        editingHabit: null 
      }),
      
      // Helpers
      getHabitsForDay: (date) => {
        const state = get();
        return state.habits.filter((habit) => {
          if (!habit.isActive) return false;
          
          // Check if habit has started
          const habitStart = new Date(habit.startDate);
          habitStart.setHours(0, 0, 0, 0);
          const targetDate = new Date(date);
          targetDate.setHours(0, 0, 0, 0);
          
          if (targetDate < habitStart) return false;
          
          // Check if habit has ended
          if (habit.endDate) {
            const habitEnd = new Date(habit.endDate);
            habitEnd.setHours(23, 59, 59, 999);
            if (targetDate > habitEnd) return false;
          }
          
          return isHabitScheduledForDay(habit, date);
        });
      },
      
      isHabitCompletedOnDate: (habitId, date) => {
        const state = get();
        const logs = state.habitLogs[habitId] || [];
        const dateStr = getDateString(date);
        
        return logs.some(
          (log) => getDateString(new Date(log.date)) === dateStr && log.completed
        );
      },
      
      getLogsForDate: (date) => {
        const state = get();
        const dateStr = getDateString(date);
        const allLogs: HabitLog[] = [];
        
        Object.values(state.habitLogs).forEach((logs) => {
          logs.forEach((log) => {
            if (getDateString(new Date(log.date)) === dateStr) {
              allLogs.push(log);
            }
          });
        });
        
        return allLogs;
      },
      
      getLogsForHabitAndDate: (habitId, date) => {
        const state = get();
        const logs = state.habitLogs[habitId] || [];
        const dateStr = getDateString(date);
        
        return logs.find((log) => getDateString(new Date(log.date)) === dateStr);
      },
      
      getActiveHabits: () => {
        const state = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        return state.habits.filter((habit) => {
          if (!habit.isActive) return false;
          
          const startDate = new Date(habit.startDate);
          startDate.setHours(0, 0, 0, 0);
          
          if (habit.endDate) {
            const endDate = new Date(habit.endDate);
            endDate.setHours(23, 59, 59, 999);
            return today >= startDate && today <= endDate;
          }
          
          return today >= startDate;
        });
      },
    }),
    {
      name: 'daily-os-habits',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        habits: state.habits,
        habitLogs: state.habitLogs,
        viewMode: state.viewMode,
      }),
    }
  )
);
