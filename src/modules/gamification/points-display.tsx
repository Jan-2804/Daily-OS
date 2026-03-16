'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Star, 
  TrendingUp, 
  TrendingDown, 
  Clock,
  CheckCircle2,
  Target,
  Flame,
  BookOpen,
  Trophy,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGamificationStore } from '@/stores/gamification-store';

// Point categories with icons
const pointCategories = [
  { id: 'task', name: 'Aufgaben', icon: CheckCircle2, points: 10, color: 'text-green-500' },
  { id: 'habit', name: 'Habits', icon: Target, points: 15, color: 'text-emerald-500' },
  { id: 'focus', name: 'Fokus', icon: Clock, points: 5, color: 'text-purple-500' },
  { id: 'journal', name: 'Journal', icon: BookOpen, points: 20, color: 'text-amber-500' },
  { id: 'streak', name: 'Streak Bonus', icon: Flame, points: 2, color: 'text-orange-500' },
  { id: 'challenge', name: 'Challenge', icon: Trophy, points: 50, color: 'text-yellow-500' },
  { id: 'badge', name: 'Badge', icon: Sparkles, points: 100, color: 'text-pink-500' },
];

// Sample point history
interface PointHistoryEntry {
  id: string;
  category: string;
  description: string;
  points: number;
  timestamp: Date;
}

const generateSampleHistory = (): PointHistoryEntry[] => {
  const entries: PointHistoryEntry[] = [];
  const now = new Date();
  
  for (let i = 0; i < 10; i++) {
    const category = pointCategories[Math.floor(Math.random() * pointCategories.length)];
    entries.push({
      id: `ph-${i}`,
      category: category.id,
      description: `${category.name} abgeschlossen`,
      points: category.points * (Math.floor(Math.random() * 3) + 1),
      timestamp: new Date(now.getTime() - i * 3600000 * Math.random() * 5),
    });
  }
  
  return entries.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

interface PointsDisplayProps {
  compact?: boolean;
  showHistory?: boolean;
}

export function PointsDisplay({ compact = false, showHistory = true }: PointsDisplayProps) {
  const { 
    points, 
    dailyPoints, 
    weeklyPoints, 
    monthlyPoints,
    tasksCompleted,
    habitsCompleted,
    focusMinutes
  } = useGamificationStore();
  
  const [expanded, setExpanded] = useState(!compact);
  const [history] = useState<PointHistoryEntry[]>(generateSampleHistory());

  // Calculate averages
  const dailyAverage = Math.round(weeklyPoints / 7);
  const weeklyAverage = Math.round(monthlyPoints / 4);

  // Get category icon
  const getCategoryIcon = (categoryId: string) => {
    const category = pointCategories.find(c => c.id === categoryId);
    return category?.icon || Star;
  };

  // Get category color
  const getCategoryColor = (categoryId: string) => {
    const category = pointCategories.find(c => c.id === categoryId);
    return category?.color || 'text-gray-500';
  };

  // Format time ago
  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Gerade eben';
    if (diffMins < 60) return `vor ${diffMins} Min.`;
    if (diffHours < 24) return `vor ${diffHours} Std.`;
    return `vor ${diffDays} Tag${diffDays > 1 ? 'en' : ''}`;
  };

  return (
    <Card className={compact ? 'p-0' : ''}>
      <CardHeader className={compact ? 'p-3' : ''}>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500" />
            <span>Punkte</span>
          </div>
          <motion.div
            key={points}
            initial={{ scale: 1.2, color: '#f59e0b' }}
            animate={{ scale: 1, color: 'inherit' }}
            className="text-2xl font-bold text-primary"
          >
            {points.toLocaleString()}
          </motion.div>
        </CardTitle>
      </CardHeader>

      <CardContent className={compact ? 'p-3 pt-0' : ''}>
        {/* Period Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
            <div className="text-lg font-bold text-primary">{dailyPoints}</div>
            <div className="text-xs text-gray-500">Heute</div>
          </div>
          <div className="text-center p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
            <div className="text-lg font-bold text-emerald-500">{weeklyPoints}</div>
            <div className="text-xs text-gray-500">Diese Woche</div>
          </div>
          <div className="text-center p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
            <div className="text-lg font-bold text-purple-500">{monthlyPoints}</div>
            <div className="text-xs text-gray-500">Dieser Monat</div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="flex items-center gap-2 p-2 rounded-lg bg-green-50 dark:bg-green-900/20">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <div>
              <div className="font-semibold">{tasksCompleted}</div>
              <div className="text-xs text-gray-500">Aufgaben</div>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
            <Target className="w-4 h-4 text-emerald-500" />
            <div>
              <div className="font-semibold">{habitsCompleted}</div>
              <div className="text-xs text-gray-500">Habits</div>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-lg bg-purple-50 dark:bg-purple-900/20">
            <Clock className="w-4 h-4 text-purple-500" />
            <div>
              <div className="font-semibold">{focusMinutes}</div>
              <div className="text-xs text-gray-500">Min. Fokus</div>
            </div>
          </div>
        </div>

        {/* Point Categories */}
        {!compact && (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="w-full mb-2"
            >
              {expanded ? (
                <>
                  Weniger anzeigen <ChevronUp className="w-4 h-4 ml-1" />
                </>
              ) : (
                <>
                  Mehr anzeigen <ChevronDown className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>

            <AnimatePresence>
              {expanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  {/* Points per Action */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-500 mb-2">Punkte pro Aktion</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {pointCategories.map((category) => {
                        const Icon = category.icon;
                        return (
                          <div 
                            key={category.id}
                            className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50"
                          >
                            <div className="flex items-center gap-2">
                              <Icon className={cn("w-4 h-4", category.color)} />
                              <span className="text-sm">{category.name}</span>
                            </div>
                            <Badge variant="secondary" className="text-xs">
                              +{category.points}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Averages */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-500 mb-2">Durchschnitte</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Täglicher Durchschnitt</span>
                        <span className="font-medium">{dailyAverage} XP/Tag</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Wöchentlicher Durchschnitt</span>
                        <span className="font-medium">{weeklyAverage} XP/Woche</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}

        {/* Point History */}
        {showHistory && !compact && (
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-2">Letzte Aktivitäten</h4>
            <ScrollArea className="h-48">
              <div className="space-y-2 pr-4">
                <AnimatePresence>
                  {history.map((entry, index) => {
                    const Icon = getCategoryIcon(entry.category);
                    return (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center",
                            "bg-gray-100 dark:bg-gray-800"
                          )}>
                            <Icon className={cn("w-4 h-4", getCategoryColor(entry.category))} />
                          </div>
                          <div>
                            <div className="text-sm font-medium">{entry.description}</div>
                            <div className="text-xs text-gray-400">{formatTimeAgo(entry.timestamp)}</div>
                          </div>
                        </div>
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="font-semibold text-green-500"
                        >
                          +{entry.points}
                        </motion.div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </ScrollArea>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
