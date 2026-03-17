'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, 
  RefreshCw, 
  CheckCircle2,
  Clock,
  Star,
  Zap,
  Trophy,
  Sparkles,
  Gift
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useGamificationStore } from '@/stores/gamification-store';

// Challenge type icons
const challengeIcons: Record<string, { icon: React.ReactNode }> = {
  task: { icon: <CheckCircle2 className="w-5 h-5" /> },
  habit: { icon: <Target className="w-5 h-5" /> },
  focus: { icon: <Clock className="w-5 h-5" /> },
  journal: { icon: <Star className="w-5 h-5" /> },
  special: { icon: <Sparkles className="w-5 h-5" /> },
};

// Time until midnight
const getTimeUntilReset = () => {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  const diff = midnight.getTime() - now.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
};

interface DailyChallengeProps {
  compact?: boolean;
}

export function DailyChallenge({ compact = false }: DailyChallengeProps) {
  const { 
    dailyChallenge, 
    generateDailyChallenge,
  } = useGamificationStore();

  const [timeLeft, setTimeLeft] = useState(getTimeUntilReset());
  const [showCompletion, setShowCompletion] = useState(false);

  // Update time left every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeUntilReset());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Generate challenge if none exists
  useEffect(() => {
    if (!dailyChallenge) {
      generateDailyChallenge();
    }
  }, [dailyChallenge, generateDailyChallenge]);

  const handleGenerateNew = () => {
    generateDailyChallenge();
    setShowCompletion(false);
  };

  if (!dailyChallenge) {
    return (
      <Card className={cn("animate-pulse", compact && 'p-0')}>
        <CardContent className={cn("py-8", compact && 'p-3')}>
          <div className="text-center text-gray-500">
            Lade Challenge...
          </div>
        </CardContent>
      </Card>
    );
  }

  const progress = (dailyChallenge.progress / dailyChallenge.target) * 100;
  const challengeConfig = challengeIcons[dailyChallenge.type] || challengeIcons.special;

  return (
    <>
      <Card className={cn(compact && 'p-0')}>
        <CardHeader className={cn("pb-2", compact && 'p-3 pb-1')}>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center",
                "bg-primary/10"
              )}>
                {challengeConfig.icon}
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Tages-Challenge</div>
                <div className="text-lg font-bold">{dailyChallenge.title}</div>
              </div>
            </div>
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="text-2xl"
            >
              {dailyChallenge.icon}
            </motion.div>
          </CardTitle>
        </CardHeader>

        <CardContent className={cn(compact && 'p-3 pt-0')}>
          {/* Description */}
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            {dailyChallenge.description}
          </p>

          {/* Progress */}
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Fortschritt</span>
              <span className="font-medium">
                {dailyChallenge.progress}/{dailyChallenge.target}
              </span>
            </div>
            <div className="relative">
              <Progress value={progress} className="h-3" />
              {dailyChallenge.completed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <CheckCircle2 className="w-5 h-5 text-white drop-shadow-lg" />
                </motion.div>
              )}
            </div>
          </div>

          {/* Reward & Timer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge className="gap-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white border-0">
                <Gift className="w-3 h-3" />
                +{dailyChallenge.points} XP
              </Badge>
              {dailyChallenge.completed && (
                <Badge className="bg-green-500 text-white border-0">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Geschafft!
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>{timeLeft}</span>
            </div>
          </div>

          {/* Actions */}
          {!compact && (
            <div className="flex gap-2 mt-4">
              {!dailyChallenge.completed && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleGenerateNew}
                  className="flex-1"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Neue Challenge
                </Button>
              )}
              <Button
                variant={dailyChallenge.completed ? "outline" : "default"}
                size="sm"
                disabled={!dailyChallenge.completed}
                className="flex-1"
              >
                {dailyChallenge.completed ? (
                  <>
                    <Trophy className="w-4 h-4 mr-2" />
                    Belohnung erhalten
                  </>
                ) : (
                  <>
                    <Target className="w-4 h-4 mr-2" />
                    In Arbeit...
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Motivation Tips */}
          {!compact && !dailyChallenge.completed && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 rounded-lg bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20"
            >
              <div className="flex items-start gap-2">
                <Zap className="w-4 h-4 text-primary mt-0.5" />
                <div>
                  <div className="text-sm font-medium">Tipp</div>
                  <div className="text-xs text-gray-500">
                    {dailyChallenge.type === 'task' && 'Fokussiere dich auf kleine Aufgaben, um schneller Fortschritte zu machen.'}
                    {dailyChallenge.type === 'habit' && 'Erledige deine Habits früh am Tag, um sie nicht zu vergessen.'}
                    {dailyChallenge.type === 'focus' && 'Nutze die Pomodoro-Technik für besseren Fokus.'}
                    {dailyChallenge.type === 'journal' && 'Schreibe deine Gedanken auf, um den Tag zu reflektieren.'}
                    {dailyChallenge.type === 'special' && 'Bleib fokussiert und du erreichst dein Ziel!'}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Completion Celebration */}
      <AnimatePresence>
        {showCompletion && dailyChallenge.completed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0, y: -50 }}
              className="bg-white dark:bg-gray-900 rounded-2xl p-8 text-center shadow-2xl pointer-events-auto"
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 10, -10, 0]
                }}
                transition={{ duration: 0.5 }}
                className="text-6xl mb-4"
              >
                {dailyChallenge.icon}
              </motion.div>
              
              <h2 className="text-2xl font-bold mb-2">Challenge gemeistert!</h2>
              <p className="text-gray-500 mb-4">
                Du hast die Tages-Challenge abgeschlossen
              </p>
              
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold"
              >
                <Star className="w-5 h-5" />
                +{dailyChallenge.points} XP
              </motion.div>

              <Button 
                onClick={() => setShowCompletion(false)}
                className="mt-6"
              >
                Weiter
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
