// ============================================
// CORE TYPES
// ============================================

export interface User {
  id: string
  email: string
  name: string | null
  avatar: string | null
  timezone: string
  locale: string
  createdAt: Date
  updatedAt: Date
}

export interface UserSettings {
  id: string
  userId: string
  theme: 'light' | 'dark' | 'system'
  primaryColor: string
  accentColor: string
  backgroundImage: string | null
  layoutMode: 'grid' | 'list' | 'compact'
  animationsEnabled: boolean
  soundEnabled: boolean
  completionSound: string
  dayStartTime: number
  dayEndTime: number
  weekStartsOn: number
  dailyResetTime: number
  dailySummaryEnabled: boolean
  dailySummaryTime: number
  habitRemindersEnabled: boolean
  focusRemindersEnabled: boolean
  defaultPomodoroLength: number
  shortBreakLength: number
  longBreakLength: number
  longBreakInterval: number
  autoStartBreaks: boolean
  autoStartPomodoros: boolean
  gamificationEnabled: boolean
  pointsPerTask: number
  pointsPerHabit: number
  pointsPerFocusSession: number
  levelMultiplier: number
  aiSuggestionsEnabled: boolean
  aiChatEnabled: boolean
  aiProvider: 'glm' | 'openai'
}

// ============================================
// TASK TYPES
// ============================================

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'cancelled' | 'archived'

export interface Subtask {
  id: string
  taskId: string
  title: string
  completed: boolean
  order: number
  createdAt: Date
  updatedAt: Date
}

export interface Task {
  id: string
  userId: string
  title: string
  description: string | null
  completed: boolean
  completedAt: Date | null
  dueDate: Date | null
  dueTime: string | null
  startDate: Date | null
  endDate: Date | null
  duration: number | null
  allDay: boolean
  priority: TaskPriority
  importance: number
  categoryId: string | null
  category: Category | null
  folderId: string | null
  folder: Folder | null
  status: TaskStatus
  isPinned: boolean
  isFavorite: boolean
  isRecurring: boolean
  recurrenceRule: string | null
  templateId: string | null
  isTemplate: boolean
  progress: number
  pointsAwarded: number
  pointsClaimed: boolean
  aiGenerated: boolean
  aiSuggestion: string | null
  order: number
  createdAt: Date
  updatedAt: Date
  subtasks: Subtask[]
  tags: TaskTag[]
}

