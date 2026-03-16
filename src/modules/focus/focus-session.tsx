'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  Play, 
  Square, 
  AlertCircle, 
  MessageSquare,
  Target,
  Timer,
  Brain,
  Zap,
  X,
  Check,
  Edit
} from 'lucide-react';
import { useFocusStore, useTaskStore, useGamificationStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { FocusSession, Task } from '@/types';
import { cn } from '@/lib/utils';

interface FocusSessionProps {
  onComplete?: (session: FocusSession) => void;
}

export function FocusSession({ onComplete }: FocusSessionProps) {
  const {
    currentSession,
    isRunning,
    isPaused,
    timeLeft,
    totalTime,
    startTimer,
    pauseTimer,
    resumeTimer,
    completeSession,
    cancelSession,
    addInterruption,
    focusDuration
  } = useFocusStore();

  const { tasks } = useTaskStore();
  const { addPoints } = useGamificationStore();

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [showTaskSelect, setShowTaskSelect] = useState(false);

  const pendingTasks = tasks.filter(t => t.status !== 'completed');

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartSession = () => {
    startTimer('pomodoro', selectedTask?.id, selectedTask?.title);
  };

  const handleCompleteSession = () => {
    if (currentSession) {
      completeSession();
      const points = Math.floor((totalTime - timeLeft) / 60) * 2;
      addPoints(points);
      onComplete?.({
        ...currentSession,
        notes,
        endTime: new Date(),
        status: 'completed'
      });
    }
  };

  const handleCancelSession = () => {
    cancelSession();
    setSelectedTask(null);
    setNotes('');
  };

  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Brain className="w-5 h-5 text-emerald-500" />
          Fokus-Session
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Session Status */}
        {currentSession ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Task Info */}
            {currentSession.taskTitle && (
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                <Target className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium truncate">
                  {currentSession.taskTitle}
                </span>
              </div>
            )}

            {/* Timer Progress */}
            <div className="relative">
              <div className="flex justify-between text-sm text-muted-foreground mb-2">
                <span>Verbleibend</span>
                <span className="font-mono">{formatTime(timeLeft)}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-emerald-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            {/* Interruptions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <AlertCircle className="w-4 h-4" />
                <span>{currentSession.interruptions} Unterbrechungen</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={addInterruption}
                className="text-xs"
              >
                Unterbrechung loggen
              </Button>
            </div>

            {/* Notes */}
            <AnimatePresence>
              {showNotes && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <Textarea
                    placeholder="Notizen zur Session..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="resize-none"
                    rows={3}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Controls */}
            <div className="flex items-center gap-2">
              {isRunning ? (
                <Button onClick={pauseTimer} variant="outline" className="flex-1">
                  <span className="mr-2">Pause</span>
                  <span className="w-4 h-4 bg-current rounded" />
                </Button>
              ) : isPaused ? (
                <Button onClick={resumeTimer} className="flex-1">
                  <Play className="w-4 h-4 mr-2" />
                  Fortsetzen
                </Button>
              ) : null}

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowNotes(!showNotes)}
              >
                <MessageSquare className="w-4 h-4" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleCancelSession}
                className="text-destructive hover:text-destructive"
              >
                <X className="w-4 h-4" />
              </Button>

              <Button
                variant="default"
                onClick={handleCompleteSession}
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                <Check className="w-4 h-4 mr-2" />
                Beenden
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {/* Task Selection */}
            <div className="space-y-2">
              <Label>Aufgabe (optional)</Label>
              {selectedTask ? (
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 min-w-0">
                    <Target className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm truncate">{selectedTask.title}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedTask(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Dialog open={showTaskSelect} onOpenChange={setShowTaskSelect}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <Target className="w-4 h-4 mr-2" />
                      Aufgabe auswählen...
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Aufgabe auswählen</DialogTitle>
                    </DialogHeader>
                    <div className="max-h-80 overflow-y-auto space-y-2">
                      {pendingTasks.length === 0 ? (
                        <p className="text-center text-muted-foreground py-4">
                          Keine offenen Aufgaben vorhanden
                        </p>
                      ) : (
                        pendingTasks.map((task) => (
                          <button
                            key={task.id}
                            onClick={() => {
                              setSelectedTask(task);
                              setShowTaskSelect(false);
                            }}
                            className="w-full text-left p-3 rounded-lg border hover:bg-muted transition-colors"
                          >
                            <div className="font-medium text-sm">{task.title}</div>
                            {task.dueDate && (
                              <div className="text-xs text-muted-foreground mt-1">
                                Fällig: {new Date(task.dueDate).toLocaleDateString('de-DE')}
                              </div>
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>

            {/* Duration Presets */}
            <div className="space-y-2">
              <Label>Dauer</Label>
              <div className="grid grid-cols-4 gap-2">
                {[15, 25, 45, 90].map((mins) => (
                  <Button
                    key={mins}
                    variant={mins === focusDuration ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => useFocusStore.getState().setFocusDuration(mins)}
                    className="flex flex-col py-2"
                  >
                    <span className="text-lg font-bold">{mins}</span>
                    <span className="text-xs">min</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Start Button */}
            <Button
              size="lg"
              onClick={handleStartSession}
              className="w-full bg-emerald-500 hover:bg-emerald-600"
            >
              <Play className="w-5 h-5 mr-2" />
              Fokus-Session starten
            </Button>
          </motion.div>
        )}

        {/* Stats Summary */}
        <div className="pt-4 border-t">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-emerald-600">
                {useFocusStore.getState().getTodayFocusMinutes()}
              </div>
              <div className="text-xs text-muted-foreground">Minuten heute</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-amber-600">
                {useFocusStore.getState().getTodayPomodoros()}
              </div>
              <div className="text-xs text-muted-foreground">Pomodoros</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-violet-600">
                {Math.round(useFocusStore.getState().getWeekFocusMinutes() / 60)}
              </div>
              <div className="text-xs text-muted-foreground">Stunden/Woche</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
