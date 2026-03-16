# 📋 Daily-OS Implementierungsplan

**Tech Stack:** Next.js 16, Prisma/SQLite, Zustand, z-ai-web-dev-sdk, shadcn/ui, Tailwind CSS 4, Framer Motion, DnD Kit

---

## 1. DATABASE SCHEMA DESIGN

```prisma
// ============================================
// CORE MODELS
// ============================================

// === USER & SETTINGS ===
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  name          String?
  avatar        String?
  timezone      String   @default("Europe/Berlin")
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  // Relations
  settings      UserSettings?
  tasks         Task[]
  habits        Habit[]
  habitLogs     HabitLog[]
  notes         Note[]
  journals      Journal[]
  focusSessions FocusSession[]
  trackers      TrackerEntry[]
  achievements  Achievement[]
  badges        UserBadge[]
  categories    Category[]
  tags          Tag[]
  folders       Folder[]
  templates     TaskTemplate[]
  goals         Goal[]
  events        CalendarEvent[]
}

model UserSettings {
  id                   String   @id @default(cuid())
  userId               String   @unique
  user                 User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Theme & Personalization
  theme                String   @default("system") // light, dark, system
  primaryColor         String   @default("#6366f1")
  accentColor          String   @default("#8b5cf6")
  backgroundPattern    String?
  customBackground     String?
  fontSize             String   @default("medium") // small, medium, large
  animationsEnabled    Boolean  @default(true)
  soundsEnabled        Boolean  @default(true)
  soundVolume          Float    @default(0.5)
  layoutMode           String   @default("default") // default, compact, spacious
  
  // Notifications
  dailyReminderEnabled Boolean  @default(true)
  dailyReminderTime    String   @default("20:00")
  habitReminderEnabled Boolean  @default(true)
  focusReminderEnabled Boolean  @default(true)
  
  // Gamification
  gamificationEnabled  Boolean  @default(true)
  motivationalQuotes   Boolean  @default(true)
  
  // Focus Settings
  pomodoroDuration     Int      @default(25)
  shortBreakDuration   Int      @default(5)
  longBreakDuration    Int      @default(15)
  longBreakInterval    Int      @default(4)
  focusSound           String   @default("chime")
  
  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt
}

// ============================================
// TASKS MODULE
// ============================================

model Task {
  id               String     @id @default(cuid())
  userId           String
  user             User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Basic Fields
  title            String
  description      String?
  status           String     @default("pending") // pending, in_progress, completed, archived
  priority         String     @default("medium") // low, medium, high, urgent
  
  // Scheduling
  dueDate          DateTime?
  dueTime          String?
  startDate        DateTime?
  endDate          DateTime?
  estimatedDuration Int?      // in minutes
  actualDuration   Int?       // in minutes
  
  // Sorting & Display
  order            Int        @default(0)
  isPinned         Boolean    @default(false)
  isFavorite       Boolean    @default(false)
  isHighlighted    Boolean    @default(false) // Tageshighlight
  
  // Recurrence
  isRecurring      Boolean    @default(false)
  recurrenceRule   String?    // RRule string
  recurrenceEnd    DateTime?
  parentRecurringId String?   // Reference to original recurring task
  
  // Relations
  categoryId       String?
  category         Category?  @relation(fields: [categoryId], references: [id])
  folderId         String?
  folder           Folder?    @relation(fields: [folderId], references: [id])
  tags             Tag[]
  subtasks         Subtask[]
  
  // Template
  templateId       String?
  template         TaskTemplate? @relation(fields: [templateId], references: [id])
  
  // Timestamps
  completedAt      DateTime?
  archivedAt       DateTime?
  createdAt        DateTime   @default(now())
  updatedAt        DateTime   @updatedAt
  
  @@index([userId, dueDate])
  @@index([userId, status])
  @@index([userId, isPinned])
}

model Subtask {
  id          String   @id @default(cuid())
  taskId      String
  task        Task     @relation(fields: [taskId], references: [id], onDelete: Cascade)
  
  title       String
  isCompleted Boolean  @default(false)
  order       Int      @default(0)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([taskId])
}

model TaskTemplate {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  name          String
  title         String
  description   String?
  priority      String   @default("medium")
  estimatedDuration Int?
  categoryId    String?
  
  tasks         Task[]
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

// ============================================
// CATEGORIZATION
// ============================================

model Category {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  name        String
  color       String   @default("#6366f1")
  icon        String?
  description String?
  
  tasks       Task[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@unique([userId, name])
}

model Tag {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  name        String
  color       String   @default("#94a3b8")
  
  tasks       Task[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@unique([userId, name])
}

model Folder {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  name        String
  icon        String?
  color       String?
  parentId    String?
  parent      Folder?  @relation("FolderHierarchy", fields: [parentId], references: [id])
  children    Folder[] @relation("FolderHierarchy")
  
  tasks       Task[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@unique([userId, name])
}

// ============================================
// CALENDAR & PLANNING
// ============================================

model CalendarEvent {
  id               String   @id @default(cuid())
  userId           String
  user             User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  title            String
  description      String?
  location         String?
  
  // Timing
  startDate        DateTime
  endDate          DateTime
  isAllDay         Boolean  @default(false)
  
  // Recurrence
  isRecurring      Boolean  @default(false)
  recurrenceRule   String?
  
  // Time Blocking
  isTimeBlock      Boolean  @default(false)
  blockType        String?  // focus, meeting, break, personal
  
  // Color coding
  color            String   @default("#6366f1")
  
  // Related task
  taskId           String?
  
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  
  @@index([userId, startDate])
}

model Goal {
  id               String   @id @default(cuid())
  userId           String
  user             User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  title            String
  description      String?
  type             String   // daily, weekly, monthly, yearly
  status           String   @default("active") // active, completed, abandoned
  
  // Progress
  targetValue      Float?
  currentValue     Float    @default(0)
  unit             String?
  
  // Dates
  startDate        DateTime
  endDate          DateTime
  completedAt      DateTime?
  
  // Related tasks
  taskIds          String?  // JSON array of task IDs
  
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  
  @@index([userId, type])
  @@index([userId, status])
}

// ============================================
// HABITS MODULE
// ============================================

model Habit {
  id                String      @id @default(cuid())
  userId            String
  user              User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Basic Fields
  name              String
  description       String?
  icon              String?
  color             String      @default("#6366f1")
  
  // Frequency
  frequency         String      @default("daily") // daily, weekly, custom
  daysOfWeek        String?     // JSON array [0,1,2,3,4,5,6] for custom
  targetCount       Int         @default(1) // times per day/week
  
  // Scheduling
  reminderEnabled   Boolean     @default(false)
  reminderTime      String?
  
  // Tracking
  isActive          Boolean     @default(true)
  startDate         DateTime    @default(now())
  endDate           DateTime?
  
  // Stats (denormalized for performance)
  currentStreak     Int         @default(0)
  longestStreak     Int         @default(0)
  totalCompletions  Int         @default(0)
  successRate       Float       @default(0)
  
  // Level System
  level             Int         @default(1)
  experience        Int         @default(0)
  
  logs              HabitLog[]
  
  createdAt         DateTime    @default(now())
  updatedAt         DateTime    @updatedAt
  
  @@index([userId, isActive])
}

model HabitLog {
  id              String   @id @default(cuid())
  habitId         String
  habit           Habit    @relation(fields: [habitId], references: [id], onDelete: Cascade)
  userId          String
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  date            DateTime // Date of completion
  completed       Boolean  @default(true)
  count           Int      @default(1) // For habits with multiple completions
  note            String?
  
  createdAt       DateTime @default(now())
  
  @@unique([habitId, date])
  @@index([habitId, date])
  @@index([userId, date])
}

// ============================================
// NOTES & JOURNAL
// ============================================

model Note {
  id              String   @id @default(cuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Content
  title           String?
  content         String   @db.Text
  type            String   @default("note") // note, idea, checklist, daily_note
  
  // Organization
  isFavorite      Boolean  @default(false)
  isPinned        Boolean  @default(false)
  
  // For daily notes
  date            DateTime?
  
  // Tags
  tags            String?  // JSON array
  
  // Media
  attachments     String?  // JSON array of file paths
  voiceNoteUrl    String?
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([userId, type])
  @@index([userId, date])
}

model Journal {
  id              String   @id @default(cuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Content
  content         String   @db.Text
  type            String   @default("daily") // daily, weekly, monthly, reflection
  
  // Date
  date            DateTime
  
  // Structured Fields
  gratitude       String?  // JSON array for gratitude list
  wins            String?  // JSON array for daily wins
  challenges      String?  // JSON array
  learnings       String?  // JSON array
  mood            String?  // happy, neutral, sad, stressed, energetic
  
  // Daily Question
  dailyQuestion   String?
  dailyAnswer     String?
  
  // Media
  photoUrl        String?
  voiceNoteUrl    String?
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@unique([userId, date, type])
  @@index([userId, date])
}

// ============================================
// FOCUS & TIMER
// ============================================

model FocusSession {
  id              String   @id @default(cuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Session Details
  startTime       DateTime
  endTime         DateTime?
  duration        Int      // in minutes
  type            String   @default("pomodoro") // pomodoro, deep_work, custom
  
  // Associated Task
  taskId          String?
  taskTitle       String?
  
  // Stats
  wasCompleted    Boolean  @default(true)
  interruptions   Int      @default(0)
  
  // Notes
  notes           String?
  
  createdAt       DateTime @default(now())
  
  @@index([userId, startTime])
}

// ============================================
// TRACKING MODULE
// ============================================

model TrackerEntry {
  id              String   @id @default(cuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Type
  type            String   // mood, water, steps, sleep, energy, stress, screen_time, learning, exercise, weight
  
  // Value
  value           Float
  unit            String?  // ml, steps, hours, kg, etc.
  
  // Metadata
  notes           String?
  date            DateTime
  
  // Additional Data (JSON for flexibility)
  metadata        String?
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@unique([userId, type, date])
  @@index([userId, type])
  @@index([userId, date])
}

// ============================================
// GAMIFICATION
// ============================================

model Achievement {
  id              String   @id @default(cuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Points
  totalPoints     Int      @default(0)
  dailyPoints     Int      @default(0)
  weeklyPoints    Int      @default(0)
  monthlyPoints   Int      @default(0)
  
  // Level
  level           Int      @default(1)
  experience      Int      @default(0)
  experienceToNextLevel Int @default(100)
  
  // Streaks
  currentStreak   Int      @default(0)
  longestStreak   Int      @default(0)
  
  // Stats
  tasksCompleted  Int      @default(0)
  habitsCompleted Int      @default(0)
  focusMinutes    Int      @default(0)
  
  // Daily Challenge
  dailyChallenge      String?  // JSON
  dailyChallengeDate  DateTime?
  dailyChallengeCompleted Boolean @default(false)
  
  // Personal Records
  personalRecords String?  // JSON
  
  // Last Updated
  lastActivityDate DateTime?
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@unique([userId])
}

model Badge {
  id              String   @id @default(cuid())
  name            String
  description     String
  icon            String
  category        String   // productivity, habits, focus, consistency, special
  rarity          String   @default("common") // common, rare, epic, legendary
  requirement     String   // JSON describing unlock condition
  points          Int      @default(0)
  
  createdAt       DateTime @default(now())
  
  userBadges      UserBadge[]
}

model UserBadge {
  id              String   @id @default(cuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  badgeId         String
  badge           Badge    @relation(fields: [badgeId], references: [id])
  
  unlockedAt      DateTime @default(now())
  
  @@unique([userId, badgeId])
}

// ============================================
// DAILY OVERVIEW & STATISTICS
// ============================================

model DailySummary {
  id              String   @id @default(cuid())
  userId          String
  date            DateTime
  
  // Daily Target
  targetTasks     Int      @default(0)
  targetHabits    Int      @default(0)
  
  // Actual
  completedTasks  Int      @default(0)
  completedHabits Int      @default(0)
  
  // Score (0-100)
  dailyScore      Float    @default(0)
  
  // Highlight
  highlightTaskId String?
  highlightNote   String?
  
  // AI Summary
  aiSummary       String?
  
  // Reminders Sent
  reminderSent    Boolean  @default(false)
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@unique([userId, date])
  @@index([userId, date])
}

model ActivityHeatmap {
  id              String   @id @default(cuid())
  userId          String
  date            DateTime
  
  // Activity Count
  taskCount       Int      @default(0)
  habitCount      Int      @default(0)
  focusMinutes    Int      @default(0)
  noteCount       Int      @default(0)
  
  // Overall Activity Level (0-4)
  activityLevel   Int      @default(0)
  
  createdAt       DateTime @default(now())
  
  @@unique([userId, date])
  @@index([userId, date])
}
```