export interface TaskTemplate {
  id: string
  userId: string
  name: string
  description: string | null
  templateData: string
  useCount: number
  lastUsedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

// ============================================
// CATEGORIZATION TYPES
// ============================================

export interface Category {
  id: string
  userId: string
  name: string
  color: string
  icon: string | null
  description: string | null
  order: number
  createdAt: Date
  updatedAt: Date
}

export interface Tag {
  id: string
  userId: string
  name: string
  color: string
  createdAt: Date
  updatedAt: Date
}

export interface TaskTag {
  taskId: string
  tagId: string
  tag: Tag
}

export interface Folder {
  id: string
  userId: string
  name: string
  icon: string | null
  color: string | null
  parentId: string | null
  order: number
  isExpanded: boolean
  createdAt: Date
  updatedAt: Date
}

// ============================================
// HABIT TYPES
// ============================================

export interface Habit {
  id: string
  userId: string
  name: string
  description: string | null
  icon: string | null
  color: string
  frequency: 'daily' | 'weekly' | 'custom'
  daysOfWeek: number[] | null
  targetCount: number
  reminderEnabled: boolean
  reminderTime: string | null
  status: 'active' | 'paused' | 'archived'
  isPinned: boolean
  streak: number
  bestStreak: number
  totalCompletions: number
  currentLevel: number
  experience: number
  pointsPerCompletion: number
  startDate: Date
  endDate: Date | null
  createdAt: Date
  updatedAt: Date
  logs: HabitLog[]
}

export interface HabitLog {
  id: string
  habitId: string
  userId: string
  date: Date
  completed: boolean
  count: number
  note: string | null
  mood: string | null
  createdAt: Date
}

// Habit frequency type
export type HabitFrequency = 'daily' | 'weekly' | 'custom'

// Habit Stats for analytics
export interface HabitStats {
  currentStreak: number
  longestStreak: number
  totalCompletions: number
  successRate: number
  weeklyCompletion: number[]
  monthlyCompletion: number[]
}

// Extended Habit type with store properties
export interface HabitWithStore extends Habit {
  currentStreak: number
  longestStreak: number
  isActive: boolean
}

// ============================================
// JOURNAL TYPES
// ============================================

export type NoteType = 'note' | 'idea' | 'checklist' | 'voice'
export type Mood = 'great' | 'good' | 'okay' | 'bad' | 'terrible'

export interface Note {
  id: string
  userId: string
  title: string | null
  content: string
  type: NoteType
  folderId: string | null
  isPinned: boolean
  isFavorite: boolean
  tags: string[] | null
  checklistItems: ChecklistItem[] | null
  audioUrl: string | null
  audioDuration: number | null
  createdAt: Date
  updatedAt: Date
}

export interface ChecklistItem {
  text: string
  completed: boolean
}

export interface Journal {
  id: string
  userId: string
  date: Date
  type: 'daily' | 'weekly' | 'monthly'
  content: string
  mood: Mood | null
  moodScore: number | null
  dailyQuestion: string | null
  dailyAnswer: string | null
  highlight: string | null
  highlightType: string | null
  aiSummary: string | null
  aiInsights: string | null
  photos: string[] | null
  createdAt: Date
  updatedAt: Date
}

export interface Idea {
  id: string
  userId: string
  content: string
  source: 'spontaneous' | 'brainstorm' | 'dream' | 'conversation'
  status: 'new' | 'exploring' | 'implementing' | 'completed' | 'discarded'
  priority: 'low' | 'medium' | 'high'
  tags: string[] | null
  relatedTaskId: string | null
  createdAt: Date
  updatedAt: Date
}

export interface GratitudeEntry {
  id: string
  userId: string
  date: Date
  content: string
  category: 'person' | 'thing' | 'moment' | 'achievement' | 'opportunity' | null
  createdAt: Date
}

export interface Reflection {
  id: string
  userId: string
  date: Date
  type: 'daily' | 'weekly' | 'monthly'
  whatWentWell: string | null
  whatToImprove: string | null
  lessons: string | null
  nextWeekGoals: string | null
  nextMonthGoals: string | null
  aiInsights: string | null
  createdAt: Date
  updatedAt: Date
}

// ============================================
// FOCUS TYPES
// ============================================

export type FocusType = 'pomodoro' | 'deep_work' | 'custom'
export type FocusStatus = 'active' | 'paused' | 'completed' | 'cancelled'

export interface FocusSession {
  id: string
  userId: string
  startTime: Date
  endTime: Date | null
  duration: number
  actualDuration: number | null
  type: FocusType
  pomodoroCount: number
  taskId: string | null
  taskTitle: string | null
  status: FocusStatus
  interruptions: number
  focusScore: number | null
  notes: string | null
  pointsAwarded: number
  createdAt: Date
  updatedAt: Date
}

// ============================================
// TRACKER TYPES
// ============================================

export type TrackerType = 'mood' | 'water' | 'steps' | 'sleep' | 'energy' | 'stress' | 'screen_time' | 'study_time' | 'exercise' | 'weight'

export interface TrackerEntry {
  id: string
  userId: string
  type: TrackerType
  date: Date
  value: number
  unit: string | null
  note: string | null
  metadata: Record<string, unknown> | null
  createdAt: Date
  updatedAt: Date
}

// ============================================
// GAMIFICATION TYPES
// ============================================

export type AchievementCategory = 'tasks' | 'habits' | 'focus' | 'streaks' | 'special'
export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary'

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  category: AchievementCategory
  requirements: Record<string, unknown>
  points: number
  badgeId: string | null
  rarity: AchievementRarity
  createdAt: Date
}

export interface UserAchievement {
  id: string
  userId: string
  achievementId: string
  achievement: Achievement
  unlockedAt: Date
  progress: number
}

export interface Challenge {
  id: string
  name: string
  description: string
  type: 'daily' | 'weekly' | 'special'
  requirements: Record<string, unknown>
  points: number
  badgeId: string | null
  activeFrom: Date | null
  activeUntil: Date | null
  createdAt: Date
}

export interface UserChallenge {
  id: string
  userId: string
  challengeId: string
  challenge: Challenge
  status: 'active' | 'completed' | 'failed'
  progress: number
  startedAt: Date
  completedAt: Date | null
}

export interface PersonalRecord {
  id: string
  userId: string
  type: string
  value: number
  date: Date
  metadata: Record<string, unknown> | null
  createdAt: Date
  updatedAt: Date
}

