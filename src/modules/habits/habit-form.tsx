'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  X, 
  Flame, 
  Star, 
  Trophy, 
  Target, 
  Heart, 
  BookOpen, 
  Dumbbell, 
  Droplets,
  Moon,
  Sun,
  Coffee,
  Music,
  Brain,
  Palette,
  Code,
  Briefcase,
  Leaf,
  Utensils,
  Clock,
  Bell,
  Calendar,
  Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useHabitStore } from '@/stores/habit-store';
import type { Habit, HabitFrequency } from '@/types';

// Available icons for habits
const HABIT_ICONS: Array<{ name: string; icon: React.ReactNode }> = [
  { name: 'flame', icon: <Flame className="w-5 h-5" /> },
  { name: 'star', icon: <Star className="w-5 h-5" /> },
  { name: 'trophy', icon: <Trophy className="w-5 h-5" /> },
  { name: 'target', icon: <Target className="w-5 h-5" /> },
  { name: 'heart', icon: <Heart className="w-5 h-5" /> },
  { name: 'bookOpen', icon: <BookOpen className="w-5 h-5" /> },
  { name: 'dumbbell', icon: <Dumbbell className="w-5 h-5" /> },
  { name: 'droplets', icon: <Droplets className="w-5 h-5" /> },
  { name: 'moon', icon: <Moon className="w-5 h-5" /> },
  { name: 'sun', icon: <Sun className="w-5 h-5" /> },
  { name: 'coffee', icon: <Coffee className="w-5 h-5" /> },
  { name: 'music', icon: <Music className="w-5 h-5" /> },
  { name: 'brain', icon: <Brain className="w-5 h-5" /> },
  { name: 'palette', icon: <Palette className="w-5 h-5" /> },
  { name: 'code', icon: <Code className="w-5 h-5" /> },
  { name: 'briefcase', icon: <Briefcase className="w-5 h-5" /> },
  { name: 'leaf', icon: <Leaf className="w-5 h-5" /> },
  { name: 'utensils', icon: <Utensils className="w-5 h-5" /> },
];

