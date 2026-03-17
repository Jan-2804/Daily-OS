// API Route für AI-Anfragen
// POST /api/ai mit { action, data }

import { NextRequest, NextResponse } from 'next/server'
import { aiService } from '@/lib/ai/ai-service'
import { db } from '@/lib/db'
import {
  AIAction,
  AIRequest,
  AIResponse,
  UserContext,
  DailyData,
  WeekData,
  ConversationContext,
} from '@/lib/ai/types'

// ============================================
// HELPER FUNCTIONS
// ============================================

function getDefaultUserContext(): UserContext {
  return {
    userId: 'default',
    name: 'Nutzer',
    timezone: 'Europe/Berlin',
    currentLevel: 1,
    totalPoints: 0,
    activeStreaks: 0,
    preferences: {
      dayStartTime: 6,
      weekStartsOn: 1,
    },
  }
}

async function getUserContext(userId?: string): Promise<UserContext> {
  if (!userId) {
    return getDefaultUserContext()
  }

  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        settings: true,
        habits: {
          where: { status: 'active' },
          select: { streak: true },
        },
      },
    })

    if (!user) {
      return getDefaultUserContext()
    }

    const activeStreaks = user.habits.filter(h => h.streak > 0).length

    return {
      userId: user.id,
      name: user.name,
      timezone: user.timezone,
      currentLevel: 1, // TODO: Calculate from achievements
      totalPoints: 0, // TODO: Calculate from tasks/habits
      activeStreaks,
      preferences: {
        dayStartTime: user.settings?.dayStartTime,
        weekStartsOn: user.settings?.weekStartsOn,
      },
    }
  } catch (error) {
    console.error('Error fetching user context:', error)
    return getDefaultUserContext()
  }
}

// ============================================
// ACTION HANDLERS
// ============================================

async function handleGoalToTasks(data: {
  goal: { title: string; description?: string; type: string; endDate?: string; currentValue?: number; targetValue?: number }
  userId?: string
}) {
  const context = await getUserContext(data.userId)
  return aiService.goalToTasks({
    title: data.goal.title,
    description: data.goal.description,
    type: data.goal.type,
    deadline: data.goal.endDate ? new Date(data.goal.endDate) : undefined,
    currentValue: data.goal.currentValue,
    targetValue: data.goal.targetValue,
  }, context)
}

async function handlePrioritizeTasks(data: {
  taskIds?: string[]
  userId?: string
}) {
  const context = await getUserContext(data.userId)
  
  let tasks = []
  if (data.taskIds && data.taskIds.length > 0) {
    tasks = await db.task.findMany({
      where: { id: { in: data.taskIds } },
    })
  } else if (data.userId) {
    tasks = await db.task.findMany({
      where: { 
        userId: data.userId,
        completed: false,
      },
      take: 20,
    })
  }

  const formattedTasks = aiService.formatTasksForAI(tasks)
  return aiService.prioritizeTasks(formattedTasks, context)
}

async function handleGenerateDailyPlan(data: {
  userId?: string
  date?: string
}) {
  const context = await getUserContext(data.userId)
  const targetDate = data.date ? new Date(data.date) : new Date()
  
  const startOfDay = new Date(targetDate)
  startOfDay.setHours(0, 0, 0, 0)
  
  const endOfDay = new Date(targetDate)
  endOfDay.setHours(23, 59, 59, 999)

  const [tasks, habits] = await Promise.all([
    data.userId ? db.task.findMany({
      where: {
        userId: data.userId,
        completed: false,
        OR: [
          { dueDate: null },
          { dueDate: { gte: startOfDay, lte: endOfDay } },
        ],
      },
      take: 15,
    }) : [],
    data.userId ? db.habit.findMany({
      where: {
        userId: data.userId,
        status: 'active',
      },
      include: {
        logs: {
          where: { date: startOfDay },
          take: 1,
        },
      },
    }) : [],
  ])

  const formattedTasks = aiService.formatTasksForAI(tasks)
  const formattedHabits = aiService.formatHabitsForAI(habits)

  return aiService.generateDailyPlan(formattedTasks, formattedHabits, context)
}

