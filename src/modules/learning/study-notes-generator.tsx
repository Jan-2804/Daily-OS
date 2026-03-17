'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Sparkles, 
  BookOpen, 
  Calculator, 
  FileText, 
  Layers,
  Lightbulb,
  Brain,
  Loader2,
  Copy,
  Download,
  RefreshCw,
  Save
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useStudyNotesStore, useSubjectStore, type StudyNoteType } from '@/stores/school-store'
import { cn } from '@/lib/utils'

interface StudyNotesGeneratorProps {
  className?: string
  onSuccess?: (note: import('@/stores/school-store').StudyNote) => void
}

const TYPE_OPTIONS: { value: StudyNoteType; label: string; icon: React.ElementType; description: string }[] = [
  { value: 'summary', label: 'Zusammenfassung', icon: FileText, description: 'Kompakte Zusammenfassung eines Themas' },
  { value: 'formulas', label: 'Formelsammlung', icon: Calculator, description: 'Wichtige Formeln und deren Erklärung' },
  { value: 'definitions', label: 'Definitionen', icon: BookOpen, description: 'Wichtige Begriffe und Definitionen' },
  { value: 'flashcards', label: 'Karteikarten', icon: Layers, description: 'Lernkarten zum Ausdrucken' },
  { value: 'mindmap', label: 'Mindmap-Struktur', icon: Lightbulb, description: 'Visuelle Struktur eines Themas' },
  { value: 'notes', label: 'Strukturierte Notizen', icon: Brain, description: 'Detaillierte Lernnotizen' },
]

