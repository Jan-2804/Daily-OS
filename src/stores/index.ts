// ============================================
// TASK STORE
// ============================================

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Task, Subtask, TaskFilter, TaskSort, TaskPriority, TaskStatus, Category, Tag, Folder } from '@/types'

interface TaskState {
  tasks: Task[]
  subtasks: Subtask[]
  categories: Category[]
  tags: Tag[]
  folders: Folder[]
  selectedTask: Task | null
  filter: TaskFilter
  sort: TaskSort
  sortBy: 'order' | 'dueDate' | 'priority' | 'createdAt' | 'title'
  isLoading: boolean
  isFormOpen: boolean
  
  // Actions
  setTasks: (tasks: Task[]) => void
  addTask: (task: Task) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  completeTask: (id: string) => void
  uncompleteTask: (id: string) => void
  setSelectedTask: (task: Task | null) => void
  
  // Form Actions
  openForm: (task?: Task) => void
  closeForm: () => void
  
  // Reorder Actions
  reorderTasks: (fromIndex: number, toIndex: number) => void
  
  // Subtask Actions
  addSubtask: (taskId: string, subtask: Subtask) => void
  updateSubtask: (id: string, updates: Partial<Subtask>) => void
  deleteSubtask: (id: string) => void
  toggleSubtask: (id: string) => void
  
  // Category Actions
  setCategories: (categories: Category[]) => void
  addCategory: (category: Category) => void
  updateCategory: (id: string, updates: Partial<Category>) => void
  deleteCategory: (id: string) => void
  
  // Tag Actions
  setTags: (tags: Tag[]) => void
  addTag: (tag: Tag) => void
  
  // Folder Actions
  setFolders: (folders: Folder[]) => void
  addFolder: (folder: Folder) => void
  
  // Filter & Sort
  setFilter: (filter: Partial<TaskFilter>) => void
  setSort: (sort: TaskSort) => void
  setSortBy: (sortBy: TaskState['sortBy']) => void
  resetFilter: () => void
  
  // Computed
  getFilteredTasks: () => Task[]
  getTasksByDate: (date: Date) => Task[]
  getTodayTasks: () => Task[]
  getCompletedTasks: () => Task[]
  getPendingTasks: () => Task[]
  getOverdueTasks: () => Task[]
  
  // Loading
  setLoading: (loading: boolean) => void
}

const defaultFilter: TaskFilter = {
  status: 'all',
  priority: 'all',
  categoryId: 'all',
  dateRange: { start: null, end: null },
  search: '',
  showCompleted: true,
}