async function handleTextToTasks(data: {
  text: string
  userId?: string
}) {
  const context = await getUserContext(data.userId)
  return aiService.textToTasks(data.text, context)
}

async function handleGenerateDailySummary(data: {
  userId?: string
  date?: string
}) {
  const context = await getUserContext(data.userId)
  const targetDate = data.date ? new Date(data.date) : new Date()
  
  const startOfDay = new Date(targetDate)
  startOfDay.setHours(0, 0, 0, 0)
  
  const endOfDay = new Date(targetDate)
  endOfDay.setHours(23, 59, 59, 999)

  if (!data.userId) {
    return { success: false, error: 'UserId erforderlich' }
  }

  const [tasks, habits, focusSessions, journal, trackerEntries, summary] = await Promise.all([
    db.task.findMany({
      where: {
        userId: data.userId,
        OR: [
          { dueDate: { gte: startOfDay, lte: endOfDay } },
          { completedAt: { gte: startOfDay, lte: endOfDay } },
        ],
      },
    }),
    db.habit.findMany({
      where: { userId: data.userId, status: 'active' },
      include: {
        logs: { where: { date: startOfDay } },
      },
    }),
    db.focusSession.findMany({
      where: {
        userId: data.userId,
        startTime: { gte: startOfDay, lte: endOfDay },
      },
    }),
    db.journal.findUnique({
      where: {
        userId_date_type: {
          userId: data.userId,
          date: startOfDay,
          type: 'daily',
        },
      },
    }),
    db.trackerEntry.findMany({
      where: {
        userId: data.userId,
        date: startOfDay,
      },
    }),
    db.dailySummary.findUnique({
      where: {
        userId_date: {
          userId: data.userId,
          date: startOfDay,
        },
      },
    }),
  ])

  const dailyData: DailyData = {
    date: targetDate,
    tasks: tasks.map(t => ({
      id: t.id,
      title: t.title,
      completed: t.completed,
      priority: t.priority,
      duration: t.duration,
      completedAt: t.completedAt,
    })),
    habits: habits.map(h => ({
      habit: { id: h.id, name: h.name, icon: h.icon, color: h.color },
      completed: h.logs[0]?.completed ?? false,
      count: h.logs[0]?.count,
    })),
    focusSessions: focusSessions.map(f => ({
      id: f.id,
      duration: f.duration,
      actualDuration: f.actualDuration,
      type: f.type,
      status: f.status,
    })),
    journal: journal ? {
      content: journal.content,
      mood: journal.mood,
      moodScore: journal.moodScore,
      highlight: journal.highlight,
    } : null,
    trackerEntries: trackerEntries.map(t => ({
      type: t.type,
      value: t.value,
      unit: t.unit,
    })),
    summary: summary ? {
      dayScore: summary.dayScore,
      productivityScore: summary.productivityScore,
      wellnessScore: summary.wellnessScore,
    } : null,
    mood: journal?.moodScore ? {
      score: journal.moodScore,
      label: journal.mood || 'neutral',
    } : undefined,
  }

  return aiService.generateDailySummary(dailyData, context)
}

