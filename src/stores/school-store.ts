// ============================================
// SCHOOL & LEARNING STORES
// ============================================

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// ============================================
// AI CHAT STORE
// ============================================

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  actions?: ChatAction[]
}

export interface ChatAction {
  type: 'create_task' | 'generate_study_notes' | 'create_reminder'
  data: Record<string, unknown>
}

export interface ChatConversation {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}

interface ChatState {
  conversations: ChatConversation[]
  activeConversationId: string | null
  isTyping: boolean
  quickAction: string | null
  
  // Actions
  createConversation: () => string
  deleteConversation: (id: string) => void
  setActiveConversation: (id: string | null) => void
  addMessage: (conversationId: string, message: ChatMessage) => void
  setTyping: (typing: boolean) => void
  setQuickAction: (action: string | null) => void
  getActiveConversation: () => ChatConversation | undefined
  clearHistory: (conversationId: string) => void
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,
      isTyping: false,
      quickAction: null,
      
      createConversation: () => {
        const id = `conv-${Date.now()}`
        const conversation: ChatConversation = {
          id,
          title: 'Neuer Chat',
          messages: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        set((state) => ({
          conversations: [...state.conversations, conversation],
          activeConversationId: id,
        }))
        return id
      },
      
      deleteConversation: (id) => set((state) => ({
        conversations: state.conversations.filter((c) => c.id !== id),
        activeConversationId: state.activeConversationId === id ? null : state.activeConversationId,
      })),
      
      setActiveConversation: (id) => set({ activeConversationId: id }),
      
      addMessage: (conversationId, message) => set((state) => ({
        conversations: state.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: [...c.messages, message],
                updatedAt: new Date(),
                title: c.messages.length === 0 ? message.content.slice(0, 50) : c.title,
              }
            : c
        ),
      })),
      
      setTyping: (typing) => set({ isTyping: typing }),
      setQuickAction: (action) => set({ quickAction: action }),
      
      getActiveConversation: () => {
        const { conversations, activeConversationId } = get()
        return conversations.find((c) => c.id === activeConversationId)
      },
      
      clearHistory: (conversationId) => set((state) => ({
        conversations: state.conversations.map((c) =>
          c.id === conversationId
            ? { ...c, messages: [], updatedAt: new Date() }
            : c
        ),
      })),
    }),
    {
      name: 'daily-os-chat',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
      }),
    }
  )
)

// ============================================
// STUDY NOTES STORE
// ============================================

export type StudyNoteType = 'summary' | 'formulas' | 'definitions' | 'flashcards' | 'mindmap' | 'notes'

export interface StudyNote {
  id: string
  title: string
  subject: string
  type: StudyNoteType
  content: string
  topic: string
  grade?: string
  isFavorite: boolean
  tags: string[]
  createdAt: Date
  updatedAt: Date
}

interface StudyNotesState {
  notes: StudyNote[]
  selectedNote: StudyNote | null
  filterSubject: string | null
  filterType: StudyNoteType | null
  searchQuery: string
  isGenerating: boolean
  
  // Actions
  addNote: (note: StudyNote) => void
  updateNote: (id: string, updates: Partial<StudyNote>) => void
  deleteNote: (id: string) => void
  setSelectedNote: (note: StudyNote | null) => void
  toggleFavorite: (id: string) => void
  setFilterSubject: (subject: string | null) => void
  setFilterType: (type: StudyNoteType | null) => void
  setSearchQuery: (query: string) => void
  setGenerating: (generating: boolean) => void
  getFilteredNotes: () => StudyNote[]
  getNotesBySubject: (subject: string) => StudyNote[]
  getFavoriteNotes: () => StudyNote[]
}