---

## 2. ORDNERSTRUKTUR

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx                 # Main dashboard layout with sidebar
│   │   ├── page.tsx                   # Today's overview (home)
│   │   │
│   │   ├── tasks/
│   │   │   ├── page.tsx               # Task list view
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx           # Task detail view
│   │   │   └── templates/
│   │   │       └── page.tsx           # Task templates
│   │   │
│   │   ├── calendar/
│   │   │   ├── page.tsx               # Calendar main view
│   │   │   ├── day/
│   │   │   │   └── page.tsx           # Day view
│   │   │   ├── week/
│   │   │   │   └── page.tsx           # Week view
│   │   │   └── month/
│   │   │       └── page.tsx           # Month view
│   │   │
│   │   ├── habits/
│   │   │   ├── page.tsx               # Habits overview
│   │   │   └── [id]/
│   │   │       └── page.tsx           # Habit detail/stats
│   │   │
│   │   ├── journal/
│   │   │   ├── page.tsx               # Journal entries list
│   │   │   ├── daily/
│   │   │   │   └── page.tsx           # Daily journal
│   │   │   └── reflections/
│   │   │       └── page.tsx           # Weekly/Monthly reflections
│   │   │
│   │   ├── notes/
│   │   │   ├── page.tsx               # Notes list
│   │   │   └── [id]/
│   │   │       └── page.tsx           # Note editor
│   │   │
│   │   ├── focus/
│   │   │   └── page.tsx               # Focus timer page
│   │   │
│   │   ├── tracking/
│   │   │   └── page.tsx               # All trackers overview
│   │   │
│   │   ├── statistics/
│   │   │   └── page.tsx               # Statistics dashboard
│   │   │
│   │   ├── goals/
│   │   │   └── page.tsx               # Goals overview
│   │   │
│   │   └── settings/
│   │       ├── page.tsx               # Settings main
│   │       ├── profile/
│   │       │   └── page.tsx           # Profile settings
│   │       ├── appearance/
│   │       │   └── page.tsx           # Theme & appearance
│   │       └── notifications/
│   │           └── page.tsx           # Notification settings
│   │
│   ├── api/
│   │   ├── tasks/
│   │   │   ├── route.ts               # GET (list), POST (create)
│   │   │   ├── [id]/
│   │   │   │   └── route.ts           # GET, PUT, DELETE
│   │   │   ├── batch/
│   │   │   │   └── route.ts           # Batch operations
│   │   │   ├── templates/
│   │   │   │   └── route.ts           # Template CRUD
│   │   │   └── subtasks/
│   │   │       └── route.ts           # Subtask operations
│   │   │
│   │   ├── habits/
│   │   │   ├── route.ts               # GET, POST
│   │   │   ├── [id]/
│   │   │   │   └── route.ts           # GET, PUT, DELETE
│   │   │   ├── logs/
│   │   │   │   └── route.ts           # Habit logs
│   │   │   └── stats/
│   │   │       └── route.ts           # Habit statistics
│   │   │
│   │   ├── calendar/
│   │   │   ├── events/
│   │   │   │   └── route.ts           # Calendar events CRUD
│   │   │   └── goals/
│   │   │       └── route.ts           # Goals CRUD
│   │   │
│   │   ├── notes/
│   │   │   └── route.ts               # Notes CRUD
│   │   │
│   │   ├── journal/
│   │   │   ├── route.ts               # Journal CRUD
│   │   │   └── daily/
│   │   │       └── route.ts           # Daily journal
│   │   │
│   │   ├── focus/
│   │   │   ├── route.ts               # Focus sessions
│   │   │   └── stats/
│   │   │       └── route.ts           # Focus statistics
│   │   │
│   │   ├── tracking/
│   │   │   ├── route.ts               # Tracker entries
│   │   │   └── [type]/
│   │   │       └── route.ts           # Type-specific tracking
│   │   │
│   │   ├── gamification/
│   │   │   ├── achievements/
│   │   │   │   └── route.ts           # Achievements
│   │   │   ├── badges/
│   │   │   │   └── route.ts           # Badges
│   │   │   └── challenges/
│   │   │       └── route.ts           # Daily challenges
│   │   │
│   │   ├── daily/
│   │   │   ├── summary/
│   │   │   │   └── route.ts           # Daily summary
│   │   │   ├── score/
│   │   │   │   └── route.ts           # Daily score
│   │   │   └── highlight/
│   │   │       └── route.ts           # Daily highlight
│   │   │
│   │   ├── ai/
│   │   │   ├── suggestions/
│   │   │   │   └── route.ts           # AI suggestions
│   │   │   ├── chat/
│   │   │   │   └── route.ts           # AI chat
│   │   │   ├── tasks-from-text/
│   │   │   │   └── route.ts           # Extract tasks from text
│   │   │   ├── daily-plan/
│   │   │   │   └── route.ts           # Generate daily plan
│   │   │   ├── prioritize/
│   │   │   │   └── route.ts           # Task prioritization
│   │   │   ├── summarize/
│   │   │   │   └── route.ts           # Summaries
│   │   │   ├── analyze/
│   │   │   │   └── route.ts           # Analytics
│   │   │   └── goals-to-tasks/
│   │   │       └── route.ts           # Break down goals
│   │   │
│   │   ├── categories/
│   │   │   └── route.ts               # Categories CRUD
│   │   │
│   │   ├── tags/
│   │   │   └── route.ts               # Tags CRUD
│   │   │
│   │   ├── folders/
│   │   │   └── route.ts               # Folders CRUD
│   │   │
│   │   ├── settings/
│   │   │   └── route.ts               # User settings
│   │   │
│   │   └── statistics/
│   │       ├── weekly/
│   │       │   └── route.ts           # Weekly stats
│   │       ├── monthly/
│   │       │   └── route.ts           # Monthly stats
│   │       └── heatmap/
│   │           └── route.ts           # Activity heatmap
│   │
│   ├── globals.css
│   └── layout.tsx                     # Root layout
│
├── components/
│   ├── ui/                            # shadcn/ui components (existing)
│   │
│   ├── layout/
│   │   ├── Sidebar.tsx                # Main navigation sidebar
│   │   ├── Header.tsx                 # Top header
│   │   ├── MobileNav.tsx              # Mobile navigation
│   │   ├── CommandPalette.tsx         # Quick actions (Cmd+K)
│   │   └── PageWrapper.tsx            # Page transition wrapper
│   │
│   ├── dashboard/
│   │   ├── DailyOverview.tsx          # Main daily overview
│   │   ├── DailyScore.tsx             # Daily score display
│   │   ├── ProgressRing.tsx           # Circular progress
│   │   ├── DailyStats.tsx             # Daily statistics
│   │   ├── QuickAddButton.tsx         # Floating quick add
│   │   └── DailyHighlight.tsx         # Highlight component
│   │
│   ├── tasks/
│   │   ├── TaskList.tsx               # Task list container
│   │   ├── TaskItem.tsx               # Individual task
│   │   ├── TaskForm.tsx               # Create/Edit task form
│   │   ├── TaskDetail.tsx             # Task detail panel
│   │   ├── SubtaskList.tsx            # Subtasks component
│   │   ├── TaskFilters.tsx            # Filter controls
│   │   ├── TaskSort.tsx               # Sort controls
│   │   ├── QuickAddTask.tsx           # Quick add input
│   │   ├── TaskTimer.tsx              # Countdown/duration
│   │   ├── TaskTemplates.tsx          # Templates UI
│   │   └── TaskCard.tsx               # Drag-drop card
│   │
│   ├── calendar/
│   │   ├── CalendarView.tsx           # Main calendar
│   │   ├── DayView.tsx                # Day view
│   │   ├── WeekView.tsx               # Week view
│   │   ├── MonthView.tsx              # Month view
│   │   ├── CalendarEvent.tsx          # Event component
│   │   ├── TimeBlock.tsx              # Time block component
│   │   ├── EventForm.tsx              # Event form
│   │   └── QuickPlan.tsx              # Quick planning
│   │
│   ├── habits/
│   │   ├── HabitList.tsx              # Habits list
│   │   ├── HabitCard.tsx              # Habit card
│   │   ├── HabitForm.tsx              # Create/Edit habit
│   │   ├── HabitCalendar.tsx          # Habit calendar
│   │   ├── HabitStreak.tsx            # Streak display
│   │   ├── HabitStats.tsx             # Statistics
│   │   ├── HabitLevel.tsx             # Level display
│   │   └── HabitWeekPlan.tsx          # Weekly plan
│   │
│   ├── notes/
│   │   ├── NoteList.tsx               # Notes list
│   │   ├── NoteEditor.tsx             # Note editor
│   │   ├── NoteCard.tsx               # Note card
│   │   ├── IdeaList.tsx               # Ideas list
│   │   ├── Checklist.tsx              # Checklist component
│   │   └── NoteAttachments.tsx        # Attachments
│   │
│   ├── journal/
│   │   ├── JournalEntry.tsx           # Journal entry
│   │   ├── DailyJournal.tsx           # Daily journal form
│   │   ├── GratitudeList.tsx          # Gratitude list
│   │   ├── DailyQuestion.tsx          # Daily question
│   │   ├── ReflectionForm.tsx         # Reflection form
│   │   ├── YearAgo.tsx                # "Year ago" component
│   │   └── JournalCalendar.tsx        # Journal calendar
│   │
│   ├── focus/
│   │   ├── PomodoroTimer.tsx          # Pomodoro timer
│   │   ├── TimerDisplay.tsx           # Timer display
│   │   ├── FocusStats.tsx             # Focus statistics
│   │   ├── DeepWorkMode.tsx           # Deep work mode
│   │   ├── SoundSelector.tsx          # Background sounds
│   │   └── FocusLevel.tsx             # Focus level
│   │
│   ├── tracking/
│   │   ├── TrackerCard.tsx            # Generic tracker card
│   │   ├── MoodTracker.tsx            # Mood tracker
│   │   ├── WaterTracker.tsx           # Water intake
│   │   ├── StepsTracker.tsx           # Steps counter
│   │   ├── SleepTracker.tsx           # Sleep log
│   │   ├── EnergyTracker.tsx          # Energy level
│   │   ├── StressTracker.tsx          # Stress level
│   │   ├── ScreenTimeTracker.tsx      # Screen time
│   │   ├── LearningTracker.tsx        # Learning time
│   │   ├── ExerciseTracker.tsx        # Exercise log
│   │   ├── WeightTracker.tsx          # Weight log
│   │   └── TrackerCharts.tsx          # Charts component
│   │
│   ├── gamification/
│   │   ├── PointsDisplay.tsx          # Points counter
│   │   ├── LevelProgress.tsx          # Level progress bar
│   │   ├── BadgeGrid.tsx              # Badges display
│   │   ├── BadgeCard.tsx              # Individual badge
│   │   ├── DailyChallenge.tsx         # Daily challenge
│   │   ├── AchievementTimeline.tsx    # Achievement timeline
│   │   ├── PersonalRecord.tsx         # Personal records
│   │   ├── MotivationalQuote.tsx      # Motivational quote
│   │   └── StreakDisplay.tsx          # Streak counter
│   │
│   ├── statistics/
│   │   ├── StatsDashboard.tsx         # Main stats dashboard
│   │   ├── WeeklyStats.tsx            # Weekly statistics
│   │   ├── MonthlyStats.tsx           # Monthly statistics
│   │   ├── ProgressChart.tsx          # Progress charts
│   │   ├── ComparisonChart.tsx        # Comparison charts
│   │   └── ActivityHeatmap.tsx        # GitHub-style heatmap
│   │
│   ├── goals/
│   │   ├── GoalList.tsx               # Goals list
│   │   ├── GoalCard.tsx               # Goal card
│   │   ├── GoalForm.tsx               # Goal form
│   │   └── GoalProgress.tsx           # Goal progress
│   │
│   ├── ai/
│   │   ├── AIChat.tsx                 # AI chat interface
│   │   ├── AISuggestions.tsx          # Suggestions panel
│   │   ├── TaskExtractor.tsx          # Text to tasks
│   │   ├── DailyPlanGenerator.tsx     # Plan generator
│   │   └── AIInsights.tsx             # AI insights
│   │
│   └── settings/
│       ├── SettingsNav.tsx            # Settings navigation
│       ├── AppearanceSettings.tsx     # Theme settings
│       ├── NotificationSettings.tsx   # Notifications
│       └── FocusSettings.tsx          # Focus settings
│
├── lib/
│   ├── db.ts                          # Prisma client (existing)
│   ├── utils.ts                       # Utilities (existing)
│   ├── constants.ts                   # App constants
│   ├── validations.ts                 # Zod schemas
│   ├── date-utils.ts                  # Date helpers
│   ├── calculations.ts                # Score/stats calculations
│   ├── gamification.ts                # Points/levels logic
│   ├── ai/
│   │   ├── client.ts                  # z-ai-web-dev-sdk setup
│   │   ├── prompts.ts                 # AI prompts
│   │   ├── parsers.ts                 # Response parsers
│   │   └── suggestions.ts             # Suggestion logic
│   └── cron/
│       ├── daily-reset.ts             # Midnight reset job
│       ├── daily-reminder.ts          # Daily reminder job
│       └── streak-update.ts           # Streak calculation
│
├── hooks/
│   ├── use-toast.ts                   # Toast hook (existing)
│   ├── use-mobile.ts                  # Mobile hook (existing)
│   ├── use-tasks.ts                   # Tasks queries
│   ├── use-habits.ts                  # Habits queries
│   ├── use-focus.ts                   # Focus timer hook
│   ├── use-statistics.ts              # Statistics queries
│   ├── use-gamification.ts            # Gamification queries
│   ├── use-notifications.ts           # Notifications hook
│   ├── use-settings.ts                # Settings hook
│   ├── use-local-storage.ts           # Local storage hook
│   ├── use-sound.ts                   # Sound effects
│   └── use-keyboard-shortcuts.ts      # Keyboard shortcuts
│
├── stores/                            # Zustand stores
│   ├── index.ts                       # Store exports
│   ├── task-store.ts                  # Tasks state
│   ├── habit-store.ts                 # Habits state
│   ├── focus-store.ts                 # Focus/timer state
│   ├── journal-store.ts               # Journal state
│   ├── tracker-store.ts               # Tracking state
│   ├── gamification-store.ts          # Gamification state
│   ├── ui-store.ts                    # UI state (modals, etc.)
│   ├── settings-store.ts              # Settings state
│   └── ai-store.ts                    # AI state
│
├── types/
│   ├── index.ts                       # Type exports
│   ├── task.ts                        # Task types
│   ├── habit.ts                       # Habit types
│   ├── journal.ts                     # Journal types
│   ├── focus.ts                       # Focus types
│   ├── tracker.ts                     # Tracker types
│   ├── gamification.ts                # Gamification types
│   ├── ai.ts                          # AI types
│   └── api.ts                         # API response types
│
└── styles/
    ├── globals.css                    # Global styles
    ├── animations.css                 # Animation keyframes
    └── themes/
        ├── light.css                  # Light theme
        └── dark.css                   # Dark theme