const defaultSort: TaskSort = {
  field: 'dueDate',
  direction: 'asc',
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      subtasks: [],
      categories: [],
      tags: [],
      folders: [],
      selectedTask: null,
      filter: defaultFilter,
      sort: defaultSort,
      sortBy: 'dueDate',
      isLoading: false,
      isFormOpen: false,

      setTasks: (tasks) => set({ tasks }),
      
      addTask: (task) => set((state) => ({ 
        tasks: [...state.tasks, task] 
      })),
      
      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map((t) => 
          t.id === id ? { ...t, ...updates, updatedAt: new Date() } : t
        ),
      })),
      
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id),
        subtasks: state.subtasks.filter((s) => s.taskId !== id),
      })),
      
      completeTask: (id) => set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === id
            ? { ...t, completed: true, completedAt: new Date(), status: 'completed' as TaskStatus }
            : t
        ),
      })),
      
      uncompleteTask: (id) => set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === id
            ? { ...t, completed: false, completedAt: null, status: 'todo' as TaskStatus }
            : t
        ),
      })),
      
      setSelectedTask: (task) => set({ selectedTask: task }),
      
      // Form Actions
      openForm: (task) => set({ isFormOpen: true, selectedTask: task || null }),
      closeForm: () => set({ isFormOpen: false, selectedTask: null }),
      
      // Reorder Actions
      reorderTasks: (fromIndex, toIndex) => set((state) => {
        const newTasks = [...state.tasks]
        const [removed] = newTasks.splice(fromIndex, 1)
        newTasks.splice(toIndex, 0, removed)
        return { tasks: newTasks }
      }),
      
      // Subtask Actions
      addSubtask: (taskId, subtask) => set((state) => ({
        subtasks: [...state.subtasks, subtask],
        tasks: state.tasks.map((t) =>
          t.id === taskId
            ? { ...t, subtasks: [...(t.subtasks || []), subtask] }
            : t
        ),
      })),
      
      updateSubtask: (id, updates) => set((state) => ({
        subtasks: state.subtasks.map((s) =>
          s.id === id ? { ...s, ...updates } : s
        ),
      })),
      
      deleteSubtask: (id) => set((state) => ({
        subtasks: state.subtasks.filter((s) => s.id !== id),
      })),
      
      toggleSubtask: (id) => set((state) => ({
        subtasks: state.subtasks.map((s) =>
          s.id === id ? { ...s, completed: !s.completed } : s
        ),
      })),
      
      // Category Actions
      setCategories: (categories) => set({ categories }),
      addCategory: (category) => set((state) => ({
        categories: [...state.categories, category],
      })),
      updateCategory: (id, updates) => set((state) => ({
        categories: state.categories.map((c) =>
          c.id === id ? { ...c, ...updates } : c
        ),
      })),
      deleteCategory: (id) => set((state) => ({
        categories: state.categories.filter((c) => c.id !== id),
      })),
      
      // Tag Actions
      setTags: (tags) => set({ tags }),
      addTag: (tag) => set((state) => ({
        tags: [...state.tags, tag],
      })),
      
      // Folder Actions
      setFolders: (folders) => set({ folders }),
      addFolder: (folder) => set((state) => ({
        folders: [...state.folders, folder],
      })),
      
      // Filter & Sort
      setFilter: (filter) => set((state) => ({
        filter: { ...state.filter, ...filter },
      })),
      setSort: (sort) => set({ sort }),
      setSortBy: (sortBy) => set({ sortBy }),
      resetFilter: () => set({ filter: defaultFilter }),
      
      // Computed
      getFilteredTasks: () => {
        const { tasks, filter, sort } = get()
        let filtered = [...tasks]
        
        // Apply status filter
        if (filter.status !== 'all') {
          filtered = filtered.filter((t) => t.status === filter.status)
        }
        
        // Apply priority filter
        if (filter.priority !== 'all') {
          filtered = filtered.filter((t) => t.priority === filter.priority)
        }
        
        // Apply category filter
        if (filter.categoryId !== 'all') {
          filtered = filtered.filter((t) => t.categoryId === filter.categoryId)
        }
        
        // Apply date range
        if (filter.dateRange.start) {
          filtered = filtered.filter((t) => 
            t.dueDate && new Date(t.dueDate) >= filter.dateRange.start!
          )
        }
        if (filter.dateRange.end) {
          filtered = filtered.filter((t) => 
            t.dueDate && new Date(t.dueDate) <= filter.dateRange.end!
          )
        }
        
        // Apply search
        if (filter.search) {
          const search = filter.search.toLowerCase()
          filtered = filtered.filter((t) =>
            t.title.toLowerCase().includes(search) ||
            (t.description?.toLowerCase().includes(search))
          )
        }
        
        // Apply completed filter
        if (!filter.showCompleted) {
          filtered = filtered.filter((t) => !t.completed)
        }
        
        // Apply sorting
        filtered.sort((a, b) => {
          let comparison = 0
          switch (sort.field) {
            case 'dueDate':
              comparison = (a.dueDate ? new Date(a.dueDate).getTime() : Infinity) -
                          (b.dueDate ? new Date(b.dueDate).getTime() : Infinity)
              break
            case 'priority':
              const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 }
              comparison = priorityOrder[b.priority] - priorityOrder[a.priority]
              break
            case 'createdAt':
              comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
              break
            case 'title':
              comparison = a.title.localeCompare(b.title)
              break
            case 'duration':
              comparison = (a.duration || 0) - (b.duration || 0)
              break
          }
          return sort.direction === 'asc' ? comparison : -comparison
        })
        
        return filtered
      },
      
      getTasksByDate: (date) => {
        const { tasks } = get()
        const dateStr = date.toDateString()
        return tasks.filter((t) => 
          t.dueDate && new Date(t.dueDate).toDateString() === dateStr
        )
      },
      
      getTodayTasks: () => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)
        
        const { tasks } = get()
        return tasks.filter((t) => {
          if (!t.dueDate) return false
          const dueDate = new Date(t.dueDate)
          return dueDate >= today && dueDate < tomorrow
        })
      },
      
      getCompletedTasks: () => get().tasks.filter((t) => t.completed),
      getPendingTasks: () => get().tasks.filter((t) => !t.completed),
      
      getOverdueTasks: () => {
        const now = new Date()
        now.setHours(0, 0, 0, 0)
        const { tasks } = get()
        return tasks.filter((t) => {
          if (!t.dueDate || t.completed) return false
          const dueDate = new Date(t.dueDate)
          dueDate.setHours(23, 59, 59, 999)
          return dueDate < now
        })
      },
      
      // Loading
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'daily-os-tasks',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        tasks: state.tasks,
        categories: state.categories,
        tags: state.tags,
        folders: state.folders,
        filter: state.filter,
        sort: state.sort,
      }),
    }
  )
)

// ============================================
// HABIT STORE
// ============================================

import type { Habit, HabitLog } from '@/types'

interface HabitState {
  habits: Habit[]
  habitLogs: HabitLog[]
  selectedDate: Date
  selectedHabit: Habit | null
  isLoading: boolean
  
  // Actions
  setHabits: (habits: Habit[]) => void
  addHabit: (habit: Habit) => void
  updateHabit: (id: string, updates: Partial<Habit>) => void
  deleteHabit: (id: string) => void
  pauseHabit: (id: string) => void
  resumeHabit: (id: string) => void
  setSelectedHabit: (habit: Habit | null) => void
  
  // Log Actions
  setHabitLogs: (logs: HabitLog[]) => void
  logHabit: (habitId: string, date: Date, note?: string) => void
  unlogHabit: (habitId: string, date: Date) => void
  getLogsForDate: (date: Date) => HabitLog[]
  getLogsForHabit: (habitId: string) => HabitLog[]
  
  // Streak Actions
  updateStreak: (habitId: string) => void
  getStreak: (habitId: string) => number
  getBestStreak: (habitId: string) => number
  