// Badge for achievements
export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  points: number
  rarity: AchievementRarity
  category: AchievementCategory
}

// User Badge (earned badge)
export interface UserBadge {
  id: string
  userId: string
  badgeId: string
  badge: Badge
  unlockedAt: Date
}

// Daily Challenge
export interface DailyChallenge {
  id: string
  type: 'task' | 'habit' | 'focus' | 'journal' | 'special'
  title: string
  description: string
  target: number
  progress: number
  points: number
  icon: string
  date: Date
  completed: boolean
}

// ============================================
// GOAL & CALENDAR TYPES
// ============================================

export type GoalType = 'daily' | 'weekly' | 'monthly' | 'yearly'
export type GoalStatus = 'active' | 'completed' | 'failed' | 'paused'

export interface Goal {
  id: string
  userId: string
  title: string
  description: string | null
  type: GoalType
  startDate: Date
  endDate: Date
  targetValue: number | null
  currentValue: number
  unit: string | null
  status: GoalStatus
  progress: number
  color: string
  icon: string | null
  createdAt: Date
  updatedAt: Date
}

export interface CalendarEvent {
  id: string
  userId: string
  title: string
  description: string | null
  startDate: Date
  endDate: Date
  allDay: boolean
  isRecurring: boolean
  recurrenceRule: string | null
  recurrenceException: string | null
  source: 'manual' | 'task' | 'habit'
  taskId: string | null
  color: string
  reminderMinutes: number | null
  createdAt: Date
  updatedAt: Date
}

export interface TimeBlock {
  id: string
  taskId: string
  startTime: Date
  endTime: Date
  createdAt: Date
}

// ============================================
// DAILY SUMMARY TYPES
// ============================================

export interface DailySummary {
  id: string
  userId: string
  date: Date
  tasksTotal: number
  tasksCompleted: number
  tasksCreated: number
  habitsTotal: number
  habitsCompleted: number
  focusMinutes: number
  pomodoros: number
  dayScore: number
  productivityScore: number
  wellnessScore: number
  averageMood: Mood | null
  averageMoodScore: number | null
  aiSummary: string | null
  aiTips: string[] | null
  highlight: string | null
  highlightType: string | null
  createdAt: Date
  updatedAt: Date
}

export interface ActivityHeatmap {
  id: string
  userId: string
  date: Date
  taskCount: number
  habitCount: number
  focusCount: number
  journalCount: number
  intensity: number
  createdAt: Date
}

// ============================================
// UI STATE TYPES
// ============================================

export interface ModalState {
  isOpen: boolean
  type: string | null
  data: Record<string, unknown> | null
}

export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  duration?: number
}

export type ActiveModule = 'dashboard' | 'tasks' | 'habits' | 'journal' | 'focus' | 'calendar' | 'ai-chat' | 'learning' | 'stats' | 'settings'

// ============================================
// FILTER & SORT TYPES
// ============================================

export interface TaskFilter {
  status: TaskStatus | 'all'
  priority: TaskPriority | 'all'
  categoryId: string | 'all'
  dateRange: {
    start: Date | null
    end: Date | null
  }
  search: string
  showCompleted: boolean
}

export interface TaskSort {
  field: 'dueDate' | 'priority' | 'createdAt' | 'title' | 'duration'
  direction: 'asc' | 'desc'
}

export interface TaskFilters {
  status?: TaskStatus[]
  priority?: TaskPriority[]
  categoryId?: string
  folderId?: string
  tags?: string[]
  dueDateFrom?: Date | null
  dueDateTo?: Date | null
  searchQuery?: string
  showCompleted?: boolean
  showArchived?: boolean
}

export interface PendingOperation {
  type: 'create' | 'update' | 'delete'
  timestamp: Date
  data?: Partial<Task>
}

// ============================================
// STATS TYPES
// ============================================

export interface WeeklyStats {
  weekStart: Date
  weekEnd: Date
  tasksCompleted: number
  tasksCreated: number
  habitsCompleted: number
  totalFocusMinutes: number
  averageDayScore: number
  streakDays: number
}

export interface MonthlyStats {
  monthStart: Date
  monthEnd: Date
  tasksCompleted: number
  tasksCreated: number
  habitsCompleted: number
  totalFocusMinutes: number
  averageDayScore: number
  bestDay: Date | null
  worstDay: Date | null
  streakDays: number
  longestStreak: number
}
