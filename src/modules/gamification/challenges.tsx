'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, 
  Trophy, 
  Clock, 
  Star,
  CheckCircle2,
  Flame,
  Zap,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGamificationStore } from '@/stores/gamification-store';
import type { Challenge } from '@/types';

// Weekly challenge templates
const weeklyChallengeTemplates = [
  { 
    id: 'wc-1', 
    name: 'Aufgaben-Marathon', 
    description: 'Schließe 25 Aufgaben diese Woche ab', 
    type: 'weekly',
    target: 25, 
    points: 200, 
    icon: '📋',
    category: 'tasks'
  },
  { 
    id: 'wc-2', 
    name: 'Habit-Champion', 
    description: 'Schließe alle Habits an 5 Tagen ab', 
    type: 'weekly',
    target: 5, 
    points: 250, 
    icon: '🎯',
    category: 'habits'
  },
  { 
    id: 'wc-3', 
    name: 'Fokus-Woche', 
    description: 'Sammle 10 Stunden Fokuszeit', 
    type: 'weekly',
    target: 600, 
    points: 300, 
    icon: '🧘',
    category: 'focus'
  },
  { 
    id: 'wc-4', 
    name: 'Perfekte Woche', 
    description: 'Erreiche 7 Tage in Folge einen Score von 80%+', 
    type: 'weekly',
    target: 7, 
    points: 500, 
    icon: '⭐',
    category: 'special'
  },
];

interface ChallengeCardProps {
  challenge: Challenge & { icon?: string; category?: string };
  progress: number;
  onComplete?: () => void;
}

function ChallengeCard({ challenge, progress, onComplete }: ChallengeCardProps) {
  const progressPercent = Math.min(100, (progress / challenge.points) * 100);
  const isCompleted = progress >= 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={cn(
        "p-4 rounded-lg border-2 transition-all",
        isCompleted 
          ? "border-green-500 bg-green-50 dark:bg-green-900/20" 
          : "border-gray-200 dark:border-gray-700"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          "w-12 h-12 rounded-lg flex items-center justify-center text-2xl",
          isCompleted ? "bg-green-100 dark:bg-green-800/50" : "bg-gray-100 dark:bg-gray-800"
        )}>
          {isCompleted ? '✅' : (challenge.icon || '🎯')}
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold">{challenge.name}</h4>
            {isCompleted && (
              <Badge className="bg-green-500 text-white">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Abgeschlossen
              </Badge>
            )}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {challenge.description}
          </p>

          <div className="mt-3">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-500">Fortschritt</span>
              <span className="font-medium">{Math.round(progressPercent)}%</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1">
                <Star className="w-3 h-3" />
                {challenge.points} XP
              </Badge>
              {challenge.type === 'weekly' && (
                <Badge variant="secondary" className="gap-1">
                  <Clock className="w-3 h-3" />
                  Wöchentlich
                </Badge>
              )}
            </div>
            {!isCompleted && onComplete && (
              <Button size="sm" variant="ghost" onClick={onComplete}>
                Details <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface ChallengesProps {
  compact?: boolean;
}

export function Challenges({ compact = false }: ChallengesProps) {
  const { 
    activeChallenges, 
    dailyChallenge,
    tasksCompleted,
    habitsCompleted,
    focusMinutes
  } = useGamificationStore();

  const [activeTab, setActiveTab] = useState('daily');

  // Calculate progress for challenges
  const getChallengeProgress = (challenge: typeof weeklyChallengeTemplates[0]) => {
    switch (challenge.category) {
      case 'tasks':
        return Math.min(100, (tasksCompleted / challenge.target) * 100);
      case 'habits':
        return Math.min(100, (habitsCompleted / 7 / challenge.target) * 100);
      case 'focus':
        return Math.min(100, (focusMinutes / challenge.target) * 100);
      default:
        return 0;
    }
  };

  return (
    <Card className={compact ? 'p-0' : ''}>
      <CardHeader className={compact ? 'p-3' : ''}>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            <span>Challenges</span>
          </div>
          <Badge variant="secondary" className="gap-1">
            <Flame className="w-3 h-3" />
            {activeChallenges.filter(c => c.progress >= 100).length} aktiv
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className={compact ? 'p-3 pt-0' : ''}>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full mb-4">
            <TabsTrigger value="daily" className="flex-1">
              <Zap className="w-4 h-4 mr-2" />
              Täglich
            </TabsTrigger>
            <TabsTrigger value="weekly" className="flex-1">
              <Calendar className="w-4 h-4 mr-2" />
              Wöchentlich
            </TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="mt-0">
            <ScrollArea className={compact ? 'h-64' : 'h-80'}>
              {dailyChallenge ? (
                <ChallengeCard 
                  challenge={{
                    ...dailyChallenge,
                    id: dailyChallenge.id,
                    name: dailyChallenge.title,
                    description: dailyChallenge.description,
                    type: 'daily',
                    requirements: {},
                    activeFrom: null,
                    activeUntil: null,
                  }}
                  progress={(dailyChallenge.progress / dailyChallenge.target) * 100}
                />
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Keine tägliche Challenge verfügbar</p>
                  <p className="text-sm">Komm später wieder!</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="weekly" className="mt-0">
            <ScrollArea className={compact ? 'h-64' : 'h-80'}>
              <div className="space-y-3 pr-4">
                {weeklyChallengeTemplates.map((challenge) => (
                  <ChallengeCard 
                    key={challenge.id}
                    challenge={{
                      ...challenge,
                      id: challenge.id,
                      requirements: {},
                      activeFrom: null,
                      activeUntil: null,
                    }}
                    progress={getChallengeProgress(challenge)}
                  />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>

        {/* Challenge Stats */}
        <div className="mt-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">
                {activeChallenges.filter(c => c.progress >= 100).length}
              </div>
              <div className="text-xs text-gray-500">Abgeschlossen</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-amber-500">
                {activeChallenges.filter(c => c.progress < 100).length}
              </div>
              <div className="text-xs text-gray-500">Aktiv</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-500">
                {activeChallenges.reduce((sum, c) => sum + (c.progress >= 100 ? c.reward : 0), 0)}
              </div>
              <div className="text-xs text-gray-500">XP Verdient</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