// Available colors for habits
const HABIT_COLORS: Array<{ name: string; value: string }> = [
  { name: 'Emerald', value: '#10B981' },
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Violet', value: '#8B5CF6' },
  { name: 'Amber', value: '#F59E0B' },
  { name: 'Rose', value: '#F43F5E' },
  { name: 'Cyan', value: '#06B6D4' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Teal', value: '#14B8A6' },
  { name: 'Indigo', value: '#6366F1' },
  { name: 'Lime', value: '#84CC16' },
  { name: 'Red', value: '#EF4444' },
];

// Days of the week
const DAYS_OF_WEEK = [
  { value: 0, label: 'So', fullLabel: 'Sonntag' },
  { value: 1, label: 'Mo', fullLabel: 'Montag' },
  { value: 2, label: 'Di', fullLabel: 'Dienstag' },
  { value: 3, label: 'Mi', fullLabel: 'Mittwoch' },
  { value: 4, label: 'Do', fullLabel: 'Donnerstag' },
  { value: 5, label: 'Fr', fullLabel: 'Freitag' },
  { value: 6, label: 'Sa', fullLabel: 'Samstag' },
];

interface HabitFormData {
  name: string;
  description: string;
  icon: string;
  color: string;
  frequency: HabitFrequency;
  daysOfWeek: number[];
  targetCount: number;
  reminderEnabled: boolean;
  reminderTime: string;
}

const DEFAULT_FORM_DATA: HabitFormData = {
  name: '',
  description: '',
  icon: 'flame',
  color: '#10B981',
  frequency: 'daily',
  daysOfWeek: [1, 2, 3, 4, 5], // Monday to Friday by default
  targetCount: 1,
  reminderEnabled: false,
  reminderTime: '09:00',
};

interface HabitFormProps {
  isOpen: boolean;
  onClose: () => void;
  editingHabit?: Habit | null;
}

export function HabitForm({ isOpen, onClose, editingHabit }: HabitFormProps) {
  const [formData, setFormData] = useState<HabitFormData>(DEFAULT_FORM_DATA);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { addHabit, updateHabit } = useHabitStore();

  // Initialize form when editing
  useEffect(() => {
    if (editingHabit) {
      setFormData({
        name: editingHabit.name,
        description: editingHabit.description || '',
        icon: editingHabit.icon || 'flame',
        color: editingHabit.color,
        frequency: editingHabit.frequency,
        daysOfWeek: editingHabit.daysOfWeek || [1, 2, 3, 4, 5],
        targetCount: editingHabit.targetCount,
        reminderEnabled: editingHabit.reminderEnabled,
        reminderTime: editingHabit.reminderTime || '09:00',
      });
    } else {
      setFormData(DEFAULT_FORM_DATA);
    }
    setErrors({});
  }, [editingHabit, isOpen]);

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name ist erforderlich';
    } else if (formData.name.length > 50) {
      newErrors.name = 'Name darf maximal 50 Zeichen haben';
    }

    if (formData.frequency === 'custom' && formData.daysOfWeek.length === 0) {
      newErrors.daysOfWeek = 'Wähle mindestens einen Tag';
    }

    if (formData.targetCount < 1 || formData.targetCount > 10) {
      newErrors.targetCount = 'Ziel muss zwischen 1 und 10 liegen';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      if (editingHabit) {
        // Update existing habit
        updateHabit(editingHabit.id, {
          name: formData.name,
          description: formData.description || null,
          icon: formData.icon,
          color: formData.color,
          frequency: formData.frequency,
          daysOfWeek: formData.frequency === 'custom' ? formData.daysOfWeek : null,
          targetCount: formData.targetCount,
          reminderEnabled: formData.reminderEnabled,
          reminderTime: formData.reminderEnabled ? formData.reminderTime : null,
        });
      } else {
        // Create new habit
        const newHabit = {
          id: `habit-${Date.now()}`,
          userId: '',
          name: formData.name,
          description: formData.description || null,
          icon: formData.icon,
          color: formData.color,
          frequency: formData.frequency,
          daysOfWeek: formData.frequency === 'custom' ? formData.daysOfWeek : null,
          targetCount: formData.targetCount,
          reminderEnabled: formData.reminderEnabled,
          reminderTime: formData.reminderEnabled ? formData.reminderTime : null,
          status: 'active' as const,
          isPinned: false,
          streak: 0,
          bestStreak: 0,
          totalCompletions: 0,
          currentLevel: 1,
          experience: 0,
          pointsPerCompletion: 15,
          startDate: new Date(),
          endDate: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          currentStreak: 0,
          longestStreak: 0,
          isActive: true,
        };
        addHabit(newHabit);
      }

      onClose();
    } catch (error) {
      console.error('Error saving habit:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle day selection
  const toggleDay = (day: number) => {
    setFormData(prev => ({
      ...prev,
      daysOfWeek: prev.daysOfWeek.includes(day)
        ? prev.daysOfWeek.filter(d => d !== day)
        : [...prev.daysOfWeek, day].sort()
    }));
  };

  // Get selected icon component
  const getSelectedIcon = () => {
    const found = HABIT_ICONS.find(i => i.name === formData.icon);
    return found?.icon || <Flame className="w-5 h-5" />;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {editingHabit ? (
              <>
                <Target className="w-5 h-5" />
                Habit bearbeiten
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                Neues Habit erstellen
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center gap-2">
              Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              placeholder="z.B. Morgensport, Lesen, Meditieren..."
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className={cn(errors.name && "border-red-500")}
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Beschreibung (optional)</Label>
            <Textarea
              id="description"
              placeholder="Füge eine Beschreibung hinzu..."
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={2}
            />
          </div>

          {/* Icon & Color Selection */}
          <div className="grid grid-cols-2 gap-4">
            {/* Icon */}
            <div className="space-y-2">
              <Label>Icon</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start gap-2"
                    style={{ color: formData.color }}
                  >
                    {getSelectedIcon()}
                    {HABIT_ICONS.find(i => i.name === formData.icon)?.name || 'Flame'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-3">
                  <div className="grid grid-cols-6 gap-2">
                    {HABIT_ICONS.map((iconItem) => (
                      <button
                        key={iconItem.name}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, icon: iconItem.name }))}
                        className={cn(
                          "w-9 h-9 rounded-lg flex items-center justify-center transition-colors",
                          formData.icon === iconItem.name
                            ? "bg-primary text-primary-foreground"
                            : "hover:bg-gray-100 dark:hover:bg-gray-800"
                        )}
                        style={{ 
                          color: formData.icon === iconItem.name ? undefined : formData.color 
                        }}
                      >
                        {iconItem.icon}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Color */}
            <div className="space-y-2">
              <Label>Farbe</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start gap-2"
                  >
                    <div 
                      className="w-5 h-5 rounded-full" 
                      style={{ backgroundColor: formData.color }}
                    />
                    {HABIT_COLORS.find(c => c.value === formData.color)?.name || 'Farbe'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-3">
                  <div className="grid grid-cols-6 gap-2">
                    {HABIT_COLORS.map((colorItem) => (
                      <button
                        key={colorItem.value}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, color: colorItem.value }))}
                        className={cn(
                          "w-9 h-9 rounded-lg flex items-center justify-center transition-transform",
                          formData.color === colorItem.value && "ring-2 ring-offset-2 ring-gray-400"
                        )}
                        style={{ backgroundColor: colorItem.value }}
                      >
                        {formData.color === colorItem.value && (
                          <Check className="w-5 h-5 text-white" />
                        )}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Frequency */}
          <div className="space-y-2">
            <Label>Frequenz</Label>
            <Select
              value={formData.frequency}
              onValueChange={(value: HabitFrequency) => 
                setFormData(prev => ({ ...prev, frequency: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">
                  <div className="flex items-center gap-2">
                    <Sun className="w-4 h-4" />
                    Täglich
                  </div>
                </SelectItem>
                <SelectItem value="weekly">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Wöchentlich
                  </div>
                </SelectItem>
                <SelectItem value="custom">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Benutzerdefiniert
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Custom Days */}
          {formData.frequency === 'custom' && (
            <div className="space-y-2">
              <Label className={cn(errors.daysOfWeek && "text-red-500")}>
                Tage auswählen
              </Label>
              <div className="flex gap-2">
                {DAYS_OF_WEEK.map((day) => (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => toggleDay(day.value)}
                    className={cn(
                      "w-10 h-10 rounded-lg text-sm font-medium transition-all",
                      formData.daysOfWeek.includes(day.value)
                        ? "text-white shadow-md"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                    )}
                    style={{
                      backgroundColor: formData.daysOfWeek.includes(day.value)
                        ? formData.color
                        : undefined
                    }}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
              {errors.daysOfWeek && (
                <p className="text-sm text-red-500">{errors.daysOfWeek}</p>
              )}
            </div>
          )}

          {/* Target Count */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Ziel pro Tag</Label>
              <Badge variant="secondary">{formData.targetCount}x</Badge>
            </div>
            <Slider
              value={[formData.targetCount]}
              onValueChange={([value]) => 
                setFormData(prev => ({ ...prev, targetCount: value }))
              }
              min={1}
              max={10}
              step={1}
              className="py-4"
            />
            <p className="text-xs text-gray-500">
              Wie oft möchtest du dieses Habit pro Tag erledigen?
            </p>
          </div>

          {/* Reminder */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-gray-500" />
                  <CardTitle className="text-sm font-medium">Erinnerung</CardTitle>
                </div>
                <Switch
                  checked={formData.reminderEnabled}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, reminderEnabled: checked }))
                  }
                />
              </div>
            </CardHeader>
            {formData.reminderEnabled && (
              <CardContent className="pt-0">
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <Input
                    type="time"
                    value={formData.reminderTime}
                    onChange={(e) => 
                      setFormData(prev => ({ ...prev, reminderTime: e.target.value }))
                    }
                    className="w-32"
                  />
                  <span className="text-sm text-gray-500">
                    Tägliche Erinnerung
                  </span>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Preview */}
          <div className="space-y-2">
            <Label>Vorschau</Label>
            <Card 
              className="overflow-hidden"
              style={{ borderLeftColor: formData.color, borderLeftWidth: '4px' }}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${formData.color}20`, color: formData.color }}
                  >
                    {getSelectedIcon()}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {formData.name || 'Habit-Name'}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {formData.frequency === 'daily' ? 'Täglich' : 
                       formData.frequency === 'weekly' ? 'Wöchentlich' : 
                       `${formData.daysOfWeek.length} Tage/Woche`} • {formData.targetCount}x pro Tag
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Abbrechen
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={isSubmitting || !formData.name.trim()}
          >
            {isSubmitting ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                />
                Speichern...
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                {editingHabit ? 'Speichern' : 'Erstellen'}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Plus icon import
import { Plus } from 'lucide-react';
