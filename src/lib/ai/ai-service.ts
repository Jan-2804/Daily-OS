// Hauptklasse für alle AI-Operationen in Daily-OS
// Verwendet z-ai-web-dev-sdk für LLM-Features

import ZAI from 'z-ai-web-dev-sdk'
import { PROMPTS } from './prompts'
import {
  Task,
  Habit,
  Journal,
  DailySummary,
  FocusSession,
  Goal,
} from '@prisma/client'
import {
  DailyPlan,
  JournalInsights,
  Suggestion,
  ConversationContext,
  DailyData,
  WeekData,
  UserContext,
  TaskInput,
  HabitInput,
  GoalInput,
  AIResponse,
  TaskGenerationResult,
  PrioritizationResult,
  ChatResponse,
  AIServiceError,
} from './types'

// ============================================
// AI SERVICE CLASS
// ============================================

class AIService {
  private zai: Awaited<ReturnType<typeof ZAI.create>> | null = null

  /**
   * Initialize the AI client
   */
  private async getClient() {
    if (!this.zai) {
      this.zai = await ZAI.create()
    }
    return this.zai
  }

  /**
   * Make a chat completion request
   */
  private async complete(
    systemPrompt: string,
    userPrompt: string,
    options?: {
      temperature?: number
      maxTokens?: number
    }
  ): Promise<string> {
    try {
      const client = await this.getClient()
      
      const completion = await client.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2000,
      })

      const content = completion.choices[0]?.message?.content
      if (!content) {
        throw new AIServiceError('Keine Antwort von der KI erhalten', 'API_ERROR')
      }

