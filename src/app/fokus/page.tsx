'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Timer, 
  Brain, 
  Clock,
  Flame,
  Target,
  BarChart3
} from 'lucide-react'
import { Sidebar } from '@/components/dashboard/sidebar'
import { FocusTimer, DeepWorkMode, FocusStats } from '@/modules/focus'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useFocusStore } from '@/stores'

export default function FokusPage() {
  const { sessions, pomodoroCount } = useFocusStore()
  const [activeTab, setActiveTab] = useState('pomodoro')

  // Statistiken berechnen
  const todayMinutes = sessions
    .filter(s => {
      const today = new Date()
      const sessionDate = new Date(s.startTime)
      return sessionDate.toDateString() === today.toDateString() && s.status === 'completed'
    })
    .reduce((acc, s) => acc + (s.actualDuration || 0), 0)

  const totalSessions = sessions.filter(s => s.status === 'completed').length

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      
      <main className="md:ml-[280px] min-h-screen">
        <div className="p-4 md:p-6 lg:p-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-cyan-100 dark:bg-cyan-900/30">
                    <Timer className="w-6 h-6 text-cyan-500" />
                  </div>
                  Fokus
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">
                  Konzentriere dich auf das Wesentliche
                </p>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
          >
            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                    <Clock className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {todayMinutes}
                    </p>
                    <p className="text-xs text-slate-500">Minuten heute</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                    <Target className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {pomodoroCount}
                    </p>
                    <p className="text-xs text-slate-500">Pomodoros</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-violet-100 dark:bg-violet-900/30">
                    <Brain className="w-5 h-5 text-violet-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {totalSessions}
                    </p>
                    <p className="text-xs text-slate-500">Sessions</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                    <Flame className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {calculateStreak(sessions)}
                    </p>
                    <p className="text-xs text-slate-500">Tage Streak</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full max-w-md grid-cols-3">
                <TabsTrigger value="pomodoro" className="gap-2">
                  <Timer className="w-4 h-4" />
                  Pomodoro
                </TabsTrigger>
                <TabsTrigger value="deepwork" className="gap-2">
                  <Brain className="w-4 h-4" />
                  Deep Work
                </TabsTrigger>
                <TabsTrigger value="stats" className="gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Statistiken
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pomodoro">
                <div className="grid gap-6 lg:grid-cols-2">
                  <FocusTimer />
                  
                  <Card className="border-0 shadow-md">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Timer className="w-5 h-5 text-cyan-500" />
                        Pomodoro Technik
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                        <p>
                          <strong className="text-slate-900 dark:text-white">1. Fokuszeit (25 Min.):</strong>{' '}
                          Arbeite konzentriert an einer einzigen Aufgabe ohne Ablenkungen.
                        </p>
                        <p>
                          <strong className="text-slate-900 dark:text-white">2. Kurze Pause (5 Min.):</strong>{' '}
                          Mache einen kurzen Spaziergang, strecke dich oder trinke Wasser.
                        </p>
                        <p>
                          <strong className="text-slate-900 dark:text-white">3. Nach 4 Pomodoros:</strong>{' '}
                          Nimm dir eine längere Pause von 15-30 Minuten.
                        </p>
                      </div>
                      
                      <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                        <p className="text-sm text-emerald-700 dark:text-emerald-400">
                          💡 Tipp: Deaktiviere Benachrichtigungen und schließe unnötige Tabs 
                          während der Fokuszeit.
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-2">
                        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-center">
                          <div className="text-lg font-bold text-emerald-600">25 Min</div>
                          <div className="text-xs text-slate-500">Fokus</div>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-center">
                          <div className="text-lg font-bold text-cyan-600">5 Min</div>
                          <div className="text-xs text-slate-500">Pause</div>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-center">
                          <div className="text-lg font-bold text-violet-600">15 Min</div>
                          <div className="text-xs text-slate-500">Lange Pause</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="deepwork">
                <div className="grid gap-6 lg:grid-cols-2">
                  <DeepWorkMode />
                  
                  <Card className="border-0 shadow-md">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Brain className="w-5 h-5 text-violet-500" />
                        Deep Work Prinzipien
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                          <div className="p-1 rounded bg-violet-100 dark:bg-violet-900/30">
                            <Target className="w-4 h-4 text-violet-500" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">Ohne Ablenkung</p>
                            <p className="text-sm text-slate-500">
                              Eliminiere alle Störungen während der Session
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                          <div className="p-1 rounded bg-emerald-100 dark:bg-emerald-900/30">
                            <Clock className="w-4 h-4 text-emerald-500" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">Längere Sessions</p>
                            <p className="text-sm text-slate-500">
                              45-120 Minuten ununterbrochene Konzentration
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                          <div className="p-1 rounded bg-amber-100 dark:bg-amber-900/30">
                            <Flame className="w-4 h-4 text-amber-500" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">Hochwertige Ergebnisse</p>
                            <p className="text-sm text-slate-500">
                              Deep Work führt zu besserer Qualität und schnelleren Ergebnissen
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 rounded-lg bg-violet-50 dark:bg-violet-900/20">
                        <p className="text-sm text-violet-700 dark:text-violet-400">
                          📖 "Deep Work ist die Fähigkeit, sich ohne Ablenkung auf eine 
                          anspruchsvolle Aufgabe zu konzentrieren." - Cal Newport
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="stats">
                <FocusStats />
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </main>
    </div>
  )
}

// Helper function to calculate streak
function calculateStreak(sessions: { startTime: Date | string; status: string }[]): number {
  const completedDates = new Set(
    sessions
      .filter(s => s.status === 'completed')
      .map(s => new Date(s.startTime).toDateString())
  )
  
  let streak = 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today)
    checkDate.setDate(checkDate.getDate() - i)
    
    if (completedDates.has(checkDate.toDateString())) {
      streak++
    } else if (i > 0) {
      break
    }
  }
  
  return streak
}