```

---

## 3. ZUSTAND STORE-DESIGN

### 3.1 Task Store

```typescript
// stores/task-store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface TaskState {
  // Data
  tasks: Task[];
  selectedTask: Task | null;
  filters: TaskFilters;
  sortBy: 'dueDate' | 'priority' | 'createdAt' | 'order';
  sortOrder: 'asc' | 'desc';
  
  // UI State
  isFormOpen: boolean;
  isDetailOpen: boolean;
  quickAddMode: boolean;
  
  // Actions
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  
  // Bulk Actions
  batchUpdate: (ids: string[], updates: Partial<Task>) => void;
  batchDelete: (ids: string[]) => void;
  
  // Selection
  selectTask: (task: Task | null) => void;
  
  // Filters & Sorting
  setFilters: (filters: Partial<TaskFilters>) => void;
  clearFilters: () => void;
  setSort: (sortBy: string, order: 'asc' | 'desc') => void;
  
  // UI Actions
  openForm: (task?: Task) => void;
  closeForm: () => void;
  openDetail: (task: Task) => void;
  closeDetail: () => void;
  toggleQuickAdd: () => void;
  
  // Drag & Drop
  reorderTasks: (startIndex: number, endIndex: number) => void;
  
  // Optimistic Updates
  pendingOperations: Map<string, PendingOperation>;
  addPendingOperation: (id: string, operation: PendingOperation) => void;
  clearPendingOperation: (id: string) => void;
}
```

### 3.2 Habit Store

```typescript
// stores/habit-store.ts
interface HabitState {
  // Data
  habits: Habit[];
  habitLogs: Map<string, HabitLog[]>; // habitId -> logs
  selectedHabit: Habit | null;
  
