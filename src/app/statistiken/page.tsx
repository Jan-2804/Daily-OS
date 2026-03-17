'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  BarChart3, 
  TrendingUp,
  Calendar,
  Target,
  CheckCircle2,
  Flame,
  Trophy,
  Clock
} from 'lucide-react'
import { Sidebar } from '@/components/dashboard/sidebar'
import { 
  WeeklyStats, 
  MonthlyStats, 
  ActivityHeatmap, 
  ProductivityChart,
  TaskStats,
  HabitStats
} from '@/modules/stats'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { useTaskStore, useHabitStore, useFocusStore, useGamificationStore } from '@/stores'

export default function StatistikenPage() {
  const { tasks } = useTaskStore()
  const { habits, habitLogs } = useHabitStore()
  const { sessions } = useFocusStore()
  const { points, level, achievements } = useGamificationStore()
  const [activeTab, setActiveTab] = useState('overview')

  // Berechnungen
  const completedTasks = tasks.filter(t => t.completed).length
  const totalTasks = tasks.length
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const activeHabits = habits.filter(h => h.status === 'active').length
  const totalHabits = habits.length
  const habitCompletionRate = totalHabits > 0 ? Math.round((activeHabits / totalHabits) * 100) : 0

  const totalFocusMinutes = sessions
    .filter(s => s.status === 'completed')
    .reduce((acc, s) => acc + (s.actualDuration || 0), 0)

  const unlockedAchievements = achievements.filter(a => a.unlockedAt).length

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
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <div className="p-2 rounded-xl bg-teal-100 dark:bg-teal-900/30">
                <BarChart3 className="w-6 h-6 text-teal-500" />
              </div>
              Statistiken
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Analysiere deine Produktivität und erkenne Muster
            </p>
          </motion.div>

          {/* Main Stats Cards */}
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
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {taskCompletionRate}%
                    </p>
                    <p className="text-xs text-slate-500">Aufgaben erledigt</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-violet-100 dark:bg-violet-900/30">
                    <Target className="w-5 h-5 text-violet-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {habitCompletionRate}%
                    </p>
                    <p className="text-xs text-slate-500">Habits aktiv</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                    <Clock className="w-5 h-5 text-cyan-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {Math.round(totalFocusMinutes / 60)}h
                    </p>
                    <p className="text-xs text-slate-500">Fokuszeit</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                    <Trophy className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {unlockedAchievements}
                    </p>
                    <p className="text-xs text-slate-500">Achievements</p>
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
              <TabsList className="grid w-full max-w-lg grid-cols-4">
                <TabsTrigger value="overview">Übersicht</TabsTrigger>
                <TabsTrigger value="tasks">Aufgaben</TabsTrigger>
                <TabsTrigger value="habits">Habits</TabsTrigger>
                <TabsTrigger value="activity">Aktivität</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Weekly Stats */}
                  <WeeklyStats />

                  {/* Level Progress */}
                  <Card className="border-0 shadow-md">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-amber-500" />
                        Level-Fortschritt
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white text-2xl font-bold">
                          {level}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between mb-2">
                            <span className="text-sm text-slate-500">Level {level}</span>
                            <span className="text-sm text-slate-500">Level {level + 1}</span>
                          </div>
                          <Progress value={65} className="h-3" />
                          <p className="text-xs text-slate-400 mt-2">
                            {points.toLocaleString()} Punkte gesamt
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3 pt-4">
                        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-center">
                          <div className="text-lg font-bold text-emerald-600">{completedTasks}</div>
                          <p className="text-xs text-slate-500">Erledigt</p>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-center">
                          <div className="text-lg font-bold text-violet-600">{activeHabits}</div>
                          <p className="text-xs text-slate-500">Aktive Habits</p>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-center">
                          <div className="text-lg font-bold text-cyan-600">{sessions.length}</div>
                          <p className="text-xs text-slate-500">Sessions</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Activity Heatmap */}
                <ActivityHeatmap />

                {/* Productivity Chart */}
                <ProductivityChart />
              </TabsContent>

              <TabsContent value="tasks">
                <TaskStats />
              </TabsContent>

              <TabsContent value="habits">
                <HabitStats habits={habits} habitLogs={habitLogs} />
              </TabsContent>

              <TabsContent value="activity" className="space-y-6">
                <WeeklyStats />
                <MonthlyStats />
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