export function StudyNotesGenerator({ className, onSuccess }: StudyNotesGeneratorProps) {
  const [topic, setTopic] = useState('')
  const [subject, setSubject] = useState('')
  const [type, setType] = useState<StudyNoteType>('summary')
  const [grade, setGrade] = useState('')
  const [additionalInfo, setAdditionalInfo] = useState('')
  const [generatedContent, setGeneratedContent] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const { addNote, notes } = useStudyNotesStore()
  const { subjects } = useSubjectStore()

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Bitte gib ein Thema ein')
      return
    }

    setIsGenerating(true)
    setError(null)
    setGeneratedContent('')

    try {
      const response = await fetch('/api/ai/study-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          subject: subject || 'Allgemein',
          type,
          grade: grade || undefined,
          additionalInfo: additionalInfo.trim() || undefined,
        }),
      })

      const data = await response.json()

      if (data.success && data.data) {
        setGeneratedContent(data.data.content)
      } else {
        setError(data.error || 'Fehler beim Generieren des Lernzettels')
      }
    } catch (err) {
      console.error('Generation error:', err)
      setError('Fehler beim Generieren. Bitte versuche es erneut.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = () => {
    if (!generatedContent || !topic.trim()) return

    const note = {
      id: `note-${Date.now()}`,
      title: topic.trim(),
      subject: subject || 'Allgemein',
      type,
      content: generatedContent,
      topic: topic.trim(),
      grade: grade || undefined,
      isFavorite: false,
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    addNote(note)
    onSuccess?.(note)
    
    // Reset form
    setTopic('')
    setGeneratedContent('')
    setAdditionalInfo('')
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedContent)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleDownload = () => {
    const blob = new Blob([generatedContent], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${topic}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const selectedType = TYPE_OPTIONS.find((t) => t.value === type)

  // Render markdown-like content
  const renderContent = (content: string) => {
    return content.split('\n').map((line, index) => {
      if (line.startsWith('## ')) {
        return <h3 key={index} className="text-lg font-semibold mt-4 mb-2 text-slate-900 dark:text-slate-100">{line.slice(3)}</h3>
      }
      if (line.startsWith('### ')) {
        return <h4 key={index} className="text-base font-semibold mt-3 mb-1 text-slate-800 dark:text-slate-200">{line.slice(4)}</h4>
      }
      if (line.startsWith('- **') && line.includes('**:')) {
        const [term, ...defParts] = line.slice(2).split(':')
        return (
          <div key={index} className="ml-4 mb-1">
            <span className="font-medium text-slate-800 dark:text-slate-200">{term.replace(/\*\*/g, '')}</span>
            <span className="text-slate-600 dark:text-slate-400">:{defParts.join(':')}</span>
          </div>
        )
      }
      if (line.startsWith('- ')) {
        return <li key={index} className="ml-4 text-slate-600 dark:text-slate-400">{line.slice(2)}</li>
      }
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={index} className="font-semibold text-slate-800 dark:text-slate-200">{line.slice(2, -2)}</p>
      }
      if (line.match(/^\d+\./)) {
        return <li key={index} className="ml-4 text-slate-600 dark:text-slate-400 list-decimal">{line.replace(/^\d+\.\s*/, '')}</li>
      }
      if (line.trim()) {
        return <p key={index} className="text-slate-600 dark:text-slate-400 mb-1">{line}</p>
      }
      return null
    })
  }

  return (
    <Card className={cn('h-full', className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-violet-500" />
          Lernzettel-Generator
        </CardTitle>
        <CardDescription>
          Erstelle strukturierte Lernzettel mit KI-Unterstützung
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Topic Input */}
        <div className="space-y-2">
          <Label htmlFor="topic">Thema *</Label>
          <Input
            id="topic"
            placeholder="z.B. Quadratische Gleichungen, Photosynthese..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={isGenerating}
          />
        </div>

        {/* Subject and Grade */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Fach</Label>
            <Select value={subject} onValueChange={setSubject} disabled={isGenerating}>
              <SelectTrigger>
                <SelectValue placeholder="Fach wählen" />
              </SelectTrigger>
              <SelectContent>
                {subjects.length > 0 ? (
                  subjects.map((s) => (
                    <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="Mathe">Mathe</SelectItem>
                    <SelectItem value="Deutsch">Deutsch</SelectItem>
                    <SelectItem value="Englisch">Englisch</SelectItem>
                    <SelectItem value="Physik">Physik</SelectItem>
                    <SelectItem value="Chemie">Chemie</SelectItem>
                    <SelectItem value="Biologie">Biologie</SelectItem>
                    <SelectItem value="Geschichte">Geschichte</SelectItem>
                    <SelectItem value="Erdkunde">Erdkunde</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label>Klasse/Stufe</Label>
            <Select value={grade} onValueChange={setGrade} disabled={isGenerating}>
              <SelectTrigger>
                <SelectValue placeholder="Klasse wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5-6">5.-6. Klasse</SelectItem>
                <SelectItem value="7-8">7.-8. Klasse</SelectItem>
                <SelectItem value="9-10">9.-10. Klasse</SelectItem>
                <SelectItem value="11-12">11.-12. Klasse / Oberstufe</SelectItem>
                <SelectItem value="uni">Universität</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Type Selection */}
        <div className="space-y-2">
          <Label>Typ</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {TYPE_OPTIONS.map((option) => {
              const Icon = option.icon
              return (
                <button
                  key={option.value}
                  onClick={() => setType(option.value)}
                  disabled={isGenerating}
                  className={cn(
                    'p-3 rounded-lg border text-left transition-all',
                    type === option.value
                      ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/30'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  )}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className={cn('w-4 h-4', type === option.value ? 'text-violet-500' : 'text-slate-400')} />
                    <span className={cn('text-sm font-medium', type === option.value && 'text-violet-600 dark:text-violet-400')}>
                      {option.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {option.description}
                  </p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Additional Info */}
        <div className="space-y-2">
          <Label htmlFor="additional">Zusätzliche Informationen (optional)</Label>
          <Textarea
            id="additional"
            placeholder="z.B. Schwerpunkte, spezifische Aspekte, die behandelt werden sollen..."
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            disabled={isGenerating}
            rows={2}
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Generate Button */}
        <Button
          className="w-full"
          onClick={handleGenerate}
          disabled={isGenerating || !topic.trim()}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generiere Lernzettel...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Lernzettel generieren
            </>
          )}
        </Button>

        {/* Generated Content */}
        {generatedContent && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                Generierter Lernzettel
              </h3>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  <Copy className="w-4 h-4 mr-1" />
                  Kopieren
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownload}>
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </Button>
                <Button variant="outline" size="sm" onClick={handleGenerate} disabled={isGenerating}>
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Neu
                </Button>
              </div>
            </div>
            
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-h-96 overflow-y-auto">
              {renderContent(generatedContent)}
            </div>
            
            <Button className="w-full" onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />
              Lernzettel speichern
            </Button>
          </motion.div>
        )}
      </CardContent>
    </Card>
  )
}