  // UI State
  viewMode: 'list' | 'calendar' | 'stats';
  selectedDate: Date;
  
  // Actions
  setHabits: (habits: Habit[]) => void;
  addHabit: (habit: Habit) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  
  // Logging
  logHabit: (habitId: string, date: Date, data: Partial<HabitLog>) => void;
  unlogHabit: (habitId: string, date: Date) => void;
  
  // Stats
  calculateStreak: (habitId: string) => number;
  calculateSuccessRate: (habitId: string, period: 'week' | 'month') => number;
  
  // Selection
  selectHabit: (habit: Habit | null) => void;
  setSelectedDate: (date: Date) => void;
}
```

### 3.3 Focus Store

```typescript
// stores/focus-store.ts
interface FocusState {
  // Timer State
  mode: 'pomodoro' | 'shortBreak' | 'longBreak' | 'deepWork' | 'custom';
  status: 'idle' | 'running' | 'paused' | 'completed';
  timeRemaining: number; // seconds
  totalTime: number;
  
  // Session
  currentSession: FocusSession | null;
  sessionsToday: FocusSession[];
  
  // Settings (from user settings)
  pomodoroDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsUntilLongBreak: number;
  completedSessions: number;
  
  // Deep Work
  deepWorkActive: boolean;
  deepWorkDuration: number;
  
