import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import {
  startOfWeek,
  endOfWeek,
  isWithinInterval,
  isSameDay,
  addDays,
  subDays,
  parseISO,
  format,
} from 'date-fns'
import type { TimeBlock as PrismaTimeBlock, Task } from '@/types'

// Schedule Entry Types
export type ScheduleCategory = 'work' | 'personal' | 'health' | 'learning' | 'meeting' | 'break' | 'focus' | 'habit' | 'other'
export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'

export interface ScheduleEntry {
  id: string
  title: string
  description: string | null
  date: Date
  startTime: string // HH:mm format
  endTime: string // HH:mm format
  duration: number // in minutes
  category: ScheduleCategory
  color: string
  isAllDay: boolean
  isRecurring: boolean
  recurrenceType: RecurrenceType
  recurrenceEndDate: Date | null
  reminderMinutes: number | null
  taskId: string | null
  habitId: string | null
  focusSessionId: string | null
  isCompleted: boolean
  order: number
  createdAt: Date
  updatedAt: Date
}

export interface TimeBlockDrag {
  id: string
  startTime: string
  endTime: string
  date: Date
}

interface ScheduleState {
  // Data
  entries: ScheduleEntry[]
  selectedEntry: ScheduleEntry | null
  currentDate: Date
  viewMode: 'day' | 'week'
  
  // UI State
  isFormOpen: boolean
  isDragging: boolean
  dragData: TimeBlockDrag | null
  
  // Actions - CRUD
  setEntries: (entries: ScheduleEntry[]) => void
  addEntry: (entry: ScheduleEntry) => void
  updateEntry: (id: string, updates: Partial<ScheduleEntry>) => void
  deleteEntry: (id: string) => void
  completeEntry: (id: string) => void
  
  // Selection
  selectEntry: (entry: ScheduleEntry | null) => void
  
  // Date Navigation
  setCurrentDate: (date: Date) => void
  goToToday: () => void
  goToPreviousWeek: () => void
  goToNextWeek: () => void
  goToPreviousDay: () => void
  goToNextDay: () => void
  
  // View Mode
  setViewMode: (mode: 'day' | 'week') => void
  
  // Form Actions
  openForm: (entry?: ScheduleEntry, defaultData?: Partial<ScheduleEntry>) => void
  closeForm: () => void
  
  // Drag Actions
  startDrag: (dragData: TimeBlockDrag) => void
  updateDrag: (dragData: TimeBlockDrag) => void
  endDrag: () => void
  
  // Move/Resize Entry
  moveEntry: (id: string, newDate: Date, newStartTime: string, newEndTime: string) => void
  resizeEntry: (id: string, newEndTime: string) => void
  
  // Computed Helpers
  getEntriesByDate: (date: Date) => ScheduleEntry[]
  getEntriesByWeek: (weekStart: Date) => ScheduleEntry[]
  getEntriesByDateRange: (start: Date, end: Date) => ScheduleEntry[]
  getEntryById: (id: string) => ScheduleEntry | undefined
  getOverlappingEntries: (date: Date, startTime: string, endTime: string, excludeId?: string) => ScheduleEntry[]
  
  // Time Helpers
  getMinutesFromTimeString: (time: string) => number
  getTimeStringFromMinutes: (minutes: number) => string
}

// Default colors for categories
export const CATEGORY_COLORS: Record<ScheduleCategory, string> = {
  work: '#3b82f6', // blue
  personal: '#8b5cf6', // violet
  health: '#10b981', // emerald
  learning: '#f59e0b', // amber
  meeting: '#ef4444', // red
  break: '#6b7280', // gray
  focus: '#06b6d4', // cyan
  habit: '#ec4899', // pink
  other: '#84cc16', // lime
}

export const CATEGORY_LABELS: Record<ScheduleCategory, string> = {
  work: 'Arbeit',
  personal: 'Persönlich',
  health: 'Gesundheit',
  learning: 'Lernen',
  meeting: 'Meeting',
  break: 'Pause',
  focus: 'Fokus',
  habit: 'Gewohnheit',
  other: 'Sonstiges',
}

