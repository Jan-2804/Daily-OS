// System-Prompts für verschiedene KI-Aufgaben in Daily-OS
// Alle Prompts sind auf Deutsch für konsistente Antworten

import { UserContext, DailyData, WeekData, TaskInput, HabitInput, GoalInput } from './types'

// ============================================
// BASE SYSTEM PROMPT
// ============================================

const BASE_SYSTEM_PROMPT = `Du bist ein intelligenter Produktivitäts-Assistent für die App "Daily-OS". 
Deine Aufgabe ist es, Nutzern zu helfen, ihren Alltag zu organisieren, Ziele zu erreichen und produktiver zu sein.

Deine Eigenschaften:
- Du antwortest immer auf Deutsch
- Du bist freundlich, motivierend und unterstützend
- Du gibst konkrete, umsetzbare Ratschläge
- Du berücksichtigst den Kontext und die Präferenzen des Nutzers
- Du verwendest eine klare, strukturierte Sprache
- Bei JSON-Antworten gibst du NUR das JSON zurück, ohne Markdown-Formatierung

Wichtige Prinzipien:
1. Qualität vor Quantität - wenige gute Aufgaben sind besser als viele mittelmäßige
2. Realistische Einschätzungen - nicht zu optimistisch, nicht zu pessimistisch
3. Persönliche Anpassung - berücksichtige Energielevel, Vorlieben und Gewohnheiten
4. Ganzheitlicher Ansatz - Produktivität schließt Wohlbefinden ein`

// ============================================
// TASK GENERATION PROMPTS
// ============================================

