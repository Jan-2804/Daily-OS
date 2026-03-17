// AI-spezifische Typen für Daily-OS
// Diese Typen werden für KI-Operationen verwendet

import { Task, Habit, Journal, DailySummary, FocusSession, Goal, TrackerEntry } from '@prisma/client'

// ============================================
// INPUT TYPES
// ============================================

export interface UserContext {
  userId: string
  name?: string | null
  timezone?: string
  currentLevel?: number
  totalPoints?: number
  activeStreaks?: number
  recentMood?: string
  preferences?: {
    theme?: string
    dayStartTime?: number
    weekStartsOn?: number
  }
}

export interface ConversationContext {
  userId: string
  conversationHistory: ConversationMessage[]
  currentContext?: {
    currentPage?: string
    selectedDate?: Date
    activeTask?: string
  }
}

export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

// ============================================
// OUTPUT TYPES
// ============================================

export interface DailyPlan {
  date: Date
  morningBlock: TimeBlockPlan
  afternoonBlock: TimeBlockPlan
  eveningBlock: TimeBlockPlan
  priorities: string[]
  recommendations: string[]
  focusSlots: FocusSlot[]
  habitSchedule: HabitScheduleItem[]
}

export interface TimeBlockPlan {
  label: string
  startHour: number
  endHour: number
  tasks: PlannedTask[]
  energy: 'high' | 'medium' | 'low'
  focusType: 'deep_work' | 'shallow_work' | 'break' | 'routine'
}

export interface PlannedTask {
  taskId?: string
  title: string
  duration: number // minutes
  priority: 'urgent' | 'high' | 'medium' | 'low'
  category?: string
  reasoning?: string
}

export interface FocusSlot {
  startTime: string // HH:mm
  duration: number // minutes
  suggestedTask?: string
  type: 'pomodoro' | 'deep_work' | 'custom'
}

export interface HabitScheduleItem {
  habitId: string
  habitName: string
  scheduledTime?: string // HH:mm
  reminder?: boolean
}

export interface JournalInsights {
  themes: string[]
  sentiment: 'positive' | 'neutral' | 'negative' | 'mixed'
  sentimentScore: number // -1 to 1
  keyEvents: string[]
  recommendations: string[]
  patterns: PatternInsight[]
  gratitudeItems?: string[]
  achievements?: string[]
  growthAreas?: string[]
}

export interface PatternInsight {
  type: 'productive_time' | 'mood_pattern' | 'habit_trend' | 'energy_cycle' | 'task_preference'
  description: string
  confidence: number // 0-1
  data?: Record<string, unknown>
}

export interface Suggestion {
  id: string
  type: SuggestionType
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  actionable: boolean
  action?: {
    type: 'create_task' | 'schedule_habit' | 'start_focus' | 'view_report' | 'adjust_settings'
    data?: Record<string, unknown>
  }
  relevanceScore: number // 0-1
  expiresAt?: Date
}

export type SuggestionType = 
  | 'task_breakdown'
  | 'priority_adjustment'
  | 'schedule_optimization'
  | 'habit_reminder'
  | 'break_suggestion'
  | 'focus_recommendation'
  | 'wellness_tip'
  | 'reflection_prompt'
  | 'achievement_celebration'
  | 'streak_warning'
  | 'energy_management'

// ============================================
// DATA AGGREGATION TYPES
// ============================================

export interface DailyData {
  date: Date
  tasks: Pick<Task, 'id' | 'title' | 'completed' | 'priority' | 'duration' | 'completedAt'>[]
  habits: {
    habit: Pick<Habit, 'id' | 'name' | 'icon' | 'color'>
    completed: boolean
    count?: number
  }[]
  focusSessions: Pick<FocusSession, 'id' | 'duration' | 'actualDuration' | 'type' | 'status'>[]
  journal?: Pick<Journal, 'content' | 'mood' | 'moodScore' | 'highlight'> | null
  trackerEntries: Pick<TrackerEntry, 'type' | 'value' | 'unit'>[]
  summary?: Pick<DailySummary, 'dayScore' | 'productivityScore' | 'wellnessScore'> | null
  mood?: {
    score: number
    label: string
  }
}

export interface WeekData {
  startDate: Date
  endDate: Date
  days: DailyData[]
  aggregates: {
    totalTasks: number
    completedTasks: number
    completionRate: number
    totalFocusMinutes: number
    averageMood: number
    habitStreaks: number
    topCategories: string[]
    productiveHours: number[]
  }
  goals: Pick<Goal, 'id' | 'title' | 'progress' | 'status'>[]
}

// ============================================
// AI RESPONSE TYPES
// ============================================

export interface AIResponse<T> {
  success: boolean
  data?: T
  error?: string
  usage?: {
    promptTokens?: number
    completionTokens?: number
    totalTokens?: number
  }
}

export interface TaskGenerationResult {
  tasks: Array<{
    title: string
    description?: string
    priority: 'urgent' | 'high' | 'medium' | 'low'
    estimatedDuration?: number
    category?: string
    subtasks?: string[]
  }>
  reasoning?: string
}

export interface PrioritizationResult {
  prioritizedTasks: Array<{
    taskId: string
    newPriority: 'urgent' | 'high' | 'medium' | 'low'
    reasoning: string
    suggestedTime?: string
  }>
  insights: string[]
}

export interface ChatResponse {
  message: string
  suggestions?: Suggestion[]
  actions?: Array<{
    type: string
    data: Record<string, unknown>
  }>
}

// ============================================
// ACTION TYPES FOR API
// ============================================

export type AIAction = 
  | 'goalToTasks'
  | 'prioritizeTasks'
  | 'generateDailyPlan'
  | 'textToTasks'
  | 'generateDailySummary'
  | 'generateWeeklyAnalysis'
  | 'generateMotivation'
  | 'analyzeJournal'
  | 'getSuggestions'
  | 'chat'

export interface AIRequest {
  action: AIAction
  data: Record<string, unknown>
  context?: UserContext
}

// ============================================
// HELPER TYPES
// ============================================

export interface TaskInput {
  id?: string
  title: string
  description?: string
  priority?: string
  dueDate?: Date | string
  duration?: number
  category?: string
  completed?: boolean
}

export interface HabitInput {
  id: string
  name: string
  frequency: string
  streak: number
  lastCompleted?: Date | null
}

export interface GoalInput {
  title: string
  description?: string
  type: string
  deadline?: Date
  currentValue?: number
  targetValue?: number
}

// ============================================
// ERROR TYPES
// ============================================

export class AIServiceError extends Error {
  constructor(
    message: string,
    public code: AIErrorCode,
    public details?: Record<string, unknown>
  ) {
    super(message)
    this.name = 'AIServiceError'
  }
}

export type AIErrorCode = 
  | 'INVALID_INPUT'
  | 'API_ERROR'
  | 'TIMEOUT'
  | 'RATE_LIMITED'
  | 'CONTEXT_TOO_LARGE'
  | 'PARSE_ERROR'
  | 'SERVICE_UNAVAILABLE'