export const useStudyNotesStore = create<StudyNotesState>()(
  persist(
    (set, get) => ({
      notes: [],
      selectedNote: null,
      filterSubject: null,
      filterType: null,
      searchQuery: '',
      isGenerating: false,
      
      addNote: (note) => set((state) => ({
        notes: [note, ...state.notes],
      })),
      
      updateNote: (id, updates) => set((state) => ({
        notes: state.notes.map((n) =>
          n.id === id ? { ...n, ...updates, updatedAt: new Date() } : n
        ),
      })),
      
      deleteNote: (id) => set((state) => ({
        notes: state.notes.filter((n) => n.id !== id),
        selectedNote: state.selectedNote?.id === id ? null : state.selectedNote,
      })),
      
      setSelectedNote: (note) => set({ selectedNote: note }),
      
      toggleFavorite: (id) => set((state) => ({
        notes: state.notes.map((n) =>
          n.id === id ? { ...n, isFavorite: !n.isFavorite } : n
        ),
      })),
      
      setFilterSubject: (subject) => set({ filterSubject: subject }),
      setFilterType: (type) => set({ filterType: type }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setGenerating: (generating) => set({ isGenerating: generating }),
      
      getFilteredNotes: () => {
        const { notes, filterSubject, filterType, searchQuery } = get()
        let filtered = [...notes]
        
        if (filterSubject) {
          filtered = filtered.filter((n) => n.subject === filterSubject)
        }
        
        if (filterType) {
          filtered = filtered.filter((n) => n.type === filterType)
        }
        
        if (searchQuery) {
          const query = searchQuery.toLowerCase()
          filtered = filtered.filter((n) =>
            n.title.toLowerCase().includes(query) ||
            n.topic.toLowerCase().includes(query) ||
            n.content.toLowerCase().includes(query) ||
            n.tags.some((t) => t.toLowerCase().includes(query))
          )
        }
        
        return filtered.sort((a, b) => 
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )
      },
      
      getNotesBySubject: (subject) => {
        return get().notes.filter((n) => n.subject === subject)
      },
      
      getFavoriteNotes: () => {
        return get().notes.filter((n) => n.isFavorite)
      },
    }),
    {
      name: 'daily-os-study-notes',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        notes: state.notes,
      }),
    }
  )
)

// ============================================
// SUBJECT STORE
// ============================================

export interface Subject {
  id: string
  name: string
  color: string
  icon: string | null
  teacher: string | null
  room: string | null
  schedule: SubjectSchedule[]
  createdAt: Date
  updatedAt: Date
}

export interface SubjectSchedule {
  day: number // 0-6 (Sunday-Saturday)
  startTime: string // HH:mm
  endTime: string // HH:mm
}

interface SubjectState {
  subjects: Subject[]
  selectedSubject: Subject | null
  
  // Actions
  addSubject: (subject: Subject) => void
  updateSubject: (id: string, updates: Partial<Subject>) => void
  deleteSubject: (id: string) => void
  setSelectedSubject: (subject: Subject | null) => void
  getSubjectById: (id: string) => Subject | undefined
  getSubjectsByDay: (day: number) => Subject[]
}

export const useSubjectStore = create<SubjectState>()(
  persist(
    (set, get) => ({
      subjects: [],
      selectedSubject: null,
      
      addSubject: (subject) => set((state) => ({
        subjects: [...state.subjects, subject],
      })),
      
      updateSubject: (id, updates) => set((state) => ({
        subjects: state.subjects.map((s) =>
          s.id === id ? { ...s, ...updates, updatedAt: new Date() } : s
        ),
      })),
      
      deleteSubject: (id) => set((state) => ({
        subjects: state.subjects.filter((s) => s.id !== id),
        selectedSubject: state.selectedSubject?.id === id ? null : state.selectedSubject,
      })),
      
      setSelectedSubject: (subject) => set({ selectedSubject: subject }),
      
      getSubjectById: (id) => {
        return get().subjects.find((s) => s.id === id)
      },
      
      getSubjectsByDay: (day) => {
        return get().subjects.filter((s) =>
          s.schedule.some((sch) => sch.day === day)
        )
      },
    }),
    {
      name: 'daily-os-subjects',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        subjects: state.subjects,
      }),
    }
  )
)

// ============================================
// GRADES STORE
// ============================================