async function handleGenerateWeeklyAnalysis(data: {
  userId?: string
  startDate?: string
}) {
  const context = await getUserContext(data.userId)
  
  if (!data.userId) {
    return { success: false, error: 'UserId erforderlich' }
  }

  const endDate = new Date()
  const startDate = data.startDate ? new Date(data.startDate) : new Date(endDate)
  startDate.setDate(startDate.getDate() - 7)

  const days: DailyData[] = []
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(startDate)
    date.setDate(date.getDate() + i)
    
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)
    
    const [tasks, habits, focusSessions, journal, trackerEntries, summary] = await Promise.all([
      db.task.findMany({
        where: {
          userId: data.userId,
          OR: [
            { dueDate: { equals: startOfDay } },
            { completedAt: { gte: startOfDay, lt: new Date(startOfDay.getTime() + 86400000) } },
          ],
        },
      }),
      db.habit.findMany({
        where: { userId: data.userId, status: 'active' },
        include: { logs: { where: { date: startOfDay } } },
      }),
      db.focusSession.findMany({
        where: {
          userId: data.userId,
          startTime: { gte: startOfDay, lt: new Date(startOfDay.getTime() + 86400000) },
        },
      }),
      db.journal.findUnique({
        where: {
          userId_date_type: { userId: data.userId, date: startOfDay, type: 'daily' },
        },
      }),
      db.trackerEntry.findMany({
        where: { userId: data.userId, date: startOfDay },
      }),
      db.dailySummary.findUnique({
        where: { userId_date: { userId: data.userId, date: startOfDay } },
      }),
    ])

    days.push({
      date,
      tasks: tasks.map(t => ({
        id: t.id,
        title: t.title,
        completed: t.completed,
        priority: t.priority,
        duration: t.duration,
        completedAt: t.completedAt,
      })),
      habits: habits.map(h => ({
        habit: { id: h.id, name: h.name, icon: h.icon, color: h.color },
        completed: h.logs[0]?.completed ?? false,
      })),
      focusSessions: focusSessions.map(f => ({
        id: f.id,
        duration: f.duration,
        actualDuration: f.actualDuration,
        type: f.type,
        status: f.status,
      })),
      journal: journal ? {
        content: journal.content,
        mood: journal.mood,
        moodScore: journal.moodScore,
        highlight: journal.highlight,
      } : null,
      trackerEntries: trackerEntries.map(t => ({
        type: t.type,
        value: t.value,
        unit: t.unit,
      })),
      summary: summary ? {
        dayScore: summary.dayScore,
        productivityScore: summary.productivityScore,
        wellnessScore: summary.wellnessScore,
      } : null,
    })
  }

  const goals = await db.goal.findMany({
    where: { userId: data.userId, status: 'active' },
    select: { id: true, title: true, progress: true, status: true },
  })

  const totalTasks = days.reduce((sum, d) => sum + d.tasks.length, 0)
  const completedTasks = days.reduce((sum, d) => sum + d.tasks.filter(t => t.completed).length, 0)
  const totalFocusMinutes = days.reduce((sum, d) => 
    sum + d.focusSessions.reduce((s, f) => s + (f.actualDuration || f.duration), 0), 0)
  const moodScores = days.filter(d => d.journal?.moodScore).map(d => d.journal!.moodScore!)
  const averageMood = moodScores.length > 0 
    ? moodScores.reduce((a, b) => a + b, 0) / moodScores.length 
    : 0

  const weekData: WeekData = {
    startDate,
    endDate,
    days,
    aggregates: {
      totalTasks,
      completedTasks,
      completionRate: totalTasks > 0 ? completedTasks / totalTasks : 0,
      totalFocusMinutes,
      averageMood,
      habitStreaks: 0, // TODO: Calculate
      topCategories: [], // TODO: Calculate
      productiveHours: [], // TODO: Calculate
    },
    goals,
  }

  return aiService.generateWeeklyAnalysis(weekData, context)
}

async function handleGenerateMotivation(data: {
  userId?: string
  situation?: string
}) {
  const context = await getUserContext(data.userId)
  return aiService.generateMotivation(context, data.situation)
}

async function handleAnalyzeJournal(data: {
  journalId?: string
  content?: string
  mood?: string
  moodScore?: number
  userId?: string
}) {
  if (data.journalId) {
    const journal = await db.journal.findUnique({
      where: { id: data.journalId },
    })
    
    if (!journal) {
      return { success: false, error: 'Journal nicht gefunden' }
    }
    
    return aiService.analyzeJournal({
      content: journal.content,
      mood: journal.mood,
      moodScore: journal.moodScore,
    })
  }
  
  if (data.content) {
    return aiService.analyzeJournal({
      content: data.content,
      mood: data.mood,
      moodScore: data.moodScore,
    })
  }
  
  return { success: false, error: 'JournalId oder Content erforderlich' }
}