  // Stats
  getHabitStats: (habitId: string) => {
    totalCompletions: number
    streak: number
    bestStreak: number
    completionRate: number
    currentLevel: number
  }
  
  // Date
  setSelectedDate: (date: Date) => void
  
  // Loading
  setLoading: (loading: boolean) => void
}

export const useHabitStore = create<HabitState>()(
  persist(
    (set, get) => ({
      habits: [],
      habitLogs: [],
      selectedDate: new Date(),
      selectedHabit: null,
      isLoading: false,
      
      setHabits: (habits) => set({ habits }),
      
      addHabit: (habit) => set((state) => ({
        habits: [...state.habits, habit],
      })),
      
      updateHabit: (id, updates) => set((state) => ({
        habits: state.habits.map((h) =>
          h.id === id ? { ...h, ...updates, updatedAt: new Date() } : h
        ),
      })),
      
      deleteHabit: (id) => set((state) => ({
        habits: state.habits.filter((h) => h.id !== id),
        habitLogs: state.habitLogs.filter((l) => l.habitId !== id),
      })),
      
      pauseHabit: (id) => set((state) => ({
        habits: state.habits.map((h) =>
          h.id === id ? { ...h, status: 'paused' } : h
        ),
      })),
      
      resumeHabit: (id) => set((state) => ({
        habits: state.habits.map((h) =>
          h.id === id ? { ...h, status: 'active' } : h
        ),
      })),
      
      setSelectedHabit: (habit) => set({ selectedHabit: habit }),
      
      // Log Actions
      setHabitLogs: (habitLogs) => set({ habitLogs }),
      
      logHabit: (habitId, date, note) => {
        const dateStr = new Date(date).toDateString()
        const newLog: HabitLog = {
          id: `${habitId}-${dateStr}`,
          habitId,
          userId: '',
          date: new Date(dateStr),
          completed: true,
          count: 1,
          note: note || null,
          mood: null,
          createdAt: new Date(),
        }
        
        set((state) => {
          // Check if log already exists
          const existingLogIndex = state.habitLogs.findIndex(
            (l) => l.habitId === habitId && new Date(l.date).toDateString() === dateStr
          )
          
          if (existingLogIndex >= 0) {
            // Update existing log
            const updatedLogs = [...state.habitLogs]
            updatedLogs[existingLogIndex] = { ...updatedLogs[existingLogIndex], count: (updatedLogs[existingLogIndex].count || 0) + 1 }
            return { habitLogs: updatedLogs }
          }
          
          return { habitLogs: [...state.habitLogs, newLog] }
        })
        
        // Update streak
        get().updateStreak(habitId)
      },
      
      unlogHabit: (habitId, date) => {
        const dateStr = new Date(date).toDateString()
        set((state) => ({
          habitLogs: state.habitLogs.filter(
            (l) => !(l.habitId === habitId && new Date(l.date).toDateString() === dateStr)
          ),
        }))
        
        // Update streak
        get().updateStreak(habitId)
      },
      
      getLogsForDate: (date) => {
        const dateStr = date.toDateString()
        return get().habitLogs.filter((l) => new Date(l.date).toDateString() === dateStr)
      },
      
      getLogsForHabit: (habitId) => {
        return get().habitLogs.filter((l) => l.habitId === habitId)
      },
      
      // Streak Actions
      updateStreak: (habitId) => {
        const logs = get().getLogsForHabit(habitId).sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )
        
        let streak = 0
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        
        for (let i = 0; i < logs.length; i++) {
          const expectedDate = new Date(today)
          expectedDate.setDate(expectedDate.getDate() - i)
          
          const logDate = new Date(logs[i].date)
          logDate.setHours(0, 0, 0, 0)
          
          if (logDate.getTime() === expectedDate.getTime() && logs[i].completed) {
            streak++
          } else {
            break
          }
        }
        
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === habitId
              ? {
                  ...h,
                  streak,
                  bestStreak: Math.max(h.bestStreak, streak),
                  totalCompletions: logs.filter((l) => l.completed).length,
                }
              : h
          ),
        }))
      },
      
      getStreak: (habitId) => {
        const habit = get().habits.find((h) => h.id === habitId)
        return habit?.streak || 0
      },
      
      getBestStreak: (habitId) => {
        const habit = get().habits.find((h) => h.id === habitId)
        return habit?.bestStreak || 0
      },
      
      getHabitStats: (habitId) => {
        const habit = get().habits.find((h) => h.id === habitId)
        const logs = get().getLogsForHabit(habitId)
        const completedLogs = logs.filter((l) => l.completed)
        
        return {
          totalCompletions: completedLogs.length,
          streak: habit?.streak || 0,
          bestStreak: habit?.bestStreak || 0,
          completionRate: logs.length > 0 ? (completedLogs.length / logs.length) * 100 : 0,
          currentLevel: habit?.currentLevel || 1,
        }
      },
      
      setSelectedDate: (date) => set({ selectedDate: date }),
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'daily-os-habits',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        habits: state.habits,
        habitLogs: state.habitLogs,
      }),
    }
  )
)

// ============================================
// FOCUS STORE
// ============================================

import type { FocusSession, FocusType, FocusStatus } from '@/types'