  // Sound
  backgroundSound: string | null;
  soundVolume: number;
  
  // Actions
  startTimer: (mode?: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  skipToBreak: () => void;
  
  // Session Management
  startSession: (taskId?: string) => void;
  completeSession: () => void;
  cancelSession: () => void;
  
  // Sound
  setBackgroundSound: (sound: string | null) => void;
  setVolume: (volume: number) => void;
  
  // Stats
  getTodayStats: () => FocusStats;
}
```

### 3.4 Journal Store

```typescript
// stores/journal-store.ts
interface JournalState {
  // Data
  journals: Journal[];
  dailyJournals: Map<string, Journal>; // date string -> journal
  selectedJournal: Journal | null;
  
  // Daily Journal
  todayJournal: Journal | null;
  dailyQuestion: string | null;
  
  // UI State
  viewMode: 'daily' | 'list' | 'calendar';
  selectedDate: Date;
  
  // Actions
  setJournals: (journals: Journal[]) => void;
  addJournal: (journal: Journal) => void;
  updateJournal: (id: string, updates: Partial<Journal>) => void;
  deleteJournal: (id: string) => void;
  
  // Daily Journal
  setTodayJournal: (journal: Journal) => void;
  updateTodayJournal: (updates: Partial<Journal>) => void;
  
  // Structured Content
  addGratitude: (item: string) => void;
  removeGratitude: (index: number) => void;
  addWin: (win: string) => void;
  removeWin: (index: number) => void;
  
  // Navigation
  setSelectedDate: (date: Date) => void;
  goToToday: () => void;
  goToPreviousDay: () => void;
  goToNextDay: () => void;
  
  // "Year Ago"
  getYearAgoJournal: () => Journal | null;
}
```

### 3.5 Tracker Store

```typescript
// stores/tracker-store.ts
interface TrackerState {
  // Data
  entries: Map<TrackerType, TrackerEntry[]>; // type -> entries
  todayEntries: Map<TrackerType, TrackerEntry>;
  
  // UI State
  selectedTracker: TrackerType | null;
  dateRange: { start: Date; end: Date };
  
  // Tracker Targets
  targets: Map<TrackerType, TrackerTarget>;
  
  // Actions
  setEntries: (type: TrackerType, entries: TrackerEntry[]) => void;
  addEntry: (type: TrackerType, entry: TrackerEntry) => void;
  updateEntry: (type: TrackerType, id: string, updates: Partial<TrackerEntry>) => void;
  deleteEntry: (type: TrackerType, id: string) => void;
  
  // Quick Log
  quickLog: (type: TrackerType, value: number) => void;
  
  // Targets
  setTarget: (type: TrackerType, target: TrackerTarget) => void;
  
  // Stats
  getStats: (type: TrackerType, period: 'week' | 'month') => TrackerStats;
  getAverage: (type: TrackerType, period: 'week' | 'month') => number;
}
```

### 3.6 Gamification Store

```typescript
// stores/gamification-store.ts
interface GamificationState {
  // Achievement Data
  achievements: Achievement | null;
  badges: UserBadge[];
  allBadges: Badge[];
  
  // Daily Challenge
  dailyChallenge: DailyChallenge | null;
  
  // Points Animation
  pointsToAdd: number;
  showPointsAnimation: boolean;
  
  // Level Up
  showLevelUp: boolean;
  newLevel: number;
  
  // Actions
  setAchievements: (achievements: Achievement) => void;
  addPoints: (points: number, reason: string) => void;
  checkLevelUp: () => boolean;
  
  // Badges
  unlockBadge: (badgeId: string) => void;
  checkBadgeUnlocks: () => string[]; // Returns newly unlocked badges
  
  // Challenges
  completeDailyChallenge: () => void;
  generateDailyChallenge: () => void;
  
  // Animations
  triggerPointsAnimation: (points: number) => void;
  triggerLevelUpAnimation: (level: number) => void;
  dismissAnimation: () => void;
  
  // Personal Records
  checkPersonalRecord: (type: string, value: number) => boolean;
  updatePersonalRecord: (type: string, value: number) => void;
}
```

### 3.7 UI Store

```typescript
// stores/ui-store.ts
interface UIState {
  // Sidebar
  sidebarCollapsed: boolean;
  sidebarWidth: number;
  
