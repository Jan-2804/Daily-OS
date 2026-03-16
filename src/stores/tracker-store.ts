import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { TrackerEntry, TrackerType, TrackerStats, TrackerConfig } from '@/types';

interface TrackerState {
  // Data
  trackerEntries: TrackerEntry[];
  selectedDate: Date;
  
  // Tracker Configurations
  trackerConfigs: Record<TrackerType, TrackerConfig>;
  
  // UI State
  activeTracker: TrackerType | null;
  viewMode: 'day' | 'week' | 'month';
  
  // Actions - CRUD
  setEntries: (entries: TrackerEntry[]) => void;
  addEntry: (entry: TrackerEntry) => void;
  updateEntry: (id: string, updates: Partial<TrackerEntry>) => void;
  deleteEntry: (id: string) => void;
  
  // Quick Actions
  logEntry: (type: TrackerType, value: number, notes?: string) => void;
  updateTodayEntry: (type: TrackerType, value: number, notes?: string) => void;
  
  // Selection
  setSelectedDate: (date: Date) => void;
  setActiveTracker: (type: TrackerType | null) => void;
  
  // UI Actions
  setViewMode: (mode: 'day' | 'week' | 'month') => void;
  
  // Configuration
  updateTrackerConfig: (type: TrackerType, config: Partial<TrackerConfig>) => void;
  
  // Stats
  getEntriesByDate: (date: Date) => TrackerEntry[];
  getEntriesByType: (type: TrackerType) => TrackerEntry[];
  getEntriesByTypeAndDate: (type: TrackerType, date: Date) => TrackerEntry[];
  getTodayEntries: () => TrackerEntry[];
  getEntryByTypeForToday: (type: TrackerType) => TrackerEntry | undefined;
  getStats: (type: TrackerType, period: 'week' | 'month') => TrackerStats;
  getAverageValue: (type: TrackerType, period: 'week' | 'month') => number;
  getTrend: (type: TrackerType) => 'up' | 'down' | 'stable';
  getProgress: (type: TrackerType) => number;
}

// Default tracker configurations
const defaultTrackerConfigs: Record<TrackerType, TrackerConfig> = {
  mood: {
    type: 'mood',
    name: 'Mood',
    icon: '😊',
    unit: '',
    targetValue: 7,
    color: '#f59e0b',
    min: 1,
    max: 10,
    step: 1,
  },
  water: {
    type: 'water',
    name: 'Water',
    icon: '💧',
    unit: 'ml',
    targetValue: 2000,
    color: '#3b82f6',
    min: 0,
    max: 5000,
    step: 250,
  },
  steps: {
    type: 'steps',
    name: 'Steps',
    icon: '👟',
    unit: 'steps',
    targetValue: 10000,
    color: '#10b981',
    min: 0,
    max: 30000,
    step: 100,
  },
  sleep: {
    type: 'sleep',
    name: 'Sleep',
    icon: '😴',
    unit: 'hours',
    targetValue: 8,
    color: '#8b5cf6',
    min: 0,
    max: 24,
    step: 0.5,
  },
  energy: {
    type: 'energy',
    name: 'Energy',
    icon: '⚡',
    unit: '',
    targetValue: 7,
    color: '#ef4444',
    min: 1,
    max: 10,
    step: 1,
  },
  stress: {
    type: 'stress',
    name: 'Stress',
    icon: '😰',
    unit: '',
    targetValue: 3,
    color: '#f97316',
    min: 1,
    max: 10,
    step: 1,
  },
  screen_time: {
    type: 'screen_time',
    name: 'Screen Time',
    icon: '📱',
    unit: 'hours',
    targetValue: 4,
    color: '#6366f1',
    min: 0,
    max: 24,
    step: 0.5,
  },
  learning: {
    type: 'learning',
    name: 'Learning',
    icon: '📚',
    unit: 'minutes',
    targetValue: 60,
    color: '#14b8a6',
    min: 0,
    max: 480,
    step: 15,
  },
  exercise: {
    type: 'exercise',
    name: 'Exercise',
    icon: '🏃',
    unit: 'minutes',
    targetValue: 30,
    color: '#ec4899',
    min: 0,
    max: 300,
    step: 5,
  },
  weight: {
    type: 'weight',
    name: 'Weight',
    icon: '⚖️',
    unit: 'kg',
    targetValue: 70,
    color: '#64748b',
    min: 30,
    max: 200,
    step: 0.1,
  },
  meditation: {
    type: 'meditation',
    name: 'Meditation',
    icon: '🧘',
    unit: 'minutes',
    targetValue: 20,
    color: '#a855f7',
    min: 0,
    max: 120,
    step: 5,
  },
  reading: {
    type: 'reading',
    name: 'Reading',
    icon: '📖',
    unit: 'minutes',
    targetValue: 30,
    color: '#84cc16',
    min: 0,
    max: 300,
    step: 5,
  },
};