interface FocusState {
  isRunning: boolean
  isPaused: boolean
  timeLeft: number // seconds
  totalTime: number // seconds
  sessions: FocusSession[]
  currentSession: FocusSession | null
  pomodoroCount: number
  currentPhase: 'focus' | 'short_break' | 'long_break'
  
  // Settings (from user settings)
  focusDuration: number // minutes
  shortBreakDuration: number // minutes
  longBreakDuration: number // minutes
  pomodorosUntilLongBreak: number
  
  // Actions
  startTimer: (type?: FocusType, taskId?: string, taskTitle?: string) => void
  pauseTimer: () => void
  resumeTimer: () => void
  resetTimer: () => void
  skipBreak: () => void
  tick: () => void
  
  // Session Actions
  completeSession: () => void
  cancelSession: () => void
  addInterruption: () => void
  
  // Settings
  setFocusDuration: (minutes: number) => void
  setShortBreakDuration: (minutes: number) => void
  setLongBreakDuration: (minutes: number) => void
  
  // Stats
  getTodayFocusMinutes: () => number
  getTodayPomodoros: () => number
  getWeekFocusMinutes: () => number
}

export const useFocusStore = create<FocusState>()(
  persist(
    (set, get) => ({
      isRunning: false,
      isPaused: false,
      timeLeft: 25 * 60, // 25 minutes
      totalTime: 25 * 60,
      sessions: [],
      currentSession: null,
      pomodoroCount: 0,
      currentPhase: 'focus',
      focusDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
      pomodorosUntilLongBreak: 4,
      
      startTimer: (type = 'pomodoro', taskId, taskTitle) => {
        const { focusDuration } = get()
        const duration = focusDuration * 60
        
        const session: FocusSession = {
          id: `session-${Date.now()}`,
          userId: '',
          startTime: new Date(),
          endTime: null,
          duration: focusDuration,
          actualDuration: null,
          type,
          pomodoroCount: 0,
          taskId: taskId || null,
          taskTitle: taskTitle || null,
          status: 'active',
          interruptions: 0,
          focusScore: null,
          notes: null,
          pointsAwarded: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        
        set({
          isRunning: true,
          isPaused: false,
          timeLeft: duration,
          totalTime: duration,
          currentSession: session,
          currentPhase: 'focus',
        })
      },
      
      pauseTimer: () => set({ isPaused: true, isRunning: false }),
      
      resumeTimer: () => set({ isPaused: false, isRunning: true }),
      
      resetTimer: () => {
        const { focusDuration, currentPhase, shortBreakDuration, longBreakDuration } = get()
        let duration = focusDuration * 60
        
        if (currentPhase === 'short_break') {
          duration = shortBreakDuration * 60
        } else if (currentPhase === 'long_break') {
          duration = longBreakDuration * 60
        }
        
        set({
          isRunning: false,
          isPaused: false,
          timeLeft: duration,
          totalTime: duration,
          currentSession: null,
        })
      },
      
      skipBreak: () => {
        const { focusDuration } = get()
        set({
          currentPhase: 'focus',
          timeLeft: focusDuration * 60,
          totalTime: focusDuration * 60,
          isRunning: false,
          isPaused: false,
        })
      },
      
      tick: () => {
        const { timeLeft, isRunning, currentPhase, pomodoroCount, pomodorosUntilLongBreak, shortBreakDuration, longBreakDuration, focusDuration } = get()
        
        if (!isRunning || timeLeft <= 0) return
        
        const newTimeLeft = timeLeft - 1
        
        if (newTimeLeft <= 0) {
          // Timer completed
          if (currentPhase === 'focus') {
            // Focus session complete, start break
            const newPomodoroCount = pomodoroCount + 1
            const isLongBreak = newPomodoroCount % pomodorosUntilLongBreak === 0
            const breakDuration = isLongBreak ? longBreakDuration : shortBreakDuration
            
            set({
              timeLeft: breakDuration * 60,
              totalTime: breakDuration * 60,
              currentPhase: isLongBreak ? 'long_break' : 'short_break',
              pomodoroCount: newPomodoroCount,
              isRunning: false,
            })
          } else {
            // Break complete, start focus
            set({
              timeLeft: focusDuration * 60,
              totalTime: focusDuration * 60,
              currentPhase: 'focus',
              isRunning: false,
            })
          }
        } else {
          set({ timeLeft: newTimeLeft })
        }
      },
      
      completeSession: () => {
        const { currentSession, sessions, pomodoroCount } = get()
        if (!currentSession) return
        
        const completedSession: FocusSession = {
          ...currentSession,
          endTime: new Date(),
          actualDuration: currentSession.duration,
          status: 'completed',
          pomodoroCount: pomodoroCount,
          pointsAwarded: currentSession.duration || 5,
        }
        
        set({
          sessions: [...sessions, completedSession],
          currentSession: null,
          isRunning: false,
          isPaused: false,
        })
      },
      
      cancelSession: () => {
        const { currentSession, sessions } = get()
        if (!currentSession) return
        
        const cancelledSession: FocusSession = {
          ...currentSession,
          endTime: new Date(),
          actualDuration: Math.floor(
            (Date.now() - new Date(currentSession.startTime).getTime()) / 60000
          ),
          status: 'cancelled',
        }
        
        set({
          sessions: [...sessions, cancelledSession],
          currentSession: null,
          isRunning: false,
          isPaused: false,
        })
      },
      
      addInterruption: () => {
        const { currentSession } = get()
        if (!currentSession) return
        
        set({
          currentSession: {
            ...currentSession,
            interruptions: currentSession.interruptions + 1,
          },
        })
      },
      
      setFocusDuration: (minutes) => set({ focusDuration: minutes, timeLeft: minutes * 60, totalTime: minutes * 60 }),
      setShortBreakDuration: (minutes) => set({ shortBreakDuration: minutes }),
      setLongBreakDuration: (minutes) => set({ longBreakDuration: minutes }),
      
      getTodayFocusMinutes: () => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)
        
        return get().sessions
          .filter((s) => {
            const startTime = new Date(s.startTime)
            return startTime >= today && startTime < tomorrow && s.status === 'completed'
          })
          .reduce((acc, s) => acc + (s.actualDuration || 0), 0)
      },
      
      getTodayPomodoros: () => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)
        
        return get().sessions.filter((s) => {
          const startTime = new Date(s.startTime)
          return startTime >= today && startTime < tomorrow && s.status === 'completed'
        }).length
      },
      
      getWeekFocusMinutes: () => {
        const now = new Date()
        const weekStart = new Date(now)
        weekStart.setDate(weekStart.getDate() - weekStart.getDay())
        weekStart.setHours(0, 0, 0, 0)
        
        return get().sessions
          .filter((s) => {
            const startTime = new Date(s.startTime)
            return startTime >= weekStart && s.status === 'completed'
          })
          .reduce((acc, s) => acc + (s.actualDuration || 0), 0)
      },
    }),
    {
      name: 'daily-os-focus',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sessions: state.sessions,
        pomodoroCount: state.pomodoroCount,
        focusDuration: state.focusDuration,
        shortBreakDuration: state.shortBreakDuration,
        longBreakDuration: state.longBreakDuration,
        pomodorosUntilLongBreak: state.pomodorosUntilLongBreak,
      }),
    }
  )
)