  // Theme
  theme: 'light' | 'dark' | 'system';
  
  // Modals
  activeModal: string | null;
  modalData: any;
  
  // Command Palette
  commandPaletteOpen: boolean;
  
  // Notifications
  toasts: Toast[];
  
  // Loading States
  globalLoading: boolean;
  loadingMessage: string;
  
  // Actions
  toggleSidebar: () => void;
  setSidebarWidth: (width: number) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  
  // Modals
  openModal: (modalId: string, data?: any) => void;
  closeModal: () => void;
  
  // Command Palette
  toggleCommandPalette: () => void;
  
  // Notifications
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  
  // Loading
  setGlobalLoading: (loading: boolean, message?: string) => void;
}
```

### 3.8 Settings Store

```typescript
// stores/settings-store.ts
interface SettingsState {
  settings: UserSettings | null;
  isLoading: boolean;
  
  // Actions
  setSettings: (settings: UserSettings) => void;
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  
  // Quick Settings
  toggleTheme: () => void;
  toggleSounds: () => void;
  toggleAnimations: () => void;
  setPomodoroDuration: (minutes: number) => void;
  
  // Notifications
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
}
```

### 3.9 AI Store

```typescript
// stores/ai-store.ts
interface AIState {
  // Chat
  chatMessages: ChatMessage[];
  isChatOpen: boolean;
  isTyping: boolean;
  
  // Suggestions
  suggestions: AISuggestion[];
  isLoadingSuggestions: boolean;
  
  // Generated Content
  generatedTasks: GeneratedTask[];
  generatedPlan: DailyPlan | null;
  
  // Insights
  insights: AIInsight[];
  
  // Actions
  // Chat
  addMessage: (message: ChatMessage) => void;
  sendMessage: (content: string) => Promise<void>;
  toggleChat: () => void;
  clearChat: () => void;
  
  // Suggestions
  fetchSuggestions: (context: SuggestionContext) => Promise<void>;
  dismissSuggestion: (id: string) => void;
  
  // Task Generation
  extractTasksFromText: (text: string) => Promise<GeneratedTask[]>;
  generateDailyPlan: (preferences: PlanPreferences) => Promise<DailyPlan>;
  
  // Prioritization
  prioritizeTasks: (tasks: Task[]) => Promise<PrioritizedTask[]>;
  
  // Analysis
  generateSummary: (period: 'day' | 'week' | 'month') => Promise<string>;
  analyzePatterns: () => Promise<AIInsight[]>;
  
  // Goals
  breakdownGoal: (goal: Goal) => Promise<Task[]>;
}
```

---

## 4. API-ROUTEN-STRUKTUR

### 4.1 Basis-Handler Pattern

```typescript
// lib/api-utils.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

// Standardisierte Response-Typen
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

// Auth-Wrapper
export function withAuth(handler: Function) {
  return async (req: NextRequest, context: any) => {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
    return handler(req, { ...context, userId: session.user.id });
  };
}

// Validation-Wrapper
export function withValidation<T extends z.ZodType>(
  schema: T,
  handler: Function
) {
  return async (req: NextRequest, context: any) => {
    try {
      const body = await req.json();
      const validated = schema.parse(body);
      return handler(req, { ...context, body: validated });
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error },
        { status: 400 }
      );
    }
  };
}
```

### 4.2 API-Routen Übersicht

| Route | Method | Beschreibung |
|-------|--------|--------------|
| `/api/tasks` | GET | Alle Tasks abrufen (mit Filterung) |
| `/api/tasks` | POST | Neuen Task erstellen |
| `/api/tasks/[id]` | GET | Einzelnen Task abrufen |
| `/api/tasks/[id]` | PUT | Task aktualisieren |
| `/api/tasks/[id]` | DELETE | Task löschen |
| `/api/tasks/batch` | POST | Batch-Operationen |
| `/api/tasks/subtasks` | POST | Subtask erstellen |
| `/api/tasks/templates` | GET/POST | Templates verwalten |
| `/api/habits` | GET/POST | Habits CRUD |
| `/api/habits/[id]` | GET/PUT/DELETE | Einzelnes Habit |
| `/api/habits/logs` | GET/POST | Habit Logs |
| `/api/habits/stats/[id]` | GET | Habit Statistiken |
| `/api/calendar/events` | GET/POST | Kalender Events |
| `/api/calendar/goals` | GET/POST | Ziele verwalten |
| `/api/notes` | GET/POST | Notizen |
| `/api/journal` | GET/POST | Journaleinträge |
| `/api/journal/daily` | GET/POST | Tagesjournal |
| `/api/focus` | GET/POST | Focus Sessions |
| `/api/focus/stats` | GET | Focus Statistiken |
| `/api/tracking` | GET/POST | Tracker Einträge |
| `/api/tracking/[type]` | GET | Typ-spezifische Daten |
| `/api/gamification/achievements` | GET/PUT | Achievements |
| `/api/gamification/badges` | GET | Verfügbare Badges |
| `/api/gamification/challenges` | GET | Daily Challenges |
| `/api/daily/summary` | GET/POST | Tageszusammenfassung |
| `/api/daily/score` | GET | Tages-Score |
| `/api/statistics/weekly` | GET | Wochenstatistik |
| `/api/statistics/monthly` | GET | Monatsstatistik |
| `/api/statistics/heatmap` | GET | Aktivitäts-Heatmap |
| `/api/ai/suggestions` | POST | KI-Vorschläge |
| `/api/ai/chat` | POST | KI-Chat |
| `/api/ai/tasks-from-text` | POST | Text zu Tasks |
| `/api/ai/daily-plan` | POST | Tagesplan generieren |
| `/api/ai/prioritize` | POST | Priorisierung |
| `/api/ai/summarize` | POST | Zusammenfassungen |
| `/api/ai/analyze` | POST | Analysen |
| `/api/ai/goals-to-tasks` | POST | Ziele aufteilen |
| `/api/categories` | GET/POST | Kategorien |
| `/api/tags` | GET/POST | Tags |
| `/api/folders` | GET/POST | Ordner |
| `/api/settings` | GET/PUT | Einstellungen |

---

## 5. KOMPONENTEN-HIERARCHIE

### 5.1 Dashboard-Seite

```
DashboardPage
├── DashboardLayout
│   ├── Sidebar
│   │   ├── Logo
│   │   ├── NavigationMenu
│   │   │   ├── NavItem (Today)
│   │   │   ├── NavItem (Tasks)
│   │   │   ├── NavItem (Calendar)
│   │   │   ├── NavItem (Habits)
│   │   │   ├── NavItem (Journal)
│   │   │   ├── NavItem (Focus)
│   │   │   └── NavItem (Statistics)
│   │   ├── GamificationSection
│   │   │   ├── PointsDisplay
│   │   │   └── LevelProgress
│   │   └── QuickAddButton
│   │
│   └── MainContent
│       ├── Header
│       │   ├── DateDisplay
│       │   ├── DailyScore
│       │   └── UserMenu
│       │
│       └── DailyOverview
│           ├── DailyGreeting
│           ├── DailyStats
│           │   ├── TasksProgress
│           │   ├── HabitsProgress
│           │   └── FocusProgress
│           ├── ProgressRing
│           ├── TodayTasks (collapsed TaskList)
│           │   └── TaskItem[]
│           ├── TodayHabits (collapsed HabitList)
│           │   └── HabitCard[]
│           ├── DailyHighlight
│           ├── MotivationalQuote
│           └── AISuggestions
```

### 5.2 Tasks-Seite

```
TasksPage
├── TasksHeader
│   ├── Title
│   ├── ViewToggle (list/board)
│   ├── FilterButton
│   └── SortButton
│
├── TaskFilters (collapsible)
│   ├── StatusFilter
│   ├── PriorityFilter
│   ├── CategoryFilter
│   ├── DateRangeFilter
│   └── SearchInput
│
├── QuickAddTask
│   └── InlineTaskForm
│
├── TaskList
│   ├── PinnedSection
│   │   └── TaskItem[]
│   ├── TodaySection
│   │   └── TaskItem[]
│   ├── UpcomingSection
│   │   └── TaskItem[]
│   └── CompletedSection (collapsible)
│       └── TaskItem[]
│
├── TaskItem
│   ├── Checkbox
│   ├── PriorityIndicator
│   ├── Title
│   ├── DueDate
│   ├── CategoryBadge
│   ├── TagsList
│   ├── SubtaskProgress
│   └── ActionMenu
│       ├── Edit
│       ├── Duplicate
│       ├── Move
│       ├── Archive
│       ├── Pin
│       ├── Save as Template
│       └── Delete
│
└── TaskDetailPanel (slide-over)
    ├── TaskHeader
    ├── TaskForm
    │   ├── TitleInput
    │   ├── DescriptionEditor
    │   ├── DatePicker
    │   ├── TimePicker
    │   ├── PrioritySelect
    │   ├── CategorySelect
    │   ├── TagsInput
    │   ├── DurationInput
    │   └── RecurrenceSettings
    ├── SubtaskList
    │   ├── SubtaskItem[]
    │   └── AddSubtaskButton
    └── TaskHistory