export interface Grade {
  id: string
  subjectId: string
  value: number
  maxValue: number
  weight: number
  type: 'exam' | 'test' | 'oral' | 'homework' | 'project'
  name: string
  date: Date
  note: string | null
  createdAt: Date
  updatedAt: Date
}

export interface GradeTarget {
  subjectId: string
  targetGrade: number
}

interface GradeState {
  grades: Grade[]
  targets: GradeTarget[]
  selectedGrade: Grade | null
  
  // Actions
  addGrade: (grade: Grade) => void
  updateGrade: (id: string, updates: Partial<Grade>) => void
  deleteGrade: (id: string) => void
  setSelectedGrade: (grade: Grade | null) => void
  setTarget: (subjectId: string, target: number) => void
  removeTarget: (subjectId: string) => void
  
  // Computed
  getGradesBySubject: (subjectId: string) => Grade[]
  calculateAverage: (subjectId: string) => number | null
  getGradeProgress: (subjectId: string) => { current: number | null; target: number | null; needed: number | null }
  getAllAverages: () => { subjectId: string; average: number | null }[]
}

export const useGradeStore = create<GradeState>()(
  persist(
    (set, get) => ({
      grades: [],
      targets: [],
      selectedGrade: null,
      
      addGrade: (grade) => set((state) => ({
        grades: [...state.grades, grade],
      })),
      
      updateGrade: (id, updates) => set((state) => ({
        grades: state.grades.map((g) =>
          g.id === id ? { ...g, ...updates, updatedAt: new Date() } : g
        ),
      })),
      
      deleteGrade: (id) => set((state) => ({
        grades: state.grades.filter((g) => g.id !== id),
        selectedGrade: state.selectedGrade?.id === id ? null : state.selectedGrade,
      })),
      
      setSelectedGrade: (grade) => set({ selectedGrade: grade }),
      
      setTarget: (subjectId, target) => set((state) => {
        const existing = state.targets.findIndex((t) => t.subjectId === subjectId)
        if (existing >= 0) {
          const newTargets = [...state.targets]
          newTargets[existing] = { subjectId, targetGrade: target }
          return { targets: newTargets }
        }
        return { targets: [...state.targets, { subjectId, targetGrade: target }] }
      }),
      
      removeTarget: (subjectId) => set((state) => ({
        targets: state.targets.filter((t) => t.subjectId !== subjectId),
      })),
      
      getGradesBySubject: (subjectId) => {
        return get().grades.filter((g) => g.subjectId === subjectId)
      },
      
      calculateAverage: (subjectId) => {
        const grades = get().getGradesBySubject(subjectId)
        if (grades.length === 0) return null
        
        const weightedSum = grades.reduce((sum, g) => 
          sum + (g.value / g.maxValue * 100) * g.weight, 0
        )
        const totalWeight = grades.reduce((sum, g) => sum + g.weight, 0)
        
        if (totalWeight === 0) return null
        return weightedSum / totalWeight
      },
      
      getGradeProgress: (subjectId) => {
        const current = get().calculateAverage(subjectId)
        const target = get().targets.find((t) => t.subjectId === subjectId)?.targetGrade ?? null
        
        // Calculate what grade is needed to reach target
        let needed: number | null = null
        if (target !== null && current !== null) {
          // Simplified calculation
          needed = target
        }
        
        return { current, target, needed }
      },
      
      getAllAverages: () => {
        const { grades } = get()
        const subjectIds = [...new Set(grades.map((g) => g.subjectId))]
        return subjectIds.map((subjectId) => ({
          subjectId,
          average: get().calculateAverage(subjectId),
        }))
      },
    }),
    {
      name: 'daily-os-grades',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        grades: state.grades,
        targets: state.targets,
      }),
    }
  )
)

// ============================================
// HOMEWORK STORE
// ============================================

export interface Homework {
  id: string
  subjectId: string
  title: string
  description: string | null
  dueDate: Date
  completed: boolean
  completedAt: Date | null
  priority: 'low' | 'medium' | 'high'
  estimatedTime: number | null // minutes
  reminder: boolean
  reminderTime: Date | null
  attachments: string[]
  createdAt: Date
  updatedAt: Date
}

