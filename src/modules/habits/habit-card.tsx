'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flame, 
  Star, 
  Trophy, 
  Target, 
  Check, 
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Edit,
  Trash2,
  Pause,
  Play,
  Calendar
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Habit } from '@/types';
import { HabitLevel } from './habit-level';

// Icon mapping for habits
const iconMap: Record<string, React.ReactNode> = {
  flame: <Flame className="w-5 h-5" />,
  star: <Star className="w-5 h-5" />,
  trophy: <Trophy className="w-5 h-5" />,
  target: <Target className="w-5 h-5" />,
  default: <Flame className="w-5 h-5" />,
};

interface HabitCardProps {
  habit: Habit & {
    currentStreak?: number;
    longestStreak?: number;
    totalCompletions?: number;
    currentLevel?: number;
    experience?: number;
  };
  isCompleted?: boolean;
  onToggle?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onPause?: () => void;
  compact?: boolean;
  showDetails?: boolean;
}

export function HabitCard({
  habit,
  isCompleted = false,
  onToggle,
  onEdit,
  onDelete,
  onPause,
  compact = false,
  showDetails = false,
}: HabitCardProps) {
  const [expanded, setExpanded] = useState(showDetails);
  const [isChecking, setIsChecking] = useState(false);

  const currentStreak = habit.currentStreak ?? habit.streak ?? 0;
  const longestStreak = habit.longestStreak ?? habit.bestStreak ?? 0;
  const totalCompletions = habit.totalCompletions ?? 0;
  const currentLevel = habit.currentLevel ?? 1;
  const experience = habit.experience ?? 0;

  // Calculate XP progress for current level
  const xpForCurrentLevel = currentLevel * 100;
  const xpProgress = (experience % xpForCurrentLevel) / xpForCurrentLevel * 100;

  const handleToggle = async () => {
    if (onToggle) {
      setIsChecking(true);
      await onToggle();
      setTimeout(() => setIsChecking(false), 300);
    }
  };

  const getIcon = () => {
    return iconMap[habit.icon || 'default'] || iconMap.default;
  };

  // Calculate completion rate for the week
  const getCompletionRate = () => {
    if (totalCompletions === 0) return 0;
    return Math.min(100, Math.round((totalCompletions / 7) * 20));
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.2 }}
    >
      <Card 
        className={cn(
          "relative overflow-hidden transition-all duration-300",
          isCompleted && "ring-2 ring-green-500/50",
          compact && "p-0"
        )}
        style={{
          borderLeftColor: habit.color,
          borderLeftWidth: '4px',
        }}
      >
        {/* Background gradient when completed */}
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-transparent"
          />
        )}

        <CardContent className={cn("p-4", compact && "p-3")}>
          <div className="flex items-start gap-3">
            {/* Icon */}
            <div 
              className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${habit.color}20`, color: habit.color }}
            >
              {getIcon()}
            </div>

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className={cn(
                  "font-semibold text-gray-900 dark:text-white truncate",
                  compact ? "text-sm" : "text-base",
                  isCompleted && "line-through text-gray-500"
                )}>
                  {habit.name}
                </h3>
                {habit.isPinned && (
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                )}
              </div>

              {!compact && (
                <div className="flex items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {/* Streak */}
                  <div className="flex items-center gap-1">
                    <Flame className={cn(
                      "w-4 h-4",
                      currentStreak >= 7 ? "text-orange-500" : "text-gray-400"
                    )} />
                    <span className="font-medium">{currentStreak}</span>
                    {currentStreak >= 7 && (
                      <Badge variant="secondary" className="ml-1 text-xs bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
                        On Fire!
                      </Badge>
                    )}
                  </div>

                  {/* Level */}
                  <div className="flex items-center gap-1">
                    <Trophy className="w-4 h-4 text-amber-500" />
                    <span>Lv.{currentLevel}</span>
                  </div>

                  {/* Frequency Badge */}
                  <Badge variant="outline" className="text-xs">
                    {habit.frequency === 'daily' ? 'Täglich' : 
                     habit.frequency === 'weekly' ? 'Wöchentlich' : 'Custom'}
                  </Badge>
                </div>
              )}

              {/* Progress Bar */}
              {!compact && (
                <div className="mt-2">
                  <Progress 
                    value={xpProgress} 
                    className="h-1.5"
                    style={{
                      // @ts-expect-error CSS custom property
                      '--progress-background': habit.color
                    }}
                  />
                </div>
              )}
            </div>

            {/* Check Button */}
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleToggle}
                disabled={isChecking}
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center transition-all",
                  isCompleted
                    ? "bg-green-500 text-white"
                    : "border-2 border-gray-300 dark:border-gray-600 hover:border-green-500"
                )}
              >
                {isChecking ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
                  >
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
                  </motion.div>
                ) : (
                  <Check className={cn(
                    "w-5 h-5",
                    isCompleted ? "opacity-100" : "opacity-0"
                  )} />
                )}
              </motion.button>

              {/* Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={onEdit}>
                    <Edit className="w-4 h-4 mr-2" />
                    Bearbeiten
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onPause}>
                    {habit.status === 'paused' ? (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Fortsetzen
                      </>
                    ) : (
                      <>
                        <Pause className="w-4 h-4 mr-2" />
                        Pausieren
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={onDelete}
                    className="text-red-600 dark:text-red-400"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Löschen
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Expandable Details */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                  {/* Description */}
                  {habit.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      {habit.description}
                    </p>
                  )}

                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {totalCompletions}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Abgeschlossen
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-500">
                        {longestStreak}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Bester Streak
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-500">
                        {getCompletionRate()}%
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Erfolgsrate
                      </div>
                    </div>
                  </div>

                  {/* Level System */}
                  <HabitLevel 
                    level={currentLevel}
                    experience={experience}
                    color={habit.color}
                  />

                  {/* Schedule Info */}
                  {habit.frequency === 'custom' && habit.daysOfWeek && (
                    <div className="flex items-center gap-2 mt-3">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div className="flex gap-1">
                        {['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'].map((day, index) => (
                          <span
                            key={day}
                            className={cn(
                              "w-6 h-6 rounded text-xs flex items-center justify-center",
                              habit.daysOfWeek?.includes(index)
                                ? "bg-primary text-primary-foreground"
                                : "bg-gray-100 dark:bg-gray-800 text-gray-400"
                            )}
                          >
                            {day[0]}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Expand Button */}
          {!compact && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="w-full mt-3 pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-center gap-1 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              {expanded ? (
                <>
                  Weniger anzeigen <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  Mehr anzeigen <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
