'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useJournalStore, useUIStore, useGamificationStore } from '@/stores'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  BookOpen,
  Save,
  Sparkles,
  Sun,
  Cloud,
  CloudRain,
  CloudSun,
  Frown,
  Smile,
  Meh,
  Heart,
  Star,
  Plus,
} from 'lucide-react'
import type { Mood } from '@/types'

const moodOptions: { value: Mood; label: string; icon: typeof Smile; color: string }[] = [
  { value: 'great', label: 'Super', icon: Star, color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/30' },
  { value: 'good', label: 'Gut', icon: Smile, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/30' },
  { value: 'okay', label: 'Okay', icon: Meh, color: 'text-slate-500 bg-slate-50 dark:bg-slate-800' },
  { value: 'bad', label: 'Nicht gut', icon: Frown, color: 'text-orange-500 bg-orange-50 dark:bg-orange-900/30' },
  { value: 'terrible', label: 'Schlecht', icon: CloudRain, color: 'text-rose-500 bg-rose-50 dark:bg-rose-900/30' },
]

export function DailyJournal() {
  const { journals, addJournal, updateJournal, getJournalByDate, gratitudeEntries, addGratitudeEntry } = useJournalStore()
  const { addNotification } = useUIStore()
  const { addPoints } = useGamificationStore()
  
  const [content, setContent] = useState('')
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null)
  const [highlight, setHighlight] = useState('')
  const [gratitude, setGratitude] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  
  const today = new Date()
  const todayJournal = getJournalByDate(today)

  const handleSave = async () => {
    setIsSaving(true)
    
    const journalData = {
      id: todayJournal?.id || `journal-${Date.now()}`,
      userId: 'default-user',
      date: today,
      type: 'daily' as const,
      content,
      mood: selectedMood,
      moodScore: selectedMood ? moodOptions.findIndex(m => m.value === selectedMood) + 1 : null,
      highlight: highlight || null,
      highlightType: 'achievement',
      createdAt: todayJournal?.createdAt || new Date(),
      updatedAt: new Date(),
    }
    
    if (todayJournal) {
      updateJournal(todayJournal.id, journalData)
    } else {
      addJournal(journalData)
    }
    
    // Add gratitude entries
    if (gratitude.trim()) {
      addGratitudeEntry({
        id: `gratitude-${Date.now()}`,
        userId: 'default-user',
        date: today,
        content: gratitude,
        category: null,
        createdAt: new Date(),
      })
    }
    
    addPoints(20)
    addNotification({
      type: 'success',
      title: 'Journal gespeichert!',
      message: '+20 XP für deine tägliche Reflexion',
    })
    
    setIsSaving(false)
  }

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-violet-500" />
            Tagesjournal
          </CardTitle>
          <Badge variant="outline" className="gap-1">
            <Sun className="w-3 h-3" />
            Heute
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Mood Selection */}
        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
            Wie fühlst du dich heute?
          </label>
          <div className="flex gap-2">
            {moodOptions.map((option) => {
              const Icon = option.icon
              return (
                <motion.button
                  key={option.value}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedMood(option.value)}
                  className={cn(
                    "flex flex-col items-center gap-1 p-2 rounded-lg transition-all",
                    option.color,
                    selectedMood === option.value && "ring-2 ring-offset-2 ring-slate-400"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs">{option.label}</span>
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* Journal Content */}
        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
            Was ist heute passiert?
          </label>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Schreibe deine Gedanken..."
            className="min-h-[150px] resize-none"
          />
        </div>

        {/* Highlight */}
        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
            <Star className="w-4 h-4 inline mr-1 text-amber-500" />
            Highlight des Tages
          </label>
          <Textarea
            value={highlight}
            onChange={(e) => setHighlight(e.target.value)}
            placeholder="Was war das Beste heute?"
            className="min-h-[60px] resize-none"
          />
        </div>

        {/* Gratitude */}
        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
            <Heart className="w-4 h-4 inline mr-1 text-rose-500" />
            Wofür bist du dankbar?
          </label>
          <div className="flex gap-2">
            <Textarea
              value={gratitude}
              onChange={(e) => setGratitude(e.target.value)}
              placeholder="Ich bin dankbar für..."
              className="min-h-[60px] resize-none flex-1"
            />
          </div>
        </div>

        {/* AI Summary Button */}
        <Button variant="outline" className="w-full gap-2">
          <Sparkles className="w-4 h-4" />
          KI-Zusammenfassung generieren
        </Button>

        {/* Save Button */}
        <Button
          onClick={handleSave}
          disabled={isSaving || (!content && !selectedMood && !highlight && !gratitude)}
          className="w-full gap-2 bg-violet-500 hover:bg-violet-600 text-white"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Speichere...' : 'Journal speichern'}
        </Button>
      </CardContent>
    </Card>
  )
}