async function handleGetSuggestions(data: {
  userId?: string
}) {
  const context = await getUserContext(data.userId)
  
  if (!data.userId) {
    return aiService.getSuggestions(context, {})
  }

  const now = new Date()
  const startOfDay = new Date(now)
  startOfDay.setHours(0, 0, 0, 0)

  const [pendingTasks, dueToday, activeHabits, habitsCompletedToday, focusSessions, habitsWithStreaks] = await Promise.all([
    db.task.count({
      where: { userId: data.userId, completed: false },
    }),
    db.task.count({
      where: {
        userId: data.userId,
        completed: false,
        dueDate: { gte: startOfDay, lt: new Date(startOfDay.getTime() + 86400000) },
      },
    }),
    db.habit.count({
      where: { userId: data.userId, status: 'active' },
    }),
    db.habitLog.count({
      where: {
        userId: data.userId,
        date: startOfDay,
        completed: true,
      },
    }),
    db.focusSession.findMany({
      where: {
        userId: data.userId,
        startTime: { gte: startOfDay },
      },
      select: { actualDuration: true, duration: true },
    }),
    db.habit.findMany({
      where: { userId: data.userId, status: 'active', streak: { gt: 0 } },
      include: { logs: { where: { date: startOfDay } } },
    }),
  ])

  const focusMinutesToday = focusSessions.reduce((sum, s) => sum + (s.actualDuration || s.duration), 0)
  const streaksAtRisk = habitsWithStreaks.filter(h => h.streak > 2 && !h.logs[0]?.completed).length

  return aiService.getSuggestions(context, {
    pendingTasks,
    dueToday,
    activeHabits,
    habitsCompletedToday,
    focusMinutesToday,
    streaksAtRisk,
    currentHour: now.getHours(),
  })
}

async function handleChat(data: {
  message: string
  userId?: string
  conversationHistory?: Array<{ role: 'user' | 'assistant' | 'system'; content: string; timestamp: string }>
}) {
  const context: ConversationContext = {
    userId: data.userId || 'anonymous',
    conversationHistory: (data.conversationHistory || []).map(m => ({
      ...m,
      timestamp: new Date(m.timestamp),
    })),
  }
  
  return aiService.chat(data.message, context)
}

// ============================================
// ROUTE HANDLERS
// ============================================

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as AIRequest
    const { action, data, context } = body

    // Merge context userId with data userId
    const userId = data?.userId || context?.userId

    let result: AIResponse<unknown>

    switch (action) {
      case 'goalToTasks':
        result = await handleGoalToTasks({ ...data, userId })
        break
      
      case 'prioritizeTasks':
        result = await handlePrioritizeTasks({ ...data, userId })
        break
      
      case 'generateDailyPlan':
        result = await handleGenerateDailyPlan({ ...data, userId })
        break
      
      case 'textToTasks':
        result = await handleTextToTasks({ ...data, userId })
        break
      
      case 'generateDailySummary':
        result = await handleGenerateDailySummary({ ...data, userId })
        break
      
      case 'generateWeeklyAnalysis':
        result = await handleGenerateWeeklyAnalysis({ ...data, userId })
        break
      
      case 'generateMotivation':
        result = await handleGenerateMotivation({ ...data, userId })
        break
      
      case 'analyzeJournal':
        result = await handleAnalyzeJournal({ ...data, userId })
        break
      
      case 'getSuggestions':
        result = await handleGetSuggestions({ ...data, userId })
        break
      
      case 'chat':
        result = await handleChat({ ...data, userId })
        break
      
      default:
        return NextResponse.json(
          { success: false, error: `Unbekannte Aktion: ${action}` },
          { status: 400 }
        )
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('AI API error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Ein unerwarteter Fehler ist aufgetreten' 
      },
      { status: 500 }
    )
  }
}

// GET endpoint to check AI service status
export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      status: 'online',
      actions: [
        'goalToTasks',
        'prioritizeTasks',
        'generateDailyPlan',
        'textToTasks',
        'generateDailySummary',
        'generateWeeklyAnalysis',
        'generateMotivation',
        'analyzeJournal',
        'getSuggestions',
        'chat',
      ],
    },
  })
}