interface HomeworkState {
  homeworks: Homework[]
  selectedHomework: Homework | null
  filterSubject: string | null
  showCompleted: boolean
  
  // Actions
  addHomework: (homework: Homework) => void
  updateHomework: (id: string, updates: Partial<Homework>) => void
  deleteHomework: (id: string) => void
  setSelectedHomework: (homework: Homework | null) => void
  completeHomework: (id: string) => void
  uncompleteHomework: (id: string) => void
  setFilterSubject: (subjectId: string | null) => void
  setShowCompleted: (show: boolean) => void
  
  // Computed
  getHomeworksBySubject: (subjectId: string) => Homework[]
  getUpcomingHomeworks: () => Homework[]
  getOverdueHomeworks: () => Homework[]
  getTodaysHomeworks: () => Homework[]
  getFilteredHomeworks: () => Homework[]
}

export const useHomeworkStore = create<HomeworkState>()(
  persist(
    (set, get) => ({
      homeworks: [],
      selectedHomework: null,
      filterSubject: null,
      showCompleted: false,
      
      addHomework: (homework) => set((state) => ({
        homeworks: [...state.homeworks, homework],
      })),
      
      updateHomework: (id, updates) => set((state) => ({
        homeworks: state.homeworks.map((h) =>
          h.id === id ? { ...h, ...updates, updatedAt: new Date() } : h
        ),
      })),
      
      deleteHomework: (id) => set((state) => ({
        homeworks: state.homeworks.filter((h) => h.id !== id),
        selectedHomework: state.selectedHomework?.id === id ? null : state.selectedHomework,
      })),
      
      setSelectedHomework: (homework) => set({ selectedHomework: homework }),
      
      completeHomework: (id) => set((state) => ({
        homeworks: state.homeworks.map((h) =>
          h.id === id ? { ...h, completed: true, completedAt: new Date() } : h
        ),
      })),
      
      uncompleteHomework: (id) => set((state) => ({
        homeworks: state.homeworks.map((h) =>
          h.id === id ? { ...h, completed: false, completedAt: null } : h
        ),
      })),
      
      setFilterSubject: (subjectId) => set({ filterSubject: subjectId }),
      setShowCompleted: (show) => set({ showCompleted: show }),
      
      getHomeworksBySubject: (subjectId) => {
        return get().homeworks.filter((h) => h.subjectId === subjectId)
      },
      
      getUpcomingHomeworks: () => {
        const now = new Date()
        now.setHours(0, 0, 0, 0)
        const weekLater = new Date(now)
        weekLater.setDate(weekLater.getDate() + 7)
        
        return get().homeworks.filter((h) => {
          if (h.completed) return false
          const dueDate = new Date(h.dueDate)
          return dueDate >= now && dueDate <= weekLater
        }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      },
      
      getOverdueHomeworks: () => {
        const now = new Date()
        now.setHours(0, 0, 0, 0)
        
        return get().homeworks.filter((h) => {
          if (h.completed) return false
          const dueDate = new Date(h.dueDate)
          dueDate.setHours(23, 59, 59, 999)
          return dueDate < now
        }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      },
      
      getTodaysHomeworks: () => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)
        
        return get().homeworks.filter((h) => {
          const dueDate = new Date(h.dueDate)
          return dueDate >= today && dueDate < tomorrow
        })
      },
      
      getFilteredHomeworks: () => {
        const { homeworks, filterSubject, showCompleted } = get()
        let filtered = [...homeworks]
        
        if (filterSubject) {
          filtered = filtered.filter((h) => h.subjectId === filterSubject)
        }
        
        if (!showCompleted) {
          filtered = filtered.filter((h) => !h.completed)
        }
        
        return filtered.sort((a, b) => {
          // Completed at the end
          if (a.completed !== b.completed) {
            return a.completed ? 1 : -1
          }
          // Sort by due date
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        })
      },
    }),
    {
      name: 'daily-os-homework',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        homeworks: state.homeworks,
      }),
    }
  )
)
