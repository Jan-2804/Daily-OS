'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, 
  Lock, 
  CheckCircle2, 
  Star,
  Sparkles,
  Target,
  Flame,
  Clock,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGamificationStore } from '@/stores/gamification-store';
import type { AchievementRarity, AchievementCategory } from '@/types';

// Predefined achievements
const allAchievements = [
  // Task achievements
  { id: 'first_task', name: 'Erste Schritte', description: 'Schließe deine erste Aufgabe ab', icon: '✅', category: 'tasks', rarity: 'common', points: 10, requirement: 1 },
  { id: 'task_master_10', name: 'Aufgaben-Meister', description: 'Schließe 10 Aufgaben ab', icon: '📋', category: 'tasks', rarity: 'common', points: 50, requirement: 10 },
  { id: 'task_master_50', name: 'Produktivitäts-Profi', description: 'Schließe 50 Aufgaben ab', icon: '🎯', category: 'tasks', rarity: 'rare', points: 200, requirement: 50 },
  { id: 'task_master_100', name: 'Aufgaben-Legende', description: 'Schließe 100 Aufgaben ab', icon: '🏆', category: 'tasks', rarity: 'epic', points: 500, requirement: 100 },
  
  // Habit achievements
  { id: 'habit_starter', name: 'Gewohnheits-Bildner', description: 'Schließe ein Habit 7 Tage in Folge ab', icon: '🌱', category: 'habits', rarity: 'common', points: 30, requirement: 7 },
  { id: 'week_streak', name: 'Wochen-Streak', description: '7 Tage aktiv in Folge', icon: '🔥', category: 'streaks', rarity: 'common', points: 50, requirement: 7 },
  { id: 'month_streak', name: 'Monats-Streak', description: '30 Tage aktiv in Folge', icon: '💪', category: 'streaks', rarity: 'rare', points: 200, requirement: 30 },
  { id: 'habit_master', name: 'Habit-Meister', description: 'Schließe 100 Habits ab', icon: '⭐', category: 'habits', rarity: 'epic', points: 300, requirement: 100 },
  
  // Focus achievements
  { id: 'focus_hour', name: 'Fokus-Stunde', description: '60 Minuten Fokuszeit gesammelt', icon: '⏱️', category: 'focus', rarity: 'common', points: 30, requirement: 60 },
  { id: 'focus_master', name: 'Fokus-Meister', description: '600 Minuten Fokuszeit gesammelt', icon: '🧘', category: 'focus', rarity: 'rare', points: 150, requirement: 600 },
  { id: 'deep_work', name: 'Deep Work', description: '10 Stunden Fokuszeit an einem Tag', icon: '🎯', category: 'focus', rarity: 'epic', points: 500, requirement: 600 },
  
  // Level achievements
  { id: 'level_5', name: 'Aufsteiger', description: 'Erreiche Level 5', icon: '⬆️', category: 'special', rarity: 'common', points: 50, requirement: 5 },
  { id: 'level_10', name: 'Veteran', description: 'Erreiche Level 10', icon: '🎖️', category: 'special', rarity: 'rare', points: 150, requirement: 10 },
  { id: 'level_25', name: 'Elite', description: 'Erreiche Level 25', icon: '👑', category: 'special', rarity: 'epic', points: 400, requirement: 25 },
  { id: 'level_50', name: 'Legende', description: 'Erreiche Level 50', icon: '💎', category: 'special', rarity: 'legendary', points: 1000, requirement: 50 },
  
  // Special achievements
  { id: 'early_bird', name: 'Frühaufsteher', description: 'Vervollständige eine Aufgabe vor 7 Uhr', icon: '🌅', category: 'special', rarity: 'rare', points: 100, requirement: 1 },
  { id: 'night_owl', name: 'Nachteule', description: 'Vervollständige eine Aufgabe nach Mitternacht', icon: '🦉', category: 'special', rarity: 'rare', points: 100, requirement: 1 },
  { id: 'perfectionist', name: 'Perfektionist', description: 'Erreiche 100% Tages-Score', icon: '💯', category: 'special', rarity: 'epic', points: 200, requirement: 100 },
];

// Rarity styles
const rarityStyles: Record<AchievementRarity, { border: string; bg: string; text: string; glow: string }> = {
  common: {
    border: 'border-gray-300',
    bg: 'bg-gray-50 dark:bg-gray-800',
    text: 'text-gray-600 dark:text-gray-300',
    glow: '',
  },
  rare: {
    border: 'border-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    text: 'text-emerald-600 dark:text-emerald-400',
    glow: 'shadow-emerald-500/20',
  },
  epic: {
    border: 'border-purple-400',
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    text: 'text-purple-600 dark:text-purple-400',
    glow: 'shadow-purple-500/30',
  },
  legendary: {
    border: 'border-amber-400',
    bg: 'bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20',
    text: 'text-amber-600 dark:text-amber-400',
    glow: 'shadow-amber-500/40 shadow-lg',
  },
};

// Category icons
const categoryIcons: Record<AchievementCategory, React.ReactNode> = {
  tasks: <Target className="w-4 h-4" />,
  habits: <Star className="w-4 h-4" />,
  focus: <Clock className="w-4 h-4" />,
  streaks: <Flame className="w-4 h-4" />,
  special: <Sparkles className="w-4 h-4" />,
};

interface AchievementsProps {
  showFilters?: boolean;
  compact?: boolean;
}

