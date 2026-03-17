'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Target, 
  Plus, 
  Flame,
  Trophy,
  TrendingUp
} from 'lucide-react'
import { Sidebar } from '@/components/dashboard/sidebar'
import { 
  HabitList, 
  HabitForm, 
  HabitCalendar, 
  HabitStats,
  HabitLevel 
} from '@/modules/habits'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useHabitStore } from '@/stores'
import type { Habit } from '@/types'

export default function HabitsPage() {
  const { habits, habitLogs, isHabitCompletedOnDate, selectedDate } = useHabitStore()
  const [showHabitForm, setShowHabitForm] = useState(false)
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)

  // Statistiken berechnen
  const totalStreak = habits.reduce((sum, h) => sum + (h.streak || 0), 0)
  const bestStreak = Math.max(...habits.map(h => h.bestStreak || 0), 0)
  const totalCompletions = habits.reduce((sum, h) => sum + (h.totalCompletions || 0), 0)
  
  const completedToday = habits.filter(h => 
    isHabitCompletedOnDate(h.id, selectedDate)
  ).length

  const handleEditHabit = (habit: Habit) => {
    setEditingHabit(habit)
    setShowHabitForm(true)
  }

  const handleCloseForm = () => {
    setShowHabitForm(false)
    setEditingHabit(null)
  }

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
                  <div className="p-2 rounded-xl bg-violet-100 dark:bg-violet-900/30">
                    <Target className="w-6 h-6 text-violet-500" />
                  </div>
                  Habits
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">
                  Baue gute Gewohnheiten auf und erreiche deine Ziele
                </p>
              </div>

              <Button 
                onClick={() => setShowHabitForm(true)} 
                className="gap-2 bg-violet-500 hover:bg-violet-600 text-white"
              >
                <Plus className="w-4 h-4" />
                Neues Habit
              </Button>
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
                  <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                    <Flame className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {totalStreak}
                    </p>
                    <p className="text-xs text-slate-500">Aktive Streaks</p>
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
                      {bestStreak}
                    </p>
                    <p className="text-xs text-slate-500">Bester Streak</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                    <TrendingUp className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {totalCompletions}
                    </p>
                    <p className="text-xs text-slate-500">Gesamt erledigt</p>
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
                      {completedToday}/{habits.length}
                    </p>
                    <p className="text-xs text-slate-500">Heute erledigt</p>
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
            <HabitList 
              onAddHabit={() => setShowHabitForm(true)}
              onEditHabit={handleEditHabit}
              showTabs={true}
            />
          </motion.div>

          {/* Habit Level System Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6"
          >
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  Habit-Level System
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {[
                    { level: 1, name: 'Anfänger', xp: 0 },
                    { level: 5, name: 'Fortgeschritten', xp: 500 },
                    { level: 10, name: 'Erfahren', xp: 1500 },
                    { level: 25, name: 'Meister', xp: 5000 },
                    { level: 50, name: 'Unbezwingbar', xp: 15000 },
                  ].map((l) => (
                    <div 
                      key={l.level}
                      className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-center"
                    >
                      <div className="text-lg font-bold text-violet-600 dark:text-violet-400">
                        Level {l.level}
                      </div>
                      <div className="text-xs text-slate-500">{l.name}</div>
                      <div className="text-xs text-slate-400">{l.xp} XP</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>

      {/* Habit Form Dialog */}
      <HabitForm 
        isOpen={showHabitForm} 
        onClose={handleCloseForm}
        editingHabit={editingHabit}
      />
    </div>
  )
}