// ============================================
// UI STORE
// ============================================

import type { ActiveModule, ModalState, Notification } from '@/types'

interface UIState {
  theme: 'light' | 'dark' | 'system'
  sidebarOpen: boolean
  activeModule: ActiveModule
  modals: Record<string, ModalState>
  notifications: Notification[]
  
  // Actions
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setActiveModule: (module: ActiveModule) => void
  
  // Modal Actions
  openModal: (type: string, data?: Record<string, unknown>) => void
  closeModal: () => void
  
  // Notification Actions
  addNotification: (notification: Omit<Notification, 'id'>) => void
  removeNotification: (id: string) => void
  clearNotifications: () => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      sidebarOpen: true,
      activeModule: 'dashboard',
      modals: {},
      notifications: [],
      
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setActiveModule: (module) => set({ activeModule: module }),
      
      openModal: (type, data) => {
        const modalId = `modal-${Date.now()}`
        set((state) => ({
          modals: {
            ...state.modals,
            [modalId]: { isOpen: true, type, data: data || null },
          },
        }))
      },
      
      closeModal: () => {
        const modals = { ...get().modals }
        const openModalId = Object.keys(modals).find((id) => modals[id].isOpen)
        if (openModalId) {
          delete modals[openModalId]
          set({ modals })
        }
      },
      
      addNotification: (notification) => {
        const id = `notification-${Date.now()}`
        set((state) => ({
          notifications: [...state.notifications, { ...notification, id }],
        }))
        
        // Auto remove after duration
        if (notification.duration !== 0) {
          setTimeout(() => {
            get().removeNotification(id)
          }, notification.duration || 5000)
        }
      },
      
      removeNotification: (id) => set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
      })),
      
      clearNotifications: () => set({ notifications: [] }),
    }),
    {
      name: 'daily-os-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
        activeModule: state.activeModule,
      }),
    }
  )
)

// ============================================
// USER STORE
// ============================================

import type { User, UserSettings } from '@/types'

interface UserState {
  user: User | null
  settings: UserSettings | null
  isLoading: boolean
  
  // Actions
  setUser: (user: User | null) => void
  updateUser: (updates: Partial<User>) => void
  setSettings: (settings: UserSettings | null) => void
  updateSettings: (updates: Partial<UserSettings>) => void
  setLoading: (loading: boolean) => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      settings: null,
      isLoading: false,
      
      setUser: (user) => set({ user }),
      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null,
      })),
      setSettings: (settings) => set({ settings }),
      updateSettings: (updates) => set((state) => ({
        settings: state.settings ? { ...state.settings, ...updates } : null,
      })),
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'daily-os-user',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        settings: state.settings,
      }),
    }
  )
)

// ============================================
// GAMIFICATION STORE
// ============================================

import type { Achievement, UserAchievement, Challenge, UserChallenge, PersonalRecord } from '@/types'

interface GamificationState {
  points: number
  level: number
  experience: number
  achievements: Achievement[]
  userAchievements: UserAchievement[]
  challenges: Challenge[]
  userChallenges: UserChallenge[]
  personalRecords: PersonalRecord[]
  
  // Level system
  pointsToNextLevel: number
  levelProgress: number
  
