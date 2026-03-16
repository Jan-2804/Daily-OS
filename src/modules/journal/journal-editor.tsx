'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Save, 
  Bold, 
  Italic, 
  List, 
  ListOrdered,
  Quote,
  Heading1,
  Heading2,
  Image as ImageIcon,
  Smile,
  Sparkles,
  Calendar,
  Tag,
  Eye,
  Edit,
  X,
  Check,
  Heart,
  Star,
  Zap,
  Cloud,
  CloudRain,
  Sun,
  Moon
} from 'lucide-react';
import { useJournalStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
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
import { cn } from '@/lib/utils';
import type { Journal, Mood } from '@/types';

interface JournalEditorProps {
  journal?: Journal | null;
  onSave?: (journal: Partial<Journal>) => void;
  defaultDate?: Date;
}

const MOODS: { value: Mood; label: string; icon: React.ReactNode; color: string }[] = [
  { value: 'great', label: 'Super', icon: <Star className="w-5 h-5" />, color: 'text-amber-500' },
  { value: 'good', label: 'Gut', icon: <Sun className="w-5 h-5" />, color: 'text-emerald-500' },
  { value: 'okay', label: 'Okay', icon: <Cloud className="w-5 h-5" />, color: 'text-slate-500' },
  { value: 'bad', label: 'Schlecht', icon: <CloudRain className="w-5 h-5" />, color: 'text-violet-500' },
  { value: 'terrible', label: 'Schrecklich', icon: <Moon className="w-5 h-5" />, color: 'text-rose-500' },
];

const DAILY_QUESTIONS = [
  'Was hat dich heute am meisten inspiriert?',
  'Wofür bist du heute dankbar?',
  'Was hast du heute gelernt?',
  'Was würdest du heute anders machen?',
  'Welcher Moment war heute besonders?',
  'Was hat dich heute zum Lachen gebracht?',
  'Welche Herausforderung hast du heute gemeistert?'
];

const HIGHLIGHT_TYPES = [
  { value: 'achievement', label: 'Erfolg', icon: <Zap className="w-4 h-4" />, color: 'bg-amber-100 text-amber-700' },
  { value: 'memory', label: 'Erinnerung', icon: <Heart className="w-4 h-4" />, color: 'bg-rose-100 text-rose-700' },
  { value: 'insight', label: 'Erkenntnis', icon: <Sparkles className="w-4 h-4" />, color: 'bg-violet-100 text-violet-700' },
  { value: 'milestone', label: 'Meilenstein', icon: <Star className="w-4 h-4" />, color: 'bg-emerald-100 text-emerald-700' },
];

export function JournalEditor({ journal, onSave, defaultDate }: JournalEditorProps) {
  const { addJournal, updateJournal } = useJournalStore();

  const [content, setContent] = useState(journal?.content || '');
  const [mood, setMood] = useState<Mood | null>(journal?.mood || null);
  const [dailyQuestion, setDailyQuestion] = useState(journal?.dailyQuestion || DAILY_QUESTIONS[Math.floor(Math.random() * DAILY_QUESTIONS.length)]);
  const [dailyAnswer, setDailyAnswer] = useState(journal?.dailyAnswer || '');
  const [highlight, setHighlight] = useState(journal?.highlight || '');
  const [highlightType, setHighlightType] = useState(journal?.highlightType || 'achievement');
  const [isPreview, setIsPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [photos, setPhotos] = useState<string[]>(journal?.photos || []);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      const journalData: Partial<Journal> = {
        content,
        mood,
        moodScore: mood ? MOODS.findIndex(m => m.value === mood) + 1 : null,
        dailyQuestion,
        dailyAnswer,
        highlight: highlight || null,
        highlightType: highlight ? highlightType : null,
        photos,
        date: journal?.date || defaultDate || new Date(),
        type: 'daily'
      };

      if (journal?.id) {
        updateJournal(journal.id, journalData);
      } else {
        addJournal({
          ...journalData,
          id: `journal-${Date.now()}`,
          userId: '',
          createdAt: new Date(),
          updatedAt: new Date(),
          aiSummary: null,
          aiInsights: null
        } as Journal);
      }

      onSave?.(journalData);
    } finally {
      setIsSaving(false);
    }
  }, [content, mood, dailyQuestion, dailyAnswer, highlight, highlightType, photos, journal, defaultDate, onSave, addJournal, updateJournal]);

  const insertMarkdown = (before: string, after: string = '') => {
    const textarea = document.getElementById('journal-content') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const newText = content.substring(0, start) + before + selectedText + after + content.substring(end);
    
    setContent(newText);
    
    // Reset cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // In a real app, you would upload these to a storage service
    // For now, we'll just create object URLs for preview
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotos(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  // Simple markdown to HTML conversion for preview
  const renderMarkdown = (text: string) => {
    return text
      .replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold mt-4 mb-2">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold mt-4 mb-2">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>')
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*)\*/gim, '<em>$1</em>')
      .replace(/^- (.*$)/gim, '<li class="ml-4">$1</li>')
      .replace(/^\d+\. (.*$)/gim, '<li class="ml-4 list-decimal">$1</li>')
      .replace(/^> (.*$)/gim, '<blockquote class="border-l-4 border-gray-300 pl-4 italic my-2">$1</blockquote>')
      .replace(/\n/gim, '<br>');
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Edit className="w-5 h-5 text-emerald-500" />
            Journal-Eintrag
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsPreview(!isPreview)}
            >
              {isPreview ? <Edit className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="ml-1">{isPreview ? 'Bearbeiten' : 'Vorschau'}</span>
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? 'Speichere...' : 'Speichern'}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Date and Mood Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            {new Date(journal?.date || defaultDate || Date.now()).toLocaleDateString('de-DE', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>

          {/* Mood Selection */}
          <div className="flex items-center gap-1">
            {MOODS.map((m) => (
              <button
                key={m.value}
                onClick={() => setMood(m.value)}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  mood === m.value 
                    ? `${m.color} bg-gray-100 dark:bg-gray-800 scale-110` 
                    : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                )}
                title={m.label}
              >
                {m.icon}
              </button>
            ))}
          </div>
        </div>

        {/* Daily Question */}
        <div className="p-4 rounded-lg bg-muted/50 border">
          <div className="flex items-start justify-between mb-2">
            <Label className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              Tagesfrage
            </Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDailyQuestion(DAILY_QUESTIONS[Math.floor(Math.random() * DAILY_QUESTIONS.length)])}
              className="h-6 px-2"
            >
              <Sparkles className="w-3 h-3" />
            </Button>
          </div>
          <p className="text-sm font-medium mb-2">{dailyQuestion}</p>
          <Textarea
            value={dailyAnswer}
            onChange={(e) => setDailyAnswer(e.target.value)}
            placeholder="Deine Antwort..."
            className="resize-none border-0 bg-transparent p-0 focus-visible:ring-0"
            rows={2}
          />
        </div>

        {/* Highlight */}
        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500" />
            Highlight des Tages
          </Label>
          <div className="flex gap-2">
            <Select value={highlightType} onValueChange={setHighlightType}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {HIGHLIGHT_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      {type.icon}
                      {type.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              value={highlight}
              onChange={(e) => setHighlight(e.target.value)}
              placeholder="Was war besonders heute?"
              className="flex-1"
            />
          </div>
        </div>

        {/* Markdown Toolbar */}
        {!isPreview && (
          <div className="flex flex-wrap gap-1 p-2 rounded-lg bg-muted/50">
            <Button variant="ghost" size="sm" onClick={() => insertMarkdown('**', '**')} title="Bold">
              <Bold className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertMarkdown('*', '*')} title="Italic">
              <Italic className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertMarkdown('# ', '')} title="Heading 1">
              <Heading1 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertMarkdown('## ', '')} title="Heading 2">
              <Heading2 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertMarkdown('- ', '')} title="List">
              <List className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertMarkdown('1. ', '')} title="Numbered List">
              <ListOrdered className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertMarkdown('> ', '')} title="Quote">
              <Quote className="w-4 h-4" />
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" title="Add Photo">
                  <ImageIcon className="w-4 h-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64">
                <div className="space-y-2">
                  <Label>Foto hinzufügen</Label>
                  <Input type="file" accept="image/*" multiple onChange={handlePhotoUpload} />
                </div>
              </PopoverContent>
            </Popover>
          </div>
        )}

        {/* Editor / Preview */}
        <div className="relative">
          {isPreview ? (
            <div 
              className="min-h-64 p-4 rounded-lg border prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
            />
          ) : (
            <Textarea
              id="journal-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Schreibe deine Gedanken auf..."
              className="min-h-64 resize-none font-mono"
            />
          )}
        </div>

        {/* Photos */}
        {photos.length > 0 && (
          <div className="grid grid-cols-4 gap-2">
            {photos.map((photo, index) => (
              <div key={index} className="relative group aspect-square">
                <img
                  src={photo}
                  alt={`Photo ${index + 1}`}
                  className="w-full h-full object-cover rounded-lg"
                />
                <button
                  onClick={() => removePhoto(index)}
                  className="absolute top-1 right-1 p-1 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Word Count */}
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{content.split(/\s+/).filter(Boolean).length} Wörter</span>
          <span>{content.length} Zeichen</span>
        </div>
      </CardContent>
    </Card>
  );
}