export const useScheduleStore = create<ScheduleState>()(
  persist(
    (set, get) => ({
      // Initial Data
      entries: [],
      selectedEntry: null,
      currentDate: new Date(),
      viewMode: 'week',
      
      // Initial UI State
      isFormOpen: false,
      isDragging: false,
      dragData: null,
      
      // CRUD Actions
      setEntries: (entries) => set({ entries }),
      
      addEntry: (entry) => set((state) => ({
        entries: [...state.entries, entry],
      })),
      
      updateEntry: (id, updates) => set((state) => ({
        entries: state.entries.map((entry) =>
          entry.id === id
            ? { ...entry, ...updates, updatedAt: new Date() }
            : entry
        ),
        selectedEntry: state.selectedEntry?.id === id
          ? { ...state.selectedEntry, ...updates, updatedAt: new Date() }
          : state.selectedEntry,
      })),
      
      deleteEntry: (id) => set((state) => ({
        entries: state.entries.filter((entry) => entry.id !== id),
        selectedEntry: state.selectedEntry?.id === id ? null : state.selectedEntry,
      })),
      
      completeEntry: (id) => set((state) => ({
        entries: state.entries.map((entry) =>
          entry.id === id
            ? { ...entry, isCompleted: true, updatedAt: new Date() }
            : entry
        ),
      })),
      
      // Selection
      selectEntry: (entry) => set({ selectedEntry: entry }),
      
      // Date Navigation
      setCurrentDate: (date) => set({ currentDate: date }),
      
      goToToday: () => set({ currentDate: new Date() }),
      
      goToPreviousWeek: () => set((state) => ({
        currentDate: subDays(state.currentDate, 7),
      })),
      
      goToNextWeek: () => set((state) => ({
        currentDate: addDays(state.currentDate, 7),
      })),
      
      goToPreviousDay: () => set((state) => ({
        currentDate: subDays(state.currentDate, 1),
      })),
      
      goToNextDay: () => set((state) => ({
        currentDate: addDays(state.currentDate, 1),
      })),
      
      // View Mode
      setViewMode: (mode) => set({ viewMode: mode }),
      
      // Form Actions
      openForm: (entry, defaultData) => set({
        isFormOpen: true,
        selectedEntry: entry || (defaultData ? {
          id: '',
          title: '',
          description: null,
          date: defaultData.date || new Date(),
          startTime: defaultData.startTime || '09:00',
          endTime: defaultData.endTime || '10:00',
          duration: 60,
          category: 'other',
          color: CATEGORY_COLORS.other,
          isAllDay: false,
          isRecurring: false,
          recurrenceType: 'none',
          recurrenceEndDate: null,
          reminderMinutes: null,
          taskId: null,
          habitId: null,
          focusSessionId: null,
          isCompleted: false,
          order: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        } : null),
      }),
      
      closeForm: () => set({
        isFormOpen: false,
        selectedEntry: null,
      }),
      
      // Drag Actions
      startDrag: (dragData) => set({
        isDragging: true,
        dragData,
      }),
      
      updateDrag: (dragData) => set({ dragData }),
      
      endDrag: () => set({
        isDragging: false,
        dragData: null,
      }),
      
      // Move/Resize Entry
      moveEntry: (id, newDate, newStartTime, newEndTime) => {
        const entry = get().entries.find((e) => e.id === id)
        if (!entry) return
        
        const startMinutes = get().getMinutesFromTimeString(newStartTime)
        const endMinutes = get().getMinutesFromTimeString(newEndTime)
        
        set((state) => ({
          entries: state.entries.map((e) =>
            e.id === id
              ? {
                  ...e,
                  date: newDate,
                  startTime: newStartTime,
                  endTime: newEndTime,
                  duration: endMinutes - startMinutes,
                  updatedAt: new Date(),
                }
              : e
          ),
        }))
      },
      
      resizeEntry: (id, newEndTime) => {
        const entry = get().entries.find((e) => e.id === id)
        if (!entry) return
        
        const startMinutes = get().getMinutesFromTimeString(entry.startTime)
        const endMinutes = get().getMinutesFromTimeString(newEndTime)
        
        set((state) => ({
          entries: state.entries.map((e) =>
            e.id === id
              ? {
                  ...e,
                  endTime: newEndTime,
                  duration: Math.max(15, endMinutes - startMinutes),
                  updatedAt: new Date(),
                }
              : e
          ),
        }))
      },
      
      // Computed Helpers
      getEntriesByDate: (date) => {
        return get().entries.filter((entry) =>
          isSameDay(new Date(entry.date), date)
        ).sort((a, b) => {
          const aStart = get().getMinutesFromTimeString(a.startTime)
          const bStart = get().getMinutesFromTimeString(b.startTime)
          return aStart - bStart
        })
      },
      
      getEntriesByWeek: (weekStart) => {
        const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 })
        return get().entries.filter((entry) =>
          isWithinInterval(new Date(entry.date), {
            start: weekStart,
            end: weekEnd,
          })
        )
      },
      
      getEntriesByDateRange: (start, end) => {
        return get().entries.filter((entry) =>
          isWithinInterval(new Date(entry.date), { start, end })
        )
      },
      
      getEntryById: (id) => {
        return get().entries.find((entry) => entry.id === id)
      },
      
      getOverlappingEntries: (date, startTime, endTime, excludeId) => {
        const startMinutes = get().getMinutesFromTimeString(startTime)
        const endMinutes = get().getMinutesFromTimeString(endTime)
        
        return get().entries.filter((entry) => {
          if (excludeId && entry.id === excludeId) return false
          if (!isSameDay(new Date(entry.date), date)) return false
          
          const entryStart = get().getMinutesFromTimeString(entry.startTime)
          const entryEnd = get().getMinutesFromTimeString(entry.endTime)
          
          // Check for overlap
          return (
            (startMinutes >= entryStart && startMinutes < entryEnd) ||
            (endMinutes > entryStart && endMinutes <= entryEnd) ||
            (startMinutes <= entryStart && endMinutes >= entryEnd)
          )
        })
      },
      
      // Time Helpers
      getMinutesFromTimeString: (time) => {
        const [hours, minutes] = time.split(':').map(Number)
        return hours * 60 + minutes
      },
      
      getTimeStringFromMinutes: (minutes) => {
        const hours = Math.floor(minutes / 60)
        const mins = minutes % 60
        return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
      },
    }),
    {
      name: 'daily-os-schedule',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        entries: state.entries,
        currentDate: state.currentDate,
        viewMode: state.viewMode,
      }),
    }
  )
)