  // Actions
  addPoints: (points: number) => void
  setPoints: (points: number) => void
  setLevel: (level: number) => void
  
  // Achievements
  unlockAchievement: (achievementId: string) => void
  checkAchievements: () => void
  
  // Challenges
  startChallenge: (challengeId: string) => void
  completeChallenge: (challengeId: string) => void
  updateChallengeProgress: (challengeId: string, progress: number) => void
  
  // Records
  setPersonalRecord: (type: string, value: number, metadata?: Record<string, unknown>) => void
  getPersonalRecord: (type: string) => PersonalRecord | undefined
  
  // Computed
  calculateLevel: () => { level: number; progress: number; pointsToNext: number }
}

export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
      points: 0,
      level: 1,
      experience: 0,
      achievements: [],
      userAchievements: [],
      challenges: [],
      userChallenges: [],
      personalRecords: [],
      pointsToNextLevel: 100,
      levelProgress: 0,
      
      addPoints: (points) => {
        const { level, experience, pointsToNextLevel } = get()
        let newExperience = experience + points
        let newLevel = level
        let newPointsToNext = pointsToNextLevel
        
        // Check for level up
        while (newExperience >= newPointsToNext) {
          newExperience -= newPointsToNext
          newLevel++
          newPointsToNext = Math.floor(newPointsToNext * 1.5) // Each level requires 50% more points
        }
        
        const progress = (newExperience / newPointsToNext) * 100
        
        set({
          points: get().points + points,
          level: newLevel,
          experience: newExperience,
          pointsToNextLevel: newPointsToNext,
          levelProgress: progress,
        })
      },
      
      setPoints: (points) => set({ points }),
      setLevel: (level) => set({ level }),
      
      unlockAchievement: (achievementId) => {
        const { achievements, userAchievements } = get()
        const achievement = achievements.find((a) => a.id === achievementId)
        
        if (!achievement) return
        
        const newUserAchievement: UserAchievement = {
          id: `user-achievement-${Date.now()}`,
          userId: '',
          achievementId,
          achievement,
          unlockedAt: new Date(),
          progress: 100,
        }
        
        set({
          userAchievements: [...userAchievements, newUserAchievement],
        })
        
        // Award points
        get().addPoints(achievement.points)
      },
      
      checkAchievements: () => {
        // This would check all achievement requirements
        // Implementation depends on specific achievement types
      },
      
      startChallenge: (challengeId) => {
        const { challenges, userChallenges } = get()
        const challenge = challenges.find((c) => c.id === challengeId)
        
        if (!challenge) return
        
        const newUserChallenge: UserChallenge = {
          id: `user-challenge-${Date.now()}`,
          userId: '',
          challengeId,
          challenge,
          status: 'active',
          progress: 0,
          startedAt: new Date(),
          completedAt: null,
        }
        
        set({
          userChallenges: [...userChallenges, newUserChallenge],
        })
      },
      
      completeChallenge: (challengeId) => {
        const { challenges, userChallenges } = get()
        const challenge = challenges.find((c) => c.id === challengeId)
        
        if (!challenge) return
        
        set({
          userChallenges: userChallenges.map((uc) =>
            uc.challengeId === challengeId
              ? { ...uc, status: 'completed', completedAt: new Date(), progress: 100 }
              : uc
          ),
        })
        
        // Award points
        get().addPoints(challenge.points)
      },
      
      updateChallengeProgress: (challengeId, progress) => {
        set((state) => ({
          userChallenges: state.userChallenges.map((uc) =>
            uc.challengeId === challengeId
              ? { ...uc, progress: Math.min(100, progress) }
              : uc
          ),
        }))
      },
      
      setPersonalRecord: (type, value, metadata) => {
        const { personalRecords } = get()
        const existingRecord = personalRecords.find((r) => r.type === type)
        
        if (existingRecord && value <= existingRecord.value) {
          return // Not a new record
        }
        
        const newRecord: PersonalRecord = {
          id: `record-${Date.now()}`,
          userId: '',
          type,
          value,
          date: new Date(),
          metadata: metadata || null,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        
        set({
          personalRecords: existingRecord
            ? personalRecords.map((r) => (r.type === type ? newRecord : r))
            : [...personalRecords, newRecord],
        })
      },
      
      getPersonalRecord: (type) => {
        return get().personalRecords.find((r) => r.type === type)
      },
      
      calculateLevel: () => {
        const { level, experience, pointsToNextLevel } = get()
        return {
          level,
          progress: (experience / pointsToNextLevel) * 100,
          pointsToNext: pointsToNextLevel - experience,
        }
      },
    }),
    {
      name: 'daily-os-gamification',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        points: state.points,
        level: state.level,
        experience: state.experience,
        userAchievements: state.userAchievements,
        userChallenges: state.userChallenges,
        personalRecords: state.personalRecords,
        pointsToNextLevel: state.pointsToNextLevel,
        levelProgress: state.levelProgress,
      }),
    }
  )
)

// ============================================
// JOURNAL STORE
// ============================================

import type { Note, Journal, Idea, GratitudeEntry, Reflection } from '@/types'

interface JournalState {
  notes: Note[]
  journals: Journal[]
  ideas: Idea[]
  gratitudeEntries: GratitudeEntry[]
  reflections: Reflection[]
  selectedJournal: Journal | null
  isLoading: boolean
  