```

### 5.3 Habits-Seite

```
HabitsPage
├── HabitsHeader
│   ├── Title
│   ├── ViewToggle
│   └── AddHabitButton
│
├── HabitsList
│   └── HabitCard[]
│       ├── HabitIcon
│       ├── HabitName
│       ├── StreakDisplay
│       ├── LevelIndicator
│       ├── TodayStatus
│       │   ├── CompletionButton
│       │   └── CounterInput
│       └── QuickStats
│           ├── CurrentStreak
│           ├── SuccessRate
│           └── WeeklyProgress
│
├── HabitDetailSheet
│   ├── HabitHeader
│   │   ├── Icon
│   │   ├── Name
│   │   └── Level
│   ├── HabitCalendar (month view)
│   ├── HabitStats
│   │   ├── StreakChart
│   │   ├── CompletionHeatmap
│   │   └── SuccessRateChart
│   ├── WeekPlan
│   └── HabitForm
│
└── HabitStatsOverview
    ├── TotalStreaks
    ├── BestPerformingHabit
    └── WeeklyOverview
```

### 5.4 Focus-Seite

```
FocusPage
├── FocusHeader
│   ├── Title
│   └── SettingsButton
│
├── TimerSection
│   ├── TimerDisplay
│   │   ├── CircularProgress
│   │   └── TimeDigits
│   ├── TimerControls
│   │   ├── StartButton
│   │   ├── PauseButton
│   │   └── ResetButton
│   └── SessionIndicator
│       ├── CurrentModeLabel
│       └── SessionsCompleted
│
├── CurrentTaskSection
│   ├── TaskSelector
│   └── TaskDisplay
│
├── FocusSettings (drawer)
│   ├── DurationSettings
│   │   ├── PomodoroSlider
│   │   ├── ShortBreakSlider
│   │   └── LongBreakSlider
│   ├── SoundSettings
│   │   ├── BackgroundSoundSelect
│   │   └── VolumeSlider
│   └── DeepWorkSettings
│
├── FocusStats
│   ├── TodayStats
│   │   ├── TotalTime
│   │   ├── SessionsCompleted
│   │   └── FocusLevel
│   └── WeeklyChart
│
└── BackgroundSoundPlayer
    ├── SoundSelector
    └── VolumeControl
```

### 5.5 Journal-Seite

```
JournalPage
├── JournalHeader
│   ├── Title
│   ├── DateNavigation
│   │   ├── PrevButton
│   │   ├── DateDisplay
│   │   └── NextButton
│   └── ViewToggle
│
├── DailyJournal
│   ├── DateHeader
│   ├── DailyQuestion
│   │   ├── QuestionText
│   │   └── AnswerInput
│   ├── GratitudeSection
│   │   ├── GratitudeList
│   │   └── AddGratitudeButton
│   ├── WinsSection
│   │   ├── WinsList
│   │   └── AddWinButton
│   ├── ChallengesSection
│   ├── LearningsSection
│   ├── MoodSelector
│   ├── DailyNotes (rich text)
│   ├── PhotoUpload
│   └── VoiceNoteButton
│
├── YearAgoSection
│   ├── YearAgoDate
│   └── YearAgoJournalPreview
│
├── ReflectionSection
│   ├── ReflectionTabs
│   │   ├── DailyTab
│   │   ├── WeeklyTab
│   │   └── MonthlyTab
│   └── ReflectionForm
│
└── JournalList (alternative view)
    └── JournalEntryCard[]
```

### 5.6 Statistics-Seite

```
StatisticsPage
├── StatsHeader
│   ├── Title
│   └── PeriodSelector
│       ├── Week
│       ├── Month
│       └── Year
│
├── OverviewCards
│   ├── TasksCompletedCard
│   ├── HabitsSuccessCard
│   ├── FocusTimeCard
│   └── ProductivityScoreCard
│
├── ActivityHeatmap (GitHub-style)
│
├── ProgressCharts
│   ├── TasksChart
│   │   ├── LineChart (daily)
│   │   └── BarChart (comparison)
│   ├── HabitsChart
│   │   ├── CompletionRate
│   │   └── StreakHistory
│   └── FocusChart
│       ├── DailyFocusTime
│       └── WeeklyDistribution
│
├── ComparisonSection
│   ├── WeekOverWeek
│   └── MonthOverMonth
│
├── GamificationStats
│   ├── PointsEarned
│   ├── LevelProgress
│   ├── BadgesUnlocked
│   └── PersonalRecords
│
└── AIInsights
    └── InsightsList
