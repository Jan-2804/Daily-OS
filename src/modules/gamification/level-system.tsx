'use client'

import { motion } from 'framer-motion'
import { useGamificationStore } from '@/stores'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import {
  Trophy,
  Star,
  Zap,
  Crown,
  Target,
  Flame,
  Award,
} from 'lucide-react'

const levelTitles: Record<number, string> = {
  1: 'Anfänger',
  5: 'Einsteiger',
  10: 'Fortgeschritten',
  20: 'Profi',
  30: 'Experte',
  40: 'Meister',
  50: 'Großmeister',
  75: 'Legende',
  100: 'Unbezwingbar',
}

const levelColors = [
  'from-slate-400 to-slate-500',
  'from-emerald-400 to-emerald-500',
  'from-cyan-400 to-cyan-500',
  'from-violet-400 to-violet-500',
  'from-amber-400 to-amber-500',
  'from-rose-400 to-rose-500',
]

export function LevelSystem() {
  const { level, experience, pointsToNextLevel, levelProgress, points } = useGamificationStore()
  
  const getLevelTitle = () => {
    const levels = Object.keys(levelTitles).map(Number).sort((a, b) => b - a)
    for (const lvl of levels) {
      if (level >= lvl) return levelTitles[lvl]
    }
    return levelTitles[1]
  }
  
  const getLevelColor = () => {
    const colorIndex = Math.min(Math.floor(level / 20), levelColors.length - 1)
    return levelColors[colorIndex]
  }

  return (
    <Card className="border-0 shadow-xl overflow-hidden">
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-10", getLevelColor())} />
      <CardContent className="p-6 relative">
        <div className="flex items-center gap-4 mb-4">
          <motion.div
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br text-white shadow-lg",
              getLevelColor()
            )}
          >
            <Crown className="w-8 h-8" />
          </motion.div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                Level {level}
              </h3>
              <span className="text-sm px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {getLevelTitle()}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {experience.toLocaleString()} / {pointsToNextLevel.toLocaleString()} XP
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">Fortschritt</span>
            <span className="font-medium text-slate-900 dark:text-white">
              {Math.round(levelProgress)}%
            </span>
          </div>
          <Progress value={levelProgress} className="h-3" />
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              <span className="text-lg font-semibold text-slate-900 dark:text-white">
                {points.toLocaleString()} Punkte
              </span>
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400">
              {pointsToNextLevel - experience} XP bis Level {level + 1}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function PointsDisplay() {
  const { points, level } = useGamificationStore()
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white"
    >
      <Star className="w-4 h-4" />
      <span className="font-semibold">{points.toLocaleString()}</span>
    </motion.div>
  )
}