  // Note Actions
  setNotes: (notes: Note[]) => void
  addNote: (note: Note) => void
  updateNote: (id: string, updates: Partial<Note>) => void
  deleteNote: (id: string) => void
  
  // Journal Actions
  setJournals: (journals: Journal[]) => void
  addJournal: (journal: Journal) => void
  updateJournal: (id: string, updates: Partial<Journal>) => void
  getJournalByDate: (date: Date, type?: 'daily' | 'weekly' | 'monthly') => Journal | undefined
  
  // Idea Actions
  setIdeas: (ideas: Idea[]) => void
  addIdea: (idea: Idea) => void
  updateIdea: (id: string, updates: Partial<Idea>) => void
  deleteIdea: (id: string) => void
  getRandomIdea: () => Idea | undefined
  
  // Gratitude Actions
  setGratitudeEntries: (entries: GratitudeEntry[]) => void
  addGratitudeEntry: (entry: GratitudeEntry) => void
  getGratitudeByDate: (date: Date) => GratitudeEntry[]
  
  // Reflection Actions
  setReflections: (reflections: Reflection[]) => void
  addReflection: (reflection: Reflection) => void
  getReflectionByDate: (date: Date, type: 'daily' | 'weekly' | 'monthly') => Reflection | undefined
  
  // UI
  setSelectedJournal: (journal: Journal | null) => void
  setLoading: (loading: boolean) => void
}

export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      notes: [],
      journals: [],
      ideas: [],
      gratitudeEntries: [],
      reflections: [],
      selectedJournal: null,
      isLoading: false,
      
      // Note Actions
      setNotes: (notes) => set({ notes }),
      addNote: (note) => set((state) => ({ notes: [...state.notes, note] })),
      updateNote: (id, updates) => set((state) => ({
        notes: state.notes.map((n) => n.id === id ? { ...n, ...updates, updatedAt: new Date() } : n),
      })),
      deleteNote: (id) => set((state) => ({ notes: state.notes.filter((n) => n.id !== id) })),
      
      // Journal Actions
      setJournals: (journals) => set({ journals }),
      addJournal: (journal) => set((state) => ({ journals: [...state.journals, journal] })),
      updateJournal: (id, updates) => set((state) => ({
        journals: state.journals.map((j) => j.id === id ? { ...j, ...updates, updatedAt: new Date() } : j),
      })),
      getJournalByDate: (date, type = 'daily') => {
        const dateStr = date.toDateString()
        return get().journals.find((j) => 
          new Date(j.date).toDateString() === dateStr && j.type === type
        )
      },
      
      // Idea Actions
      setIdeas: (ideas) => set({ ideas }),
      addIdea: (idea) => set((state) => ({ ideas: [...state.ideas, idea] })),
      updateIdea: (id, updates) => set((state) => ({
        ideas: state.ideas.map((i) => i.id === id ? { ...i, ...updates, updatedAt: new Date() } : i),
      })),
      deleteIdea: (id) => set((state) => ({ ideas: state.ideas.filter((i) => i.id !== id) })),
      getRandomIdea: () => {
        const { ideas } = get()
        const activeIdeas = ideas.filter((i) => i.status === 'new' || i.status === 'exploring')
        if (activeIdeas.length === 0) return undefined
        return activeIdeas[Math.floor(Math.random() * activeIdeas.length)]
      },
      
      // Gratitude Actions
      setGratitudeEntries: (gratitudeEntries) => set({ gratitudeEntries }),
      addGratitudeEntry: (entry) => set((state) => ({ gratitudeEntries: [...state.gratitudeEntries, entry] })),
      getGratitudeByDate: (date) => {
        const dateStr = date.toDateString()
        return get().gratitudeEntries.filter((g) => new Date(g.date).toDateString() === dateStr)
      },
      
      // Reflection Actions
      setReflections: (reflections) => set({ reflections }),
      addReflection: (reflection) => set((state) => ({ reflections: [...state.reflections, reflection] })),
      getReflectionByDate: (date, type) => {
        const dateStr = date.toDateString()
        return get().reflections.find((r) => 
          new Date(r.date).toDateString() === dateStr && r.type === type
        )
      },
      
      // UI
      setSelectedJournal: (journal) => set({ selectedJournal: journal }),
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'daily-os-journal',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        notes: state.notes,
        journals: state.journals,
        ideas: state.ideas,
        gratitudeEntries: state.gratitudeEntries,
        reflections: state.reflections,
      }),
    }
  )
)

// ============================================
// TRACKER STORE
// ============================================

import type { TrackerEntry, TrackerType } from '@/types'

interface TrackerState {
  entries: TrackerEntry[]
  selectedDate: Date
  isLoading: boolean
  
  // Tracker configurations
  trackerConfigs: Record<TrackerType, {
    enabled: boolean
    unit: string
    target: number
    color: string
    icon: string
  }>
  
  // Actions
  setEntries: (entries: TrackerEntry[]) => void
  addEntry: (entry: TrackerEntry) => void
  updateEntry: (id: string, updates: Partial<TrackerEntry>) => void
  deleteEntry: (id: string) => void
  