export function Achievements({ showFilters = true, compact = false }: AchievementsProps) {
  const { unlockedBadges, tasksCompleted, habitsCompleted, focusMinutes, currentStreak, level } = useGamificationStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRarity, setSelectedRarity] = useState<string>('all');

  const unlockedIds = new Set(unlockedBadges.map(b => b.badgeId));

  // Calculate progress for each achievement
  const getProgress = (achievement: typeof allAchievements[0]) => {
    switch (achievement.category) {
      case 'tasks':
        return Math.min(100, (tasksCompleted / achievement.requirement) * 100);
      case 'habits':
        return Math.min(100, (habitsCompleted / achievement.requirement) * 100);
      case 'focus':
        return Math.min(100, (focusMinutes / achievement.requirement) * 100);
      case 'streaks':
        return Math.min(100, (currentStreak / achievement.requirement) * 100);
      case 'special':
        if (achievement.id.startsWith('level_')) {
          return Math.min(100, (level / achievement.requirement) * 100);
        }
        return unlockedIds.has(achievement.id) ? 100 : 0;
      default:
        return 0;
    }
  };

  // Filter achievements
  const filteredAchievements = allAchievements.filter(a => {
    if (selectedCategory !== 'all' && a.category !== selectedCategory) return false;
    if (selectedRarity !== 'all' && a.rarity !== selectedRarity) return false;
    return true;
  });

  // Stats
  const totalUnlocked = unlockedBadges.length;
  const totalAchievements = allAchievements.length;
  const totalPoints = unlockedBadges.reduce((sum, b) => {
    const achievement = allAchievements.find(a => a.id === b.badgeId);
    return sum + (achievement?.points || 0);
  }, 0);

  return (
    <Card className={compact ? 'p-0' : ''}>
      <CardHeader className={compact ? 'p-3' : ''}>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span>Achievements</span>
          </div>
          <Badge variant="secondary">
            {totalUnlocked}/{totalAchievements}
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className={compact ? 'p-3 pt-0' : ''}>
        {/* Progress Overview */}
        <div className="flex items-center gap-4 mb-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
          <div className="flex-1">
            <div className="text-sm text-gray-500">Fortschritt</div>
            <div className="flex items-center gap-2">
              <Progress value={(totalUnlocked / totalAchievements) * 100} className="h-2 flex-1" />
              <span className="text-sm font-medium">{Math.round((totalUnlocked / totalAchievements) * 100)}%</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Punkte</div>
            <div className="font-bold text-primary">{totalPoints}</div>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="flex gap-2 mb-4">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-[140px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Kategorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle</SelectItem>
                <SelectItem value="tasks">Aufgaben</SelectItem>
                <SelectItem value="habits">Habits</SelectItem>
                <SelectItem value="focus">Fokus</SelectItem>
                <SelectItem value="streaks">Streaks</SelectItem>
                <SelectItem value="special">Spezial</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedRarity} onValueChange={setSelectedRarity}>
              <SelectTrigger className="w-[140px]">
                <Star className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Seltenheit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle</SelectItem>
                <SelectItem value="common">Gewöhnlich</SelectItem>
                <SelectItem value="rare">Selten</SelectItem>
                <SelectItem value="epic">Episch</SelectItem>
                <SelectItem value="legendary">Legendär</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Achievements Grid */}
        <ScrollArea className={compact ? 'h-64' : 'h-96'}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-4">
            <AnimatePresence mode="popLayout">
              {filteredAchievements.map((achievement) => {
                const isUnlocked = unlockedIds.has(achievement.id);
                const progress = getProgress(achievement);
                const styles = rarityStyles[achievement.rarity];

                return (
                  <motion.div
                    key={achievement.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ scale: 1.02 }}
                    className={cn(
                      "relative p-3 rounded-lg border-2 transition-all",
                      styles.border,
                      styles.bg,
                      isUnlocked && "shadow-md",
                      isUnlocked && styles.glow
                    )}
                  >
                    {/* Unlocked Badge */}
                    {isUnlocked && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center"
                      >
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      </motion.div>
                    )}

                    <div className="flex items-start gap-3">
                      {/* Icon */}
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center text-xl",
                        isUnlocked ? "bg-white/50 dark:bg-gray-800/50" : "bg-gray-200 dark:bg-gray-700 opacity-50"
                      )}>
                        {isUnlocked ? achievement.icon : <Lock className="w-5 h-5 text-gray-400" />}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className={cn(
                            "font-semibold truncate",
                            isUnlocked ? styles.text : "text-gray-400"
                          )}>
                            {achievement.name}
                          </h4>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                          {achievement.description}
                        </p>
                        
                        {/* Progress */}
                        {!isUnlocked && (
                          <div className="mt-2">
                            <Progress value={progress} className="h-1.5" />
                            <div className="text-xs text-gray-400 mt-1">
                              {Math.round(progress)}%
                            </div>
                          </div>
                        )}

                        {/* Footer */}
                        <div className="flex items-center justify-between mt-2">
                          <Badge variant="outline" className="text-xs">
                            {categoryIcons[achievement.category]}
                            <span className="ml-1 capitalize">{achievement.category}</span>
                          </Badge>
                          <div className="flex items-center gap-1 text-xs">
                            <Star className="w-3 h-3 text-amber-500" />
                            <span>{achievement.points}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