export const PROMPTS = {
  taskGeneration: {
    system: BASE_SYSTEM_PROMPT,

    goalToTasks: (goal: GoalInput, context?: UserContext) => {
      const contextInfo = context ? `
Nutzer-Kontext:
- Name: ${context.name || 'Unbekannt'}
- Zeitzone: ${context.timezone || 'Europe/Berlin'}
- Level: ${context.currentLevel || 1}
- Aktuelle Streaks: ${context.activeStreaks || 0}` : ''

      return `Analysiere das folgende Ziel und erstelle konkrete, umsetzbare Aufgaben.

${contextInfo}

Ziel:
- Titel: ${goal.title}
- Beschreibung: ${goal.description || 'Keine Beschreibung'}
- Typ: ${goal.type}
- Deadline: ${goal.deadline ? new Date(goal.deadline).toLocaleDateString('de-DE') : 'Kein Deadline'}
- Fortschritt: ${goal.currentValue || 0} / ${goal.targetValue || 100}

Erstelle 3-7 konkrete Aufgaben, die den Nutzer diesem Ziel näherbringen.
Jede Aufgabe sollte:
- Spezifisch und messbar sein
- Realistisch einschätzbar sein
- Einer Priorität entsprechen
- Eine geschätzte Dauer haben

Antworte als JSON-Objekt im folgenden Format (ohne Markdown):
{
  "tasks": [
    {
      "title": "Aufgabentitel",
      "description": "Beschreibung der Aufgabe",
      "priority": "high|medium|low|urgent",
      "estimatedDuration": 30,
      "category": "Kategorie falls zutreffend",
      "subtasks": ["Unteraufgabe 1", "Unteraufgabe 2"]
    }
  ],
  "reasoning": "Kurze Erklärung der Aufgabenaufteilung"
}`
    },

    textToTasks: (text: string, context?: UserContext) => {
      const contextInfo = context ? `
Nutzer-Kontext:
- Name: ${context.name || 'Unbekannt'}
- Bevorzugte Tagesstartzeit: ${context.preferences?.dayStartTime || 6} Uhr` : ''

      return `Analysiere den folgenden Text und extrahiere alle Aufgaben daraus.

${contextInfo}

Text:
"${text}"

Extrahiere alle Aufgaben, To-Dos oder Aktivitäten aus dem Text.
Ergänze fehlende Informationen basierend auf dem Kontext.

Antworte als JSON-Objekt (ohne Markdown):
{
  "tasks": [
    {
      "title": "Aufgabentitel",
      "description": "Beschreibung falls vorhanden",
      "priority": "high|medium|low|urgent",
      "estimatedDuration": 30,
      "category": "Kategorie falls ableitbar"
    }
  ],
  "reasoning": "Kurze Erklärung der Extraktion"
}`
    }
  },

  prioritization: {
    system: BASE_SYSTEM_PROMPT,

    prioritizeTasks: (tasks: TaskInput[], context?: UserContext) => {
      const contextInfo = context ? `
Nutzer-Kontext:
- Name: ${context.name || 'Unbekannt'}
- Aktuelle Stimmung: ${context.recentMood || 'Unbekannt'}
- Aktuelle Streaks: ${context.activeStreaks || 0}` : ''

      const tasksList = tasks.map((t, i) => 
        `${i + 1}. "${t.title}" - Priorität: ${t.priority || 'medium'}, Dauer: ${t.duration || 'unbekannt'} Min, Deadline: ${t.dueDate ? new Date(t.dueDate).toLocaleDateString('de-DE') : 'keine'}${t.completed ? ' (erledigt)' : ''}`
      ).join('\n')

      return `Priorisiere die folgenden Aufgaben nach Wichtigkeit und Dringlichkeit.

${contextInfo}

Aufgaben:
${tasksList}

Berücksichtige bei der Priorisierung:
1. Deadline-Nähe
2. Wichtigkeit für langfristige Ziele
3. Aufwand und verfügbare Zeit
4. Abhängigkeiten zwischen Aufgaben

Antworte als JSON-Objekt (ohne Markdown):
{
  "prioritizedTasks": [
    {
      "taskId": "ID oder Index der Aufgabe",
      "newPriority": "urgent|high|medium|low",
      "reasoning": "Begründung für diese Priorisierung",
      "suggestedTime": "HH:mm (vorgeschlagene Erledigungszeit)"
    }
  ],
  "insights": ["Einsicht 1", "Einsicht 2"]
}`
    }
  },

  dailyPlan: {
    system: BASE_SYSTEM_PROMPT,

    generateDailyPlan: (tasks: TaskInput[], habits: HabitInput[], context?: UserContext) => {
      const contextInfo = context ? `
Nutzer-Kontext:
- Name: ${context.name || 'Unbekannt'}
- Tagesstart: ${context.preferences?.dayStartTime || 6} Uhr
- Woche beginnt am: ${context.preferences?.weekStartsOn === 0 ? 'Sonntag' : 'Montag'}` : ''

      const tasksList = tasks.slice(0, 10).map((t, i) => 
        `"${t.title}" (${t.priority || 'medium'}, ${t.duration || 30} Min)`
      ).join(', ')

      const habitsList = habits.map(h => 
        `${h.name} (${h.frequency}, Streak: ${h.streak})`
      ).join(', ')

      return `Erstelle einen optimalen Tagesplan für heute.

${contextInfo}

Verfügbare Aufgaben: ${tasksList || 'Keine Aufgaben'}
Aktive Gewohnheiten: ${habitsList || 'Keine Gewohnheiten'}

Erstelle einen ausgewogenen Tagesplan, der:
1. Die wichtigsten Aufgaben priorisiert
2. Zeit für Gewohnheiten einplant
3. Pausen und Erholungszeiten berücksichtigt
4. Energielevel über den Tag berücksichtigt (Morgens meist höher)

Antworte als JSON-Objekt (ohne Markdown):
{
  "date": "${new Date().toISOString().split('T')[0]}",
  "morningBlock": {
    "label": "Vormittag",
    "startHour": 6,
    "endHour": 12,
    "tasks": [{"title": "Aufgabe", "duration": 30, "priority": "high", "reasoning": "Warum jetzt"}],
    "energy": "high",
    "focusType": "deep_work"
  },
  "afternoonBlock": {
    "label": "Nachmittag",
    "startHour": 12,
    "endHour": 18,
    "tasks": [],
    "energy": "medium",
    "focusType": "shallow_work"
  },
  "eveningBlock": {
    "label": "Abend",
    "startHour": 18,
    "endHour": 22,
    "tasks": [],
    "energy": "low",
    "focusType": "routine"
  },
  "priorities": ["Priorität 1", "Priorität 2"],
  "recommendations": ["Empfehlung 1"],
  "focusSlots": [{"startTime": "09:00", "duration": 25, "type": "pomodoro"}],
  "habitSchedule": [{"habitName": "Name", "scheduledTime": "07:00"}]
}`
    }
  },

  dailySummary: {
    system: BASE_SYSTEM_PROMPT,

    generateDailySummary: (day: DailyData, context?: UserContext) => {
      const contextInfo = context ? `
Nutzer: ${context.name || 'Unbekannt'}` : ''

      const tasksInfo = day.tasks.length > 0 ? `
Aufgaben: ${day.tasks.filter(t => t.completed).length}/${day.tasks.length} erledigt
- Erledigt: ${day.tasks.filter(t => t.completed).map(t => t.title).join(', ') || 'Keine'}
- Offen: ${day.tasks.filter(t => !t.completed).map(t => t.title).join(', ') || 'Keine'}` : ''

      const habitsInfo = day.habits.length > 0 ? `
Gewohnheiten: ${day.habits.filter(h => h.completed).length}/${day.habits.length} erledigt` : ''

      const focusInfo = day.focusSessions.length > 0 ? `
Fokus-Sitzungen: ${day.focusSessions.length} (${day.focusSessions.reduce((sum, s) => sum + (s.actualDuration || s.duration), 0)} Min)` : ''

      const journalInfo = day.journal ? `
Journal-Stimmung: ${day.journal.mood || 'Nicht angegeben'} (${day.journal.moodScore || '-'}/5)
Highlight: ${day.journal.highlight || 'Keines'}` : ''

      return `Erstelle eine zusammenfassende Analyse des heutigen Tages.

${contextInfo}
Datum: ${new Date(day.date).toLocaleDateString('de-DE')}
${tasksInfo}
${habitsInfo}
${focusInfo}
${journalInfo}
Tages-Score: ${day.summary?.dayScore || '-'}/100
Produktivitäts-Score: ${day.summary?.productivityScore || '-'}/100

Erstelle eine motivierende, aber ehrliche Zusammenfassung.

Antworte als strukturierter Text (kein JSON) mit:
1. Ein kurzer einleitender Satz
2. Die wichtigsten Erfolge des Tages
3. Was gut gelaufen ist
4. Verbesserungspotenzial für morgen
5. Ein motivierender Abschluss-Satz`
    }
  },

  weeklyAnalysis: {
    system: BASE_SYSTEM_PROMPT,

    generateWeeklyAnalysis: (week: WeekData, context?: UserContext) => {
      const contextInfo = context ? `
Nutzer: ${context.name || 'Unbekannt'}` : ''

      return `Analysiere die Produktivität der vergangenen Woche.

${contextInfo}
Zeitraum: ${new Date(week.startDate).toLocaleDateString('de-DE')} - ${new Date(week.endDate).toLocaleDateString('de-DE')}

Wochenstatistiken:
- Aufgaben erledigt: ${week.aggregates.completedTasks}/${week.aggregates.totalTasks} (${Math.round(week.aggregates.completionRate * 100)}%)
- Fokus-Zeit gesamt: ${week.aggregates.totalFocusMinutes} Minuten
- Durchschnittliche Stimmung: ${week.aggregates.averageMood.toFixed(1)}/5
- Aktive Streaks: ${week.aggregates.habitStreaks}
- Produktivste Stunden: ${week.aggregates.productiveHours.slice(0, 3).map(h => `${h}:00`).join(', ') || 'Nicht ermittelbar'}

Aktive Ziele:
${week.goals.map(g => `- ${g.title}: ${g.progress}% (${g.status})`).join('\n') || 'Keine aktiven Ziele'}

Erstelle eine umfassende Wochenanalyse.

Antworte als strukturierter Text mit:
1. **Wochenübersicht** - Kurze Zusammenfassung
2. **Highlights** - Die 3 wichtigsten Erfolge
3. **Muster & Erkenntnisse** - Beobachtete Produktivitätsmuster
4. **Verbesserungsbereiche** - Wo gibt es Potenzial
5. **Ziele-Fortschritt** - Wie nah sind die Ziele
6. **Empfehlungen für nächste Woche** - Konkrete Tipps`
    }
  },

  motivation: {
    system: BASE_SYSTEM_PROMPT,

    generateMotivation: (context: UserContext, situation?: string) => `
Generiere eine motivierende Botschaft für den Nutzer.

Nutzer-Kontext:
- Name: ${context.name || 'Du'}
- Level: ${context.currentLevel || 1}
- Punkte: ${context.totalPoints || 0}
- Aktive Streaks: ${context.activeStreaks || 0}
- Aktuelle Stimmung: ${context.recentMood || 'Unbekannt'}
${situation ? `\nAktuelle Situation: ${situation}` : ''}

Erstelle eine kurze, persönliche und motivierende Botschaft (max. 2-3 Sätze).
Die Botschaft sollte:
- Positiv und ermutigend sein
- Persönlich wirken (Nutzer namentlich ansprechen wenn möglich)
- Zum Handeln motivieren
- Nicht zu kitschig sein

Antworte NUR mit der Motivationsbotschaft (kein JSON, keine Erklärung).`,

    generateBreakMotivation: (context: UserContext, workDuration: number) => `
Der Nutzer hat ${workDuration} Minuten gearbeitet und braucht eine Pause.

Nutzer: ${context.name || 'Unbekannt'}

Generiere eine kurze, freundliche Erinnerung, eine Pause zu machen.
Schlage eine konkrete Pausenaktivität vor.

Antworte NUR mit der Botschaft (kein JSON).`
  },

  journalAnalysis: {
    system: BASE_SYSTEM_PROMPT,

    analyzeJournal: (journalContent: string, mood?: string, moodScore?: number) => `
Analysiere den folgenden Journaleintrag und extrahiere Erkenntnisse.

Journaleintrag:
"${journalContent}"

Stimmung: ${mood || 'Nicht angegeben'} (${moodScore || '-'}/5)

Extrahiere und analysiere:
1. Hauptthemen des Eintrags
2. Sentiment (positiv, neutral, negativ, gemischt)
3. Wichtige Ereignisse oder Erlebnisse
4. Muster oder sich wiederholende Themen
5. Empfehlungen für den Nutzer

Antworte als JSON-Objekt (ohne Markdown):
{
  "themes": ["Thema 1", "Thema 2"],
  "sentiment": "positive|neutral|negative|mixed",
  "sentimentScore": 0.5,
  "keyEvents": ["Ereignis 1"],
  "recommendations": ["Empfehlung 1"],
  "patterns": [{"type": "mood_pattern", "description": "Beschreibung", "confidence": 0.8}],
  "gratitudeItems": ["Dankbarkeitsitem falls gefunden"],
  "achievements": ["Errungenschaft falls gefunden"],
  "growthAreas": ["Bereich für Wachstum"]
}`
  },

  suggestions: {
    system: BASE_SYSTEM_PROMPT,

    getSuggestions: (context: UserContext, currentData: {
      pendingTasks?: number
      dueToday?: number
      activeHabits?: number
      habitsCompletedToday?: number
      focusMinutesToday?: number
      streaksAtRisk?: number
      currentHour?: number
    }) => `
Generiere personalisierte Vorschläge für den Nutzer basierend auf dem aktuellen Kontext.

Nutzer-Kontext:
- Name: ${context.name || 'Unbekannt'}
- Level: ${context.currentLevel || 1}
- Aktuelle Streaks: ${context.activeStreaks || 0}

Aktuelle Situation:
- Offene Aufgaben: ${currentData.pendingTasks || 0}
- Aufgaben fällig heute: ${currentData.dueToday || 0}
- Aktive Gewohnheiten: ${currentData.activeHabits || 0}
- Gewohnheiten heute erledigt: ${currentData.habitsCompletedToday || 0}
- Fokus-Minuten heute: ${currentData.focusMinutesToday || 0}
- Streaks in Gefahr: ${currentData.streaksAtRisk || 0}
- Aktuelle Uhrzeit: ${currentData.currentHour || new Date().getHours()}:00

Generiere 2-4 relevante, handlungsorientierte Vorschläge.
Die Vorschläge sollten relevant für die aktuelle Situation sein.

Antworte als JSON-Array (ohne Markdown):
[
  {
    "id": "suggestion-1",
    "type": "task_breakdown|priority_adjustment|schedule_optimization|habit_reminder|break_suggestion|focus_recommendation|wellness_tip|reflection_prompt|achievement_celebration|streak_warning|energy_management",
    "title": "Kurzer Titel",
    "description": "Detaillierte Beschreibung",
    "priority": "high|medium|low",
    "actionable": true,
    "action": {"type": "create_task", "data": {}},
    "relevanceScore": 0.9
  }
]`
  },

  chat: {
    system: BASE_SYSTEM_PROMPT + `

Zusätzliche Fähigkeiten als Chat-Assistent:
- Du kannst Fragen zur Produktivität beantworten
- Du kannst bei der Aufgabenplanung helfen
- Du kannst motivieren und unterstützen
- Du kannst Tipps für bessere Gewohnheiten geben
- Du kannst bei der Priorisierung helfen

Wenn der Nutzer etwas erstellt oder geändert haben möchte, schlage entsprechende Aktionen vor.`,

    chatMessage: (message: string, context: UserContext, conversationHistory?: Array<{role: string, content: string}>) => {
      const historyStr = conversationHistory && conversationHistory.length > 0
        ? `\nBisheriger Gesprächsverlauf:\n${conversationHistory.map(m => `${m.role}: ${m.content}`).join('\n')}\n`
        : ''

      return `${historyStr}
Nutzer: ${context.name || 'Unbekannt'}
Level: ${context.currentLevel || 1}
Aktuelle Streaks: ${context.activeStreaks || 0}

Aktuelle Nachricht: "${message}"

Antworte hilfreich und freundlich.
Wenn du Aktionen vorschlagen möchtest (z.B. eine Aufgabe erstellen), gib diese im JSON-Format an.

Antworte als JSON-Objekt (ohne Markdown):
{
  "message": "Deine Antwort",
  "suggestions": [{"id": "s1", "type": "wellness_tip", "title": "Titel", "description": "Beschreibung", "priority": "medium", "actionable": false, "relevanceScore": 0.8}],
  "actions": [{"type": "create_task", "data": {"title": "Vorgeschlagene Aufgabe"}}]
}

Falls keine Vorschläge oder Aktionen relevant sind, lass die Arrays leer.`
    }
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export function buildContextFromUser(user: {
  id: string
  name?: string | null
  timezone?: string
}): UserContext {
  return {
    userId: user.id,
    name: user.name,
    timezone: user.timezone || 'Europe/Berlin',
    preferences: {
      dayStartTime: 6,
      weekStartsOn: 1
    }
  }
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength - 3) + '...'
}
