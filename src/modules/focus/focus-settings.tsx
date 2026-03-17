'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings, 
  Clock, 
  Coffee, 
  Timer,
  Volume2,
  VolumeX,
  Bell,
  BellOff,
  Monitor,
  Smartphone
} from 'lucide-react';
import { useFocusStore, useUserStore } from '@/stores';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface FocusSettingsProps {
  compact?: boolean;
}

const DURATION_PRESETS = [
  { label: 'Kurz (15 Min)', value: 15 },
  { label: 'Standard (25 Min)', value: 25 },
  { label: 'Lang (45 Min)', value: 45 },
  { label: 'Deep Work (90 Min)', value: 90 },
];

const BREAK_PRESETS = [
  { label: 'Kurz (3 Min)', value: 3 },
  { label: 'Standard (5 Min)', value: 5 },
  { label: 'Mittel (10 Min)', value: 10 },
  { label: 'Lang (15 Min)', value: 15 },
];

export function FocusSettings({ compact = false }: FocusSettingsProps) {
  const {
    focusDuration,
    shortBreakDuration,
    longBreakDuration,
    pomodorosUntilLongBreak,
    setFocusDuration,
    setShortBreakDuration,
    setLongBreakDuration
  } = useFocusStore();

  const [autoStartBreaks, setAutoStartBreaks] = useState(false);
  const [autoStartPomodoros, setAutoStartPomodoros] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleFocusDurationChange = (value: number[]) => {
    setFocusDuration(value[0]);
  };

  const handleShortBreakChange = (value: number[]) => {
    setShortBreakDuration(value[0]);
  };

  const handleLongBreakChange = (value: number[]) => {
    setLongBreakDuration(value[0]);
  };

  if (compact) {
    return (
      <div className="space-y-4">
        {/* Quick Duration Select */}
        <div className="space-y-2">
          <Label className="text-sm">Fokus-Dauer</Label>
          <Select
            value={focusDuration.toString()}
            onValueChange={(v) => setFocusDuration(parseInt(v))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DURATION_PRESETS.map((preset) => (
                <SelectItem key={preset.value} value={preset.value.toString()}>
                  {preset.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <Label className="text-sm">Töne</Label>
          <Switch checked={soundEnabled} onCheckedChange={setSoundEnabled} />
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-emerald-500" />
          Timer-Einstellungen
        </CardTitle>
        <CardDescription>
          Passe deinen Pomodoro-Timer an deine Arbeitsweise an
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Focus Duration */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <Timer className="w-4 h-4 text-emerald-500" />
              </div>
              <div>
                <Label className="font-medium">Fokus-Dauer</Label>
                <p className="text-xs text-muted-foreground">
                  Standard: 25 Minuten
                </p>
              </div>
            </div>
            <span className="text-2xl font-bold text-emerald-600">
              {focusDuration}
              <span className="text-sm font-normal text-muted-foreground ml-1">Min.</span>
            </span>
          </div>
          <Slider
            value={[focusDuration]}
            onValueChange={handleFocusDurationChange}
            min={5}
            max={120}
            step={5}
            className="w-full"
          />
          <div className="flex gap-2">
            {DURATION_PRESETS.map((preset) => (
              <Button
                key={preset.value}
                variant={focusDuration === preset.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFocusDuration(preset.value)}
                className={cn(
                  "flex-1",
                  focusDuration === preset.value && "bg-emerald-500 hover:bg-emerald-600"
                )}
              >
                {preset.value} Min.
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Short Break */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <Coffee className="w-4 h-4 text-amber-500" />
              </div>
              <div>
                <Label className="font-medium">Kurze Pause</Label>
                <p className="text-xs text-muted-foreground">
                  Nach jedem Pomodoro
                </p>
              </div>
            </div>
            <span className="text-2xl font-bold text-amber-600">
              {shortBreakDuration}
              <span className="text-sm font-normal text-muted-foreground ml-1">Min.</span>
            </span>
          </div>
          <Slider
            value={[shortBreakDuration]}
            onValueChange={handleShortBreakChange}
            min={1}
            max={15}
            step={1}
            className="w-full"
          />
          <div className="flex gap-2">
            {BREAK_PRESETS.slice(0, 3).map((preset) => (
              <Button
                key={preset.value}
                variant={shortBreakDuration === preset.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setShortBreakDuration(preset.value)}
                className={cn(
                  "flex-1",
                  shortBreakDuration === preset.value && "bg-amber-500 hover:bg-amber-600"
                )}
              >
                {preset.value} Min.
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Long Break */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
                <Coffee className="w-4 h-4 text-violet-500" />
              </div>
              <div>
                <Label className="font-medium">Lange Pause</Label>
                <p className="text-xs text-muted-foreground">
                  Nach {pomodorosUntilLongBreak} Pomodoros
                </p>
              </div>
            </div>
            <span className="text-2xl font-bold text-violet-600">
              {longBreakDuration}
              <span className="text-sm font-normal text-muted-foreground ml-1">Min.</span>
            </span>
          </div>
          <Slider
            value={[longBreakDuration]}
            onValueChange={handleLongBreakChange}
            min={5}
            max={30}
            step={5}
            className="w-full"
          />
        </div>

        <Separator />

        {/* Pomodoros until long break */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center">
                <Clock className="w-4 h-4 text-rose-500" />
              </div>
              <div>
                <Label className="font-medium">Pomodoros bis lange Pause</Label>
                <p className="text-xs text-muted-foreground">
                  Standard: 4 Pomodoros
                </p>
              </div>
            </div>
            <span className="text-2xl font-bold text-rose-600">
              {pomodorosUntilLongBreak}
            </span>
          </div>
          <div className="flex gap-2">
            {[2, 3, 4, 5, 6].map((num) => (
              <Button
                key={num}
                variant={pomodorosUntilLongBreak === num ? 'default' : 'outline'}
                size="sm"
                onClick={() => {/* Would need to add this to store */}}
                className={cn(
                  "flex-1",
                  pomodorosUntilLongBreak === num && "bg-rose-500 hover:bg-rose-600"
                )}
              >
                {num}
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Auto Start Settings */}
        <div className="space-y-4">
          <h4 className="font-medium">Automatischer Start</h4>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Pausen automatisch starten</Label>
              <p className="text-xs text-muted-foreground">
                Beginne Pausen ohne manuellen Start
              </p>
            </div>
            <Switch
              checked={autoStartBreaks}
              onCheckedChange={setAutoStartBreaks}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Pomodoros automatisch starten</Label>
              <p className="text-xs text-muted-foreground">
                Beginne neue Pomodoros nach Pausen
              </p>
            </div>
            <Switch
              checked={autoStartPomodoros}
              onCheckedChange={setAutoStartPomodoros}
            />
          </div>
        </div>

        <Separator />

        {/* Sound & Notification Settings */}
        <div className="space-y-4">
          <h4 className="font-medium">Benachrichtigungen</h4>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {soundEnabled ? (
                <Volume2 className="w-5 h-5 text-muted-foreground" />
              ) : (
                <VolumeX className="w-5 h-5 text-muted-foreground" />
              )}
              <div className="space-y-0.5">
                <Label>Töne</Label>
                <p className="text-xs text-muted-foreground">
                  Akustische Signale bei Timer-Ende
                </p>
              </div>
            </div>
            <Switch
              checked={soundEnabled}
              onCheckedChange={setSoundEnabled}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {notificationsEnabled ? (
                <Bell className="w-5 h-5 text-muted-foreground" />
              ) : (
                <BellOff className="w-5 h-5 text-muted-foreground" />
              )}
              <div className="space-y-0.5">
                <Label>Push-Benachrichtigungen</Label>
                <p className="text-xs text-muted-foreground">
                  Browser-Benachrichtigungen
                </p>
              </div>
            </div>
            <Switch
              checked={notificationsEnabled}
              onCheckedChange={setNotificationsEnabled}
            />
          </div>
        </div>

        {/* Preview */}
        <div className="p-4 rounded-lg bg-muted">
          <h4 className="font-medium mb-3">Vorschau</h4>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span>{focusDuration} Min.</span>
            </div>
            <span className="text-muted-foreground">→</span>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span>{shortBreakDuration} Min.</span>
            </div>
            <span className="text-muted-foreground">×{pomodorosUntilLongBreak}</span>
            <span className="text-muted-foreground">→</span>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-violet-500" />
              <span>{longBreakDuration} Min.</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Ein kompletter Zyklus: {focusDuration * pomodorosUntilLongBreak + shortBreakDuration * (pomodorosUntilLongBreak - 1) + longBreakDuration} Minuten
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