// Helper to create a new entry
export function createScheduleEntry(data: Partial<ScheduleEntry>): ScheduleEntry {
  const now = new Date()
  const startTime = data.startTime || '09:00'
  const endTime = data.endTime || '10:00'
  
  // Calculate duration
  const [startH, startM] = startTime.split(':').map(Number)
  const [endH, endM] = endTime.split(':').map(Number)
  const duration = (endH * 60 + endM) - (startH * 60 + startM)
  
  return {
    id: data.id || `entry-${Date.now()}`,
    title: data.title || '',
    description: data.description || null,
    date: data.date || now,
    startTime,
    endTime,
    duration: duration > 0 ? duration : 60,
    category: data.category || 'other',
    color: data.color || CATEGORY_COLORS[data.category || 'other'],
    isAllDay: data.isAllDay || false,
    isRecurring: data.isRecurring || false,
    recurrenceType: data.recurrenceType || 'none',
    recurrenceEndDate: data.recurrenceEndDate || null,
    reminderMinutes: data.reminderMinutes || null,
    taskId: data.taskId || null,
    habitId: data.habitId || null,
    focusSessionId: data.focusSessionId || null,
    isCompleted: data.isCompleted || false,
    order: data.order || 0,
    createdAt: data.createdAt || now,
    updatedAt: data.updatedAt || now,
  }
}