  // Query Actions
  getEntriesByDate: (date: Date) => TrackerEntry[]
  getEntriesByType: (type: TrackerType, startDate?: Date, endDate?: Date) => TrackerEntry[]
  getEntryByDateAndType: (date: Date, type: TrackerType) => TrackerEntry | undefined
  
  // Stats
  getAverageValue: (type: TrackerType, days: number) => number
  getTrend: (type: TrackerType, days: number) => 'up' | 'down' | 'stable'
  
  // Config
  updateTrackerConfig: (type: TrackerType, config: Partial<TrackerState['trackerConfigs'][TrackerType]>) => void
  
  // UI
  setSelectedDate: (date: Date) => void
  setLoading: (loading: boolean) => void
}

const defaultTrackerConfigs: TrackerState['trackerConfigs'] = {
  mood: { enabled: true, unit: '/5', target: 4, color: '#F59E0B', icon: 'smile' },
  water: { enabled: true, unit: 'ml', target: 2000, color: '#3B82F6', icon: 'droplet' },
  steps: { enabled: true, unit: 'steps', target: 10000, color: '#10B981', icon: 'footprints' },
  sleep: { enabled: true, unit: 'hours', target: 8, color: '#8B5CF6', icon: 'moon' },
  energy: { enabled: true, unit: '/10', target: 7, color: '#F59E0B', icon: 'zap' },
  stress: { enabled: true, unit: '/10', target: 3, color: '#EF4444', icon: 'frown' },
  screen_time: { enabled: true, unit: 'hours', target: 4, color: '#6366F1', icon: 'monitor' },
  study_time: { enabled: true, unit: 'hours', target: 4, color: '#10B981', icon: 'book' },
  exercise: { enabled: true, unit: 'min', target: 30, color: '#F59E0B', icon: 'dumbbell' },
  weight: { enabled: true, unit: 'kg', target: 70, color: '#8B5CF6', icon: 'scale' },
}

export const useTrackerStore = create<TrackerState>()(
  persist(
    (set, get) => ({
      entries: [],
      selectedDate: new Date(),
      isLoading: false,
      trackerConfigs: defaultTrackerConfigs,
      
      setEntries: (entries) => set({ entries }),
      
      addEntry: (entry) => set((state) => {
        // Check if entry already exists for this date and type
        const dateStr = new Date(entry.date).toDateString()
        const existingIndex = state.entries.findIndex(
          (e) => new Date(e.date).toDateString() === dateStr && e.type === entry.type
        )
        
        if (existingIndex >= 0) {
          // Update existing entry
          const updated = [...state.entries]
          updated[existingIndex] = { ...entry, id: state.entries[existingIndex].id }
          return { entries: updated }
        }
        
        return { entries: [...state.entries, entry] }
      }),
      
      updateEntry: (id, updates) => set((state) => ({
        entries: state.entries.map((e) => e.id === id ? { ...e, ...updates, updatedAt: new Date() } : e),
      })),
      
      deleteEntry: (id) => set((state) => ({
        entries: state.entries.filter((e) => e.id !== id),
      })),
      
      getEntriesByDate: (date) => {
        const dateStr = date.toDateString()
        return get().entries.filter((e) => new Date(e.date).toDateString() === dateStr)
      },
      
      getEntriesByType: (type, startDate, endDate) => {
        let entries = get().entries.filter((e) => e.type === type)
        
        if (startDate) {
          entries = entries.filter((e) => new Date(e.date) >= startDate)
        }
        if (endDate) {
          entries = entries.filter((e) => new Date(e.date) <= endDate)
        }
        
        return entries.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      },
      
      getEntryByDateAndType: (date, type) => {
        const dateStr = date.toDateString()
        return get().entries.find(
          (e) => new Date(e.date).toDateString() === dateStr && e.type === type
        )
      },
      
      getAverageValue: (type, days) => {
        const endDate = new Date()
        const startDate = new Date()
        startDate.setDate(startDate.getDate() - days)
        
        const entries = get().getEntriesByType(type, startDate, endDate)
        if (entries.length === 0) return 0
        
        return entries.reduce((acc, e) => acc + e.value, 0) / entries.length
      },
      
      getTrend: (type, days) => {
        const entries = get().getEntriesByType(type)
        const recent = entries.slice(-days)
        
        if (recent.length < 2) return 'stable'
        
        const firstHalf = recent.slice(0, Math.floor(recent.length / 2))
        const secondHalf = recent.slice(Math.floor(recent.length / 2))
        
        const firstAvg = firstHalf.reduce((acc, e) => acc + e.value, 0) / firstHalf.length
        const secondAvg = secondHalf.reduce((acc, e) => acc + e.value, 0) / secondHalf.length
        
        const diff = secondAvg - firstAvg
        const threshold = firstAvg * 0.1 // 10% threshold
        
        if (diff > threshold) return 'up'
        if (diff < -threshold) return 'down'
        return 'stable'
      },
      
      updateTrackerConfig: (type, config) => set((state) => ({
        trackerConfigs: {
          ...state.trackerConfigs,
          [type]: { ...state.trackerConfigs[type], ...config },
        },
      })),
      
      setSelectedDate: (date) => set({ selectedDate: date }),
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'daily-os-tracker',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        entries: state.entries,
        trackerConfigs: state.trackerConfigs,
      }),
    }
  )
)