      return content
    } catch (error) {
      if (error instanceof AIServiceError) throw error
      
      console.error('AI completion error:', error)
      throw new AIServiceError(
        'Fehler bei der KI-Anfrage',
        'API_ERROR',
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      )
    }
  }

  /**
   * Parse JSON response from AI
   */
  private parseJSON<T>(response: string): T {
    try {
      // Try to extract JSON from markdown code blocks if present
      let cleanResponse = response.trim()
      
      // Remove markdown code blocks
      const jsonMatch = cleanResponse.match(/```(?:json)?\s*([\s\S]*?)```/)
      if (jsonMatch) {
        cleanResponse = jsonMatch[1].trim()
      }
      
      return JSON.parse(cleanResponse) as T
    } catch (error) {
      console.error('JSON parse error:', error, 'Response:', response.substring(0, 200))
      throw new AIServiceError(
        'Fehler beim Parsen der KI-Antwort',
        'PARSE_ERROR',
        { response: response.substring(0, 500) }
      )
    }
  }

  // ============================================
  // PUBLIC METHODS
  // ============================================

  /**
   * Convert a goal into actionable tasks
   */
  async goalToTasks(
    goal: GoalInput,
    context?: UserContext
  ): Promise<AIResponse<TaskGenerationResult>> {
    try {
      const response = await this.complete(
        PROMPTS.taskGeneration.system,
        PROMPTS.taskGeneration.goalToTasks(goal, context)
      )

      const result = this.parseJSON<TaskGenerationResult>(response)

      return { success: true, data: result }
    } catch (error) {
      if (error instanceof AIServiceError) {
        return { success: false, error: error.message }
      }
      return { success: false, error: 'Unerwarteter Fehler bei der Zielaufteilung' }
    }
  }

  /**
   * Smart task prioritization
   */
  async prioritizeTasks(
    tasks: TaskInput[],
    context?: UserContext
  ): Promise<AIResponse<PrioritizationResult>> {
    try {
      if (!tasks.length) {
        return { success: true, data: { prioritizedTasks: [], insights: [] } }
      }

      const response = await this.complete(
        PROMPTS.prioritization.system,
        PROMPTS.prioritization.prioritizeTasks(tasks, context)
      )

      const result = this.parseJSON<PrioritizationResult>(response)

      return { success: true, data: result }
    } catch (error) {
      if (error instanceof AIServiceError) {
        return { success: false, error: error.message }
      }
      return { success: false, error: 'Fehler bei der Priorisierung' }
    }
  }

  /**
   * Generate daily plan
   */
  async generateDailyPlan(
    tasks: TaskInput[],
    habits: HabitInput[],
    context?: UserContext
  ): Promise<AIResponse<DailyPlan>> {
    try {
      const response = await this.complete(
        PROMPTS.dailyPlan.system,
        PROMPTS.dailyPlan.generateDailyPlan(tasks, habits, context),
        { maxTokens: 3000 }
      )

      const result = this.parseJSON<DailyPlan>(response)

      return { success: true, data: result }
    } catch (error) {
      if (error instanceof AIServiceError) {
        return { success: false, error: error.message }
      }
      return { success: false, error: 'Fehler bei der Tagesplanung' }
    }
  }

  /**
   * Convert text to tasks
   */
  async textToTasks(
    text: string,
    context?: UserContext
  ): Promise<AIResponse<TaskGenerationResult>> {
    try {
      if (!text.trim()) {
        return { success: true, data: { tasks: [] } }
      }

      const response = await this.complete(
        PROMPTS.taskGeneration.system,
        PROMPTS.taskGeneration.textToTasks(text, context)
      )

      const result = this.parseJSON<TaskGenerationResult>(response)

      return { success: true, data: result }
    } catch (error) {
      if (error instanceof AIServiceError) {
        return { success: false, error: error.message }
      }
      return { success: false, error: 'Fehler bei der Textanalyse' }
    }
  }

  /**
   * Generate daily summary
   */
  async generateDailySummary(
    day: DailyData,
    context?: UserContext
  ): Promise<AIResponse<string>> {
    try {
      const response = await this.complete(
        PROMPTS.dailySummary.system,
        PROMPTS.dailySummary.generateDailySummary(day, context),
        { temperature: 0.8 }
      )

      return { success: true, data: response }
    } catch (error) {
      if (error instanceof AIServiceError) {
        return { success: false, error: error.message }
      }
      return { success: false, error: 'Fehler bei der Tageszusammenfassung' }
    }
  }

  /**
   * Generate weekly analysis
   */
  async generateWeeklyAnalysis(
    weekData: WeekData,
    context?: UserContext
  ): Promise<AIResponse<string>> {
    try {
      const response = await this.complete(
        PROMPTS.weeklyAnalysis.system,
        PROMPTS.weeklyAnalysis.generateWeeklyAnalysis(weekData, context),
        { maxTokens: 3000, temperature: 0.7 }
      )

      return { success: true, data: response }
    } catch (error) {
      if (error instanceof AIServiceError) {
        return { success: false, error: error.message }
      }
      return { success: false, error: 'Fehler bei der Wochenanalyse' }
    }
  }

  /**
   * Generate motivation text
   */
  async generateMotivation(
    context: UserContext,
    situation?: string
  ): Promise<AIResponse<string>> {
    try {
      const response = await this.complete(
        PROMPTS.motivation.system,
        PROMPTS.motivation.generateMotivation(context, situation),
        { temperature: 0.9 }
      )

      return { success: true, data: response }
    } catch (error) {
      if (error instanceof AIServiceError) {
        return { success: false, error: error.message }
      }
      return { success: false, error: 'Fehler bei der Motivationsgenerierung' }
    }
  }

  /**
   * Analyze journal entry
   */
  async analyzeJournal(
    journal: { content: string; mood?: string | null; moodScore?: number | null }
  ): Promise<AIResponse<JournalInsights>> {
    try {
      if (!journal.content.trim()) {
        return {
          success: true,
          data: {
            themes: [],
            sentiment: 'neutral',
            sentimentScore: 0,
            keyEvents: [],
            recommendations: [],
            patterns: [],
          },
        }
      }

      const response = await this.complete(
        PROMPTS.journalAnalysis.system,
        PROMPTS.journalAnalysis.analyzeJournal(
          journal.content,
          journal.mood || undefined,
          journal.moodScore || undefined
        ),
        { temperature: 0.5 }
      )

      const result = this.parseJSON<JournalInsights>(response)

      return { success: true, data: result }
    } catch (error) {
      if (error instanceof AIServiceError) {
        return { success: false, error: error.message }
      }
      return { success: false, error: 'Fehler bei der Journal-Analyse' }
    }
  }

  /**
   * Get smart suggestions
   */
  async getSuggestions(
    context: UserContext,
    currentData: {
      pendingTasks?: number
      dueToday?: number
      activeHabits?: number
      habitsCompletedToday?: number
      focusMinutesToday?: number
      streaksAtRisk?: number
      currentHour?: number
    }
  ): Promise<AIResponse<Suggestion[]>> {
    try {
      const response = await this.complete(
        PROMPTS.suggestions.system,
        PROMPTS.suggestions.getSuggestions(context, currentData),
        { temperature: 0.6 }
      )

      const result = this.parseJSON<Suggestion[]>(response)

      return { success: true, data: result }
    } catch (error) {
      if (error instanceof AIServiceError) {
        return { success: false, error: error.message }
      }
      return { success: false, error: 'Fehler bei den Vorschlägen' }
    }
  }

  /**
   * Chat with AI assistant
   */
  async chat(
    message: string,
    context: ConversationContext
  ): Promise<AIResponse<ChatResponse>> {
    try {
      const userContext: UserContext = {
        userId: context.userId,
        name: undefined, // Will be filled from context if available
      }

      const response = await this.complete(
        PROMPTS.chat.system,
        PROMPTS.chat.chatMessage(
          message,
          userContext,
          context.conversationHistory.map(m => ({
            role: m.role,
            content: m.content,
          }))
        ),
        { temperature: 0.8, maxTokens: 2000 }
      )

      const result = this.parseJSON<ChatResponse>(response)

      return { success: true, data: result }
    } catch (error) {
      if (error instanceof AIServiceError) {
        return { success: false, error: error.message }
      }
      return { success: false, error: 'Fehler im Chat' }
    }
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  /**
   * Format tasks from database for AI processing
   */
  formatTasksForAI(tasks: Task[]): TaskInput[] {
    return tasks.map(task => ({
      id: task.id,
      title: task.title,
      description: task.description || undefined,
      priority: task.priority,
      dueDate: task.dueDate || undefined,
      duration: task.duration || undefined,
      completed: task.completed,
    }))
  }

  /**
   * Format habits from database for AI processing
   */
  formatHabitsForAI(habits: (Habit & { logs?: { date: Date; completed: boolean }[] })[]): HabitInput[] {
    return habits.map(habit => ({
      id: habit.id,
      name: habit.name,
      frequency: habit.frequency,
      streak: habit.streak,
      lastCompleted: habit.logs?.[0]?.completed ? habit.logs[0].date : null,
    }))
  }

  /**
   * Format goal from database for AI processing
   */
  formatGoalForAI(goal: Goal): GoalInput {
    return {
      title: goal.title,
      description: goal.description || undefined,
      type: goal.type,
      deadline: goal.endDate,
      currentValue: goal.currentValue || undefined,
      targetValue: goal.targetValue || undefined,
    }
  }
}

// ============================================
// EXPORT SINGLETON
// ============================================

export const aiService = new AIService()
export default aiService