// Helper to get date string
const getDateString = (date: Date): string => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split('T')[0];
};

export const useTrackerStore = create<TrackerState>()(
  persist(
    (set, get) => ({
      // Initial Data
      trackerEntries: [],
      selectedDate: new Date(),
      
      // Default configurations
      trackerConfigs: defaultTrackerConfigs,
      
      // UI State
      activeTracker: null,
      viewMode: 'day',
      
      // CRUD Actions
      setEntries: (entries) => set({ trackerEntries: entries }),
      
      addEntry: (entry) => set((state) => ({
        trackerEntries: [...state.trackerEntries, entry]
      })),
      
      updateEntry: (id, updates) => set((state) => ({
        trackerEntries: state.trackerEntries.map((entry) =>
          entry.id === id 
            ? { ...entry, ...updates, updatedAt: new Date() }
            : entry
        ),
      })),
      
      deleteEntry: (id) => set((state) => ({
        trackerEntries: state.trackerEntries.filter((entry) => entry.id !== id)
      })),
      
      // Quick Actions
      logEntry: (type, value, notes) => {
        const state = get();
        const today = getDateString(new Date());
        
        // Check if entry already exists for today
        const existingEntry = state.trackerEntries.find(
          (e) => e.type === type && getDateString(e.date) === today
        );
        
        if (existingEntry) {
          // Update existing entry
          set({
            trackerEntries: state.trackerEntries.map((e) =>
              e.id === existingEntry.id 
                ? { 
                    ...e, 
                    value: e.value + value,
                    notes: notes || e.notes,
                    updatedAt: new Date() 
                  }
                : e
            ),
          });
        } else {
          // Create new entry
          const config = state.trackerConfigs[type];
          const newEntry: TrackerEntry = {
            id: `${type}-${Date.now()}`,
            userId: '',
            type,
            value,
            unit: config.unit,
            notes,
            date: new Date(),
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set({ trackerEntries: [...state.trackerEntries, newEntry] });
        }
      },
      
      updateTodayEntry: (type, value, notes) => {
        const state = get();
        const today = getDateString(new Date());
        
        const existingEntry = state.trackerEntries.find(
          (e) => e.type === type && getDateString(e.date) === today
        );
        
        if (existingEntry) {
          set({
            trackerEntries: state.trackerEntries.map((e) =>
              e.id === existingEntry.id 
                ? { 
                    ...e, 
                    value,
                    notes: notes || e.notes,
                    updatedAt: new Date() 
                  }
                : e
            ),
          });
        } else {
          const config = state.trackerConfigs[type];
          const newEntry: TrackerEntry = {
            id: `${type}-${Date.now()}`,
            userId: '',
            type,
            value,
            unit: config.unit,
            notes,
            date: new Date(),
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set({ trackerEntries: [...state.trackerEntries, newEntry] });
        }
      },
      
      // Selection
      setSelectedDate: (date) => set({ selectedDate: date }),
      
      setActiveTracker: (type) => set({ activeTracker: type }),
      
      // UI Actions
      setViewMode: (mode) => set({ viewMode: mode }),
      
      // Configuration
      updateTrackerConfig: (type, config) => set((state) => ({
        trackerConfigs: {
          ...state.trackerConfigs,
          [type]: { ...state.trackerConfigs[type], ...config }
        }
      })),
      
      // Stats
      getEntriesByDate: (date) => {
        const state = get();
        const dateStr = getDateString(date);
        
        return state.trackerEntries.filter(
          (entry) => getDateString(entry.date) === dateStr
        );
      },
      
      getEntriesByType: (type) => {
        const state = get();
        return state.trackerEntries.filter((entry) => entry.type === type);
      },
      
      getEntriesByTypeAndDate: (type, date) => {
        const state = get();
        const dateStr = getDateString(date);
        
        return state.trackerEntries.filter(
          (entry) => entry.type === type && getDateString(entry.date) === dateStr
        );
      },
      
      getTodayEntries: () => {
        const state = get();
        const today = getDateString(new Date());
        
        return state.trackerEntries.filter(
          (entry) => getDateString(entry.date) === today
        );
      },
      
      getEntryByTypeForToday: (type) => {
        const state = get();
        const today = getDateString(new Date());
        
        return state.trackerEntries.find(
          (entry) => entry.type === type && getDateString(entry.date) === today
        );
      },
      
      getStats: (type, period) => {
        const state = get();
        const entries = state.getEntriesByType(type);
        const days = period === 'week' ? 7 : 30;
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const startDate = new Date(today);
        startDate.setDate(startDate.getDate() - days + 1);
        
        const relevantEntries = entries.filter((entry) => {
          const entryDate = new Date(entry.date);
          entryDate.setHours(0, 0, 0, 0);
          return entryDate >= startDate && entryDate <= today;
        });
        
        if (relevantEntries.length === 0) {
          return {
            type,
            total: 0,
            average: 0,
            max: 0,
            min: 0,
            trend: 'stable',
            changePercent: 0,
          };
        }
        
        const values = relevantEntries.map((e) => e.value);
        const total = values.reduce((sum, v) => sum + v, 0);
        const average = total / values.length;
        const max = Math.max(...values);
        const min = Math.min(...values);
        
        // Calculate trend
        const trend = state.getTrend(type);
        
        // Calculate change percent
        const firstHalf = values.slice(0, Math.floor(values.length / 2));
        const secondHalf = values.slice(Math.floor(values.length / 2));
        
        const firstAvg = firstHalf.length > 0 
          ? firstHalf.reduce((sum, v) => sum + v, 0) / firstHalf.length 
          : 0;
        const secondAvg = secondHalf.length > 0 
          ? secondHalf.reduce((sum, v) => sum + v, 0) / secondHalf.length 
          : 0;
        
        const changePercent = firstAvg > 0 
          ? Math.round(((secondAvg - firstAvg) / firstAvg) * 100) 
          : 0;
        
        return {
          type,
          total,
          average: Math.round(average * 100) / 100,
          max,
          min,
          trend,
          changePercent,
        };
      },
      
      getAverageValue: (type, period) => {
        const stats = get().getStats(type, period);
        return stats.average;
      },
      
      getTrend: (type) => {
        const state = get();
        const entries = state.getEntriesByType(type);
        
        if (entries.length < 2) return 'stable';
        
        // Sort entries by date
        const sorted = [...entries].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );
        
        // Compare last 3 entries to previous 3
        const recentValues = sorted.slice(-3).map((e) => e.value);
        const previousValues = sorted.slice(-6, -3).map((e) => e.value);
        
        if (previousValues.length === 0) return 'stable';
        
        const recentAvg = recentValues.reduce((sum, v) => sum + v, 0) / recentValues.length;
        const previousAvg = previousValues.reduce((sum, v) => sum + v, 0) / previousValues.length;
        
        const threshold = 0.05; // 5% threshold
        const change = (recentAvg - previousAvg) / previousAvg;
        
        if (change > threshold) return 'up';
        if (change < -threshold) return 'down';
        return 'stable';
      },
      
      getProgress: (type) => {
        const state = get();
        const todayEntry = state.getEntryByTypeForToday(type);
        const config = state.trackerConfigs[type];
        
        if (!todayEntry) return 0;
        
        // For stress, lower is better
        if (type === 'stress') {
          const progress = (config.targetValue / todayEntry.value) * 100;
          return Math.min(100, Math.round(progress));
        }
        
        // For screen_time, target is maximum
        if (type === 'screen_time') {
          const progress = (config.targetValue / todayEntry.value) * 100;
          return Math.min(100, Math.round(progress));
        }
        
        const progress = (todayEntry.value / config.targetValue) * 100;
        return Math.min(100, Math.round(progress));
      },
    }),
    {
      name: 'daily-os-tracker',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        trackerEntries: state.trackerEntries,
        trackerConfigs: state.trackerConfigs,
        viewMode: state.viewMode,
      }),
    }
  )
);