```

---

## 6. IMPLEMENTIERUNGSREIHENFOLGE

### Phase 1: Foundation (Woche 1-2)
**Priorität: Hoch - Grundlegende Infrastruktur**

1. **Datenbank-Schema implementieren**
   - Prisma Schema erstellen
   - Migration ausführen
   - Seed-Daten für Testing

2. **Core-Setup**
   - Ordnerstruktur erstellen
   - Basis-Komponenten (Layout, Sidebar, Header)
   - Routing-Struktur
   - Basis-API-Routen (User, Settings)

3. **State Management**
   - UI Store
   - Settings Store
   - Basis-Hooks

4. **Authentifizierung**
   - NextAuth Setup (falls nicht vorhanden)
   - Session-Handling
   - Protected Routes

### Phase 2: Tasks Modul (Woche 3-4)
**Priorität: Hoch - Kern-Feature**

1. **Database & API**
   - Task API-Routen (CRUD)
   - Subtasks API
   - Templates API
   - Batch-Operationen

2. **State Management**
   - Task Store
   - Optimistic Updates

3. **Komponenten**
   - TaskList
   - TaskItem
   - TaskForm
   - QuickAddTask
   - TaskFilters

4. **Features**
   - CRUD-Operationen
   - Sortierung & Filterung
   - Pinnen & Favoriten
   - Unteraufgaben
   - Archivierung

### Phase 3: Tagesübersicht & Habits (Woche 5-6)
**Priorität: Hoch - Kern-Feature**

1. **Tagesübersicht**
   - Dashboard-Seite
   - Daily Score Berechnung
   - Fortschrittsanzeigen
   - Tageshighlight

2. **Habits API**
   - CRUD-Routen
   - Habit Logs
   - Statistik-Berechnungen
   - Streak-Logic

3. **Habits Store**
   - Habit State
   - Logging-Funktionen
   - Statistik-Hooks

4. **Habits Komponenten**
   - HabitList
   - HabitCard
   - HabitCalendar
   - HabitStats
   - Level-System

### Phase 4: Kategorisierung & Kalender (Woche 7-8)
**Priorität: Mittel**

1. **Kategorisierung**
   - Categories API
   - Tags API
   - Folders API
   - UI-Komponenten

2. **Kalender**
   - Calendar Events API
   - Goals API
   - CalendarView (Tag/Woche/Monat)
   - Time-Blocking
   - Drag-and-Drop

3. **Planung**
   - Wochen-/Monatsziele
   - Schnellplanung
   - Wiederkehrende Aufgaben

### Phase 5: Journal & Focus (Woche 9-10)
**Priorität: Mittel**

1. **Journal**
   - Journal API
   - Journal Store
   - Daily Journal
   - Gratitude & Reflections
   - "Heute vor einem Jahr"
   - Daily Question

2. **Focus Timer**
   - Focus Sessions API
   - Focus Store
   - Pomodoro Timer
   - Deep Work Mode
   - Background Sounds
   - Focus Statistics

### Phase 6: Tracking & Statistiken (Woche 11-12)
**Priorität: Mittel**

1. **Tracking**
   - Tracker API
   - Tracker Store
   - Individual Trackers
   - Charts & Visualisierung

2. **Statistiken**
   - Weekly/Monthly Stats API
   - Progress Charts
   - Activity Heatmap
   - Vergleichs-Funktionen

### Phase 7: Gamification (Woche 13)
**Priorität: Niedrig-Mittel**

1. **Punkte & Level**
   - Gamification API
   - Points Logic
   - Level System
   - Daily Challenges

2. **Badges & Achievements**
   - Badges API
   - Unlock Logic
   - Achievement Timeline
   - Personal Records

3. **Motivation**
   - Motivational Quotes
   - Animations
   - Celebrations

### Phase 8: KI-Integration (Woche 14-15)
**Priorität: Mittel-Hoch**

1. **AI Basis**
   - z-ai-web-dev-sdk Setup
   - AI Store
   - Prompt Templates

2. **KI-Features**
   - AI Chat
   - Smart Suggestions
   - Tasks from Text
   - Daily Plan Generator
   - Prioritization
   - Summaries
   - Analysis
   - Goal Breakdown

### Phase 9: Personalisierung & Polish (Woche 16)
**Priorität: Niedrig**

1. **Personalisierung**
   - Theme System
   - Color Customization
   - Layout Options
   - Sound Settings
   - Animation Preferences

2. **Final Polish**
   - Loading States
   - Error Handling
   - Responsive Design
   - Accessibility
   - Performance Optimization

### Phase 10: Testing & Deployment (Woche 17)
**Priorität: Hoch**

1. **Testing**
   - Unit Tests (kritische Funktionen)
   - Integration Tests
   - E2E Tests (Hauptflows)

2. **Deployment**
   - Production Build
   - Environment Setup
   - Database Migration
   - Cron Jobs (Daily Reset, Reminders)

---

## 7. ZUSÄTZLICHE HINWEISE

### 7.1 Kritische Abhängigkeiten

```
Tasks ─────────────────────────────────────────┐
  │                                              │
  ├──► Categories (Phase 4)                     │
  ├──► Tags (Phase 4)                           │
  └──► Folders (Phase 4)                        │
                                                 │
Habits ─────────────────────────────────────────┤
  │                                              │
  └──► Gamification (Phase 7) ◄─────────────────┘
       │
       └──► Statistics (Phase 6)
              │
              └──► AI Analysis (Phase 8)

Journal ────────────────────────────────────────
  │
  └──► AI Summary (Phase 8)

Focus ──────────────────────────────────────────
  │
  ├──► Tasks (verknüpft)
  └──► Statistics (Phase 6)
```

### 7.2 Parallelisierungsmöglichkeiten

| Parallel möglich | Abhängigkeiten |
|-----------------|----------------|
| Tasks + Habits | Nach Phase 1 |
| Journal + Focus | Nach Phase 1 |
| Categories + Tags + Folders | Nach Phase 2 |
| Tracking + Statistics | Nach Phase 3 |
| Gamification + AI | Nach Phase 6 |

### 7.3 Technische Prioritäten

1. **Performance**
   - Virtualisierung für lange Listen
   - Debouncing bei Filtern/Suche
   - Optimistic Updates
   - Inkrementelles Laden

2. **Offline-First (Optional)**
   - Service Worker
   - IndexedDB Sync
   - Conflict Resolution

3. **Accessibility**
   - ARIA Labels
   - Keyboard Navigation
   - Screen Reader Support
   - Color Contrast

### 7.4 Sicherheit

- Input Validation (Zod)
- XSS Prevention
- CSRF Protection
- Rate Limiting für AI-Endpunkte
- Sensitive Data Encryption

---

## ZUSAMMENFASSUNG

**Geschätzte Gesamtzeit:** 17 Wochen

| Phase | Dauer | Priorität |
|-------|-------|-----------|
| Foundation | 2 Wochen | Hoch |
| Tasks | 2 Wochen | Hoch |
| Tagesübersicht & Habits | 2 Wochen | Hoch |
| Kategorisierung & Kalender | 2 Wochen | Mittel |
| Journal & Focus | 2 Wochen | Mittel |
| Tracking & Statistiken | 2 Wochen | Mittel |
| Gamification | 1 Woche | Niedrig-Mittel |
| KI-Integration | 2 Wochen | Mittel-Hoch |
| Personalisierung | 1 Woche | Niedrig |
| Testing & Deployment | 1 Woche | Hoch |

**Kern-Features (MVP):** Phase 1-3 (6 Wochen)
**Vollständige App:** Phase 1-10 (17 Wochen)
