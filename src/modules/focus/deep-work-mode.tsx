'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, 
  Play, 
  Pause, 
  Square,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Target,
  Zap,
  Lock,
  Unlock,
  Volume2,
  VolumeX,
  Minimize2,
  Maximize2,
  Coffee,
  Eye,
  EyeOff,
  Sparkles
} from 'lucide-react';
import { useFocusStore, useGamificationStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

interface DeepWorkModeProps {
  onComplete?: (duration: number) => void;
}

type BlockLevel = 'none' | 'soft' | 'hard';

const BLOCK_LEVELS: Record<BlockLevel, { label: string; description: string; icon: React.ReactNode }> = {
  none: { 
    label: 'Kein Block', 
    description: 'Normale Arbeitsumgebung',
    icon: <Unlock className="w-4 h-4" />
  },
  soft: { 
    label: 'Sanfter Block', 
    description: 'Erinnerungen bei Ablenkung',
    icon: <Shield className="w-4 h-4" />
  },
  hard: { 
    label: 'Starker Block', 
    description: 'Minimale UI, keine Ablenkungen',
    icon: <Lock className="w-4 h-4" />
  }
};

const DURATION_OPTIONS = [
  { value: 45, label: '45 Min.' },
  { value: 60, label: '1 Std.' },
  { value: 90, label: '1.5 Std.' },
  { value: 120, label: '2 Std.' },
];

export function DeepWorkMode({ onComplete }: DeepWorkModeProps) {
  const { 
    startTimer, 
    pauseTimer, 
    resumeTimer, 
    resetTimer,
    isRunning,
    isPaused,
    timeLeft,
    totalTime,
    focusDuration,
    setFocusDuration,
    completeSession,
    currentSession
  } = useFocusStore();
  
  const { addPoints } = useGamificationStore();

  const [blockLevel, setBlockLevel] = useState<BlockLevel>('soft');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showUI, setShowUI] = useState(true);
  const [sessionStarted, setSessionStarted] = useState(false);
  const quotes = [
    "Deep Work ist die Fähigkeit, sich ohne Ablenkung auf eine anspruchsvolle Aufgabe zu konzentrieren.",
    "Konzentration ist das Geheimnis der Stärke.",
    "Jede große Leistung war zuerst eine große Idee.",
    "Fokus ist nicht nur eine Fähigkeit, sondern eine Superkraft.",
    "Der Weg zum Erfolg führt durch Konzentration."
  ];

  const [motivationalQuote, setMotivationalQuote] = useState(() => 
    quotes[Math.floor(Math.random() * quotes.length)]
  );

  // Timer tick
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isRunning && !isPaused) {
      interval = setInterval(() => {
        useFocusStore.getState().tick();
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, isPaused]);

  const progress = ((totalTime - timeLeft) / totalTime) * 100;
  const minutesLeft = Math.floor(timeLeft / 60);
  const secondsLeft = timeLeft % 60;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setSessionStarted(true);
    startTimer('deep_work');
  };

  const handleComplete = () => {
    completeSession();
    const points = Math.floor((totalTime - timeLeft) / 60) * 3; // 3 points per minute
    addPoints(points);
    onComplete?.(totalTime - timeLeft);
    setSessionStarted(false);
    setMotivationalQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  };

  const handleCancel = () => {
    resetTimer();
    setSessionStarted(false);
  };

  // Minimal UI for hard block mode
  if (sessionStarted && blockLevel === 'hard' && isRunning) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center"
        onClick={() => setShowUI(!showUI)}
      >
        {/* Minimal Timer */}
        <div className="text-center">
          <motion.div
            key={timeLeft}
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="text-8xl font-mono font-bold text-white mb-4"
          >
            {formatTime(timeLeft)}
          </motion.div>
          
          <AnimatePresence>
            {showUI && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="space-y-6"
              >
                {/* Progress Bar */}
                <div className="w-64 mx-auto">
                  <Progress value={progress} className="h-1 bg-gray-800" />
                </div>

                {/* Controls */}
                <div className="flex gap-4 justify-center">
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isRunning) {
                        pauseTimer();
                      } else {
                        resumeTimer();
                      }
                    }}
                    className="text-white hover:text-white hover:bg-white/10"
                  >
                    {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleComplete();
                    }}
                    className="text-white hover:text-white hover:bg-white/10"
                  >
                    <Square className="w-6 h-6" />
                  </Button>
                </div>

                {/* Block Level Indicator */}
                <div className="flex items-center justify-center gap-2 text-gray-500">
                  <Lock className="w-4 h-4" />
                  <span className="text-sm">Deep Work Modus aktiv</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  }

  return (
    <Card className={cn(
      "overflow-hidden",
      sessionStarted && blockLevel === 'soft' && "border-emerald-500/50"
    )}>
      <CardContent className="p-6">
        {!sessionStarted ? (
          // Setup Screen
          <div className="space-y-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 mb-4">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold">Deep Work Modus</h2>
              <p className="text-muted-foreground mt-1">
                Längere, ununterbrochene Fokus-Sessions
              </p>
            </div>

            {/* Duration Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Dauer wählen
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {DURATION_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    variant={focusDuration === option.value ? 'default' : 'outline'}
                    onClick={() => setFocusDuration(option.value)}
                    className={cn(
                      "flex flex-col py-3",
                      focusDuration === option.value && "bg-violet-500 hover:bg-violet-600"
                    )}
                  >
                    <span className="font-bold">{option.value}</span>
                    <span className="text-xs opacity-70">{option.label}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Block Level */}
            <div className="space-y-3">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Ablenkungs-Schutz
              </Label>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(BLOCK_LEVELS) as BlockLevel[]).map((level) => (
                  <Button
                    key={level}
                    variant={blockLevel === level ? 'default' : 'outline'}
                    onClick={() => setBlockLevel(level)}
                    className={cn(
                      "flex flex-col items-start p-3 h-auto",
                      blockLevel === level && level === 'hard' && "bg-rose-500 hover:bg-rose-600",
                      blockLevel === level && level === 'soft' && "bg-amber-500 hover:bg-amber-600"
                    )}
                  >
                    {BLOCK_LEVELS[level].icon}
                    <span className="font-medium mt-1">{BLOCK_LEVELS[level].label}</span>
                    <span className="text-xs opacity-70 text-left mt-0.5">
                      {BLOCK_LEVELS[level].description}
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Settings */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted">
              <div className="flex items-center gap-2">
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <VolumeX className="w-4 h-4 text-muted-foreground" />
                )}
                <span className="text-sm">Töne bei Ablenkung</span>
              </div>
              <Switch checked={soundEnabled} onCheckedChange={setSoundEnabled} />
            </div>

            {/* Start Button */}
            <Button
              size="lg"
              onClick={handleStart}
              className="w-full bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Deep Work starten
            </Button>
          </div>
        ) : (
          // Active Session
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="border-violet-500 text-violet-600">
                <Brain className="w-3 h-3 mr-1" />
                Deep Work
              </Badge>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="gap-1">
                  {BLOCK_LEVELS[blockLevel].icon}
                  {BLOCK_LEVELS[blockLevel].label}
                </Badge>
              </div>
            </div>

            {/* Timer */}
            <div className="text-center py-8">
              <motion.div
                key={timeLeft}
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                className="text-6xl font-mono font-bold tabular-nums"
              >
                {formatTime(timeLeft)}
              </motion.div>
              <div className="mt-4 max-w-xs mx-auto">
                <Progress value={progress} className="h-2" />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {Math.round(progress)}% abgeschlossen
              </p>
            </div>

            {/* Motivational Quote */}
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-sm italic text-muted-foreground">
                "{motivationalQuote}"
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="lg"
                onClick={() => isRunning ? pauseTimer() : resumeTimer()}
                className="w-20"
              >
                {isRunning ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5" />
                )}
              </Button>
              <Button
                size="lg"
                onClick={handleComplete}
                className="bg-emerald-500 hover:bg-emerald-600 w-32"
              >
                <Square className="w-5 h-5 mr-2" />
                Beenden
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleCancel}
                className="w-20 text-destructive hover:text-destructive"
              >
                <span className="text-xs">Abbrechen</span>
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t">
              <div className="text-center">
                <div className="text-lg font-bold text-emerald-600">
                  {Math.floor((totalTime - timeLeft) / 60)}
                </div>
                <div className="text-xs text-muted-foreground">Minuten fokussiert</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-amber-600">
                  {currentSession?.interruptions || 0}
                </div>
                <div className="text-xs text-muted-foreground">Unterbrechungen</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-violet-600">
                  {Math.floor((totalTime - timeLeft) / 60) * 3}
                </div>
                <div className="text-xs text-muted-foreground">Punkte</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Helper component
function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("text-sm font-medium", className)}>{children}</span>;
}
