'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import {
  BookOpen,
  Sparkles,
  FileText,
  Download,
  Copy,
  Check,
  Plus,
  Star,
  Clock,
  GraduationCap,
  Beaker,
  Calculator,
  Globe,
  Palette,
  Music,
  Dumbbell,
  Trash2,
  Edit,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'

interface StudyNote {
  id: string
  title: string
  subject: string
  content: string
  createdAt: Date
  favorite: boolean
}

interface Subject {
  id: string
  name: string
  icon: React.ReactNode
  color: string
}

const subjects: Subject[] = [
  { id: 'mathe', name: 'Mathematik', icon: <Calculator className="w-5 h-5" />, color: 'from-violet-500 to-purple-500' },
  { id: 'deutsch', name: 'Deutsch', icon: <BookOpen className="w-5 h-5" />, color: 'from-amber-500 to-orange-500' },
  { id: 'englisch', name: 'Englisch', icon: <Globe className="w-5 h-5" />, color: 'from-cyan-500 to-blue-500' },
  { id: 'physik', name: 'Physik', icon: <Beaker className="w-5 h-5" />, color: 'from-emerald-500 to-teal-500' },
  { id: 'chemie', name: 'Chemie', icon: <Beaker className="w-5 h-5" />, color: 'from-rose-500 to-pink-500' },
  { id: 'biologie', name: 'Biologie', icon: <GraduationCap className="w-5 h-5" />, color: 'from-lime-500 to-green-500' },
  { id: 'geschichte', name: 'Geschichte', icon: <BookOpen className="w-5 h-5" />, color: 'from-amber-600 to-yellow-500' },
  { id: 'kunst', name: 'Kunst', icon: <Palette className="w-5 h-5" />, color: 'from-fuchsia-500 to-purple-500' },
  { id: 'musik', name: 'Musik', icon: <Music className="w-5 h-5" />, color: 'from-indigo-500 to-violet-500' },
  { id: 'sport', name: 'Sport', icon: <Dumbbell className="w-5 h-5" />, color: 'from-orange-500 to-red-500' },
]

const noteTypes = [
  { id: 'summary', label: 'Zusammenfassung', description: 'Kompakte Übersicht eines Themas' },
  { id: 'formulas', label: 'Formelsammlung', description: 'Wichtige Formeln und Gleichungen' },
  { id: 'definitions', label: 'Definitionen', description: 'Begriffe und Erklärungen' },
  { id: 'vocabulary', label: 'Vokabeln', description: 'Wortschatz und Übersetzungen' },
  { id: 'flashcards', label: 'Karteikarten', description: 'Für effektives Lernen' },
  { id: 'mindmap', label: 'Mindmap', description: 'Strukturierte Übersicht' },
]

export default function LernenPage() {
  const [activeTab, setActiveTab] = useState('generator')
  const [topic, setTopic] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedType, setSelectedType] = useState('summary')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedNote, setGeneratedNote] = useState('')
  const [copied, setCopied] = useState(false)
  
  const [savedNotes, setSavedNotes] = useState<StudyNote[]>([
    {
      id: '1',
      title: 'Quadratische Gleichungen',
      subject: 'mathe',
      content: '## Quadratische Gleichungen\n\n### Allgemeine Form\n`ax² + bx + c = 0`\n\n### Lösungsformel\n`x = (-b ± √(b²-4ac)) / 2a`',
      createdAt: new Date(Date.now() - 86400000),
      favorite: true,
    },
    {
      id: '2',
      title: 'Französische Revolution',
      subject: 'geschichte',
      content: '## Französische Revolution (1789-1799)\n\n### Ursachen\n- Soziale Ungleichheit\n- Wirtschaftliche Krise\n- Aufklärungsideen',
      createdAt: new Date(Date.now() - 172800000),
      favorite: false,
    },
  ])

  const generateNote = async () => {
    if (!topic.trim() || !selectedSubject) return
    
    setIsGenerating(true)
    
    // Simulierte Generierung
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const subject = subjects.find(s => s.id === selectedSubject)
    const type = noteTypes.find(t => t.id === selectedType)
    
    let content = ''
    
    if (selectedType === 'summary') {
      content = `## ${topic}\n\n### Grundlagen\n\n` +
        `**Definition:** ${topic} ist ein wichtiges Konzept im Fach ${subject?.name}.\n\n` +
        `### Wichtige Punkte\n\n` +
        `1. **Kernkonzept A** - Erklärung und Bedeutung\n` +
        `2. **Kernkonzept B** - Zusammenhang zum Thema\n` +
        `3. **Kernkonzept C** - Anwendungsbereiche\n\n` +
        `### Zusammenfassung\n\n` +
        `Die wichtigsten Punkte zu ${topic}:\n` +
        `- Punkt 1: Erklärung\n` +
        `- Punkt 2: Erklärung\n` +
        `- Punkt 3: Erklärung\n\n` +
        `### Tipps zum Lernen\n\n` +
        `💡 Verknüpfe das Wissen mit praktischen Beispielen!`
    } else if (selectedType === 'formulas') {
      content = `## Formelsammlung: ${topic}\n\n` +
        `### Wichtige Formeln\n\n` +
        `| Formel | Erklärung |\n` +
        `|--------|----------|\n` +
        `| **F₁** | Beschreibung der ersten Formel |\n` +
        `| **F₂** | Beschreibung der zweiten Formel |\n` +
        `| **F₃** | Beschreibung der dritten Formel |\n\n` +
        `### Einheiten\n\n` +
        `- Einheit 1: Beschreibung\n` +
        `- Einheit 2: Beschreibung\n\n` +
        `### Anwendungshinweise\n\n` +
        `⚠️ Achte auf die richtigen Einheiten!`
    } else if (selectedType === 'definitions') {
      content = `## Definitionen: ${topic}\n\n` +
        `### Wichtige Begriffe\n\n` +
        `**Begriff 1**\n` +
        `> Definition und Erklärung des ersten Begriffs.\n\n` +
        `**Begriff 2**\n` +
        `> Definition und Erklärung des zweiten Begriffs.\n\n` +
        `**Begriff 3**\n` +
        `> Definition und Erklärung des dritten Begriffs.\n\n` +
        `### Zusammenhänge\n\n` +
        `Die Begriffe stehen in folgendem Zusammenhang...`
    } else if (selectedType === 'vocabulary') {
      content = `## Vokabeln: ${topic}\n\n` +
        `### Wortschatz\n\n` +
        `| Begriff | Übersetzung | Beispiel |\n` +
        `|---------|-------------|----------|\n` +
        `| Word 1 | Übersetzung 1 | Beispielsatz 1 |\n` +
        `| Word 2 | Übersetzung 2 | Beispielsatz 2 |\n` +
        `| Word 3 | Übersetzung 3 | Beispielsatz 3 |\n\n` +
        `### Redewendungen\n\n` +
        `- Redewendung 1: Bedeutung\n` +
        `- Redewendung 2: Bedeutung`
    } else {
      content = `## ${topic}\n\nGenerierter Lernzettel für das Fach ${subject?.name}.\n\n` +
        `Typ: ${type?.label}\n\n` +
        `Inhalt wird basierend auf deinen Anforderungen generiert...`
    }
    
    setGeneratedNote(content)
    setIsGenerating(false)
  }

  const saveNote = () => {
    if (!generatedNote || !topic || !selectedSubject) return
    
    const newNote: StudyNote = {
      id: `note-${Date.now()}`,
      title: topic,
      subject: selectedSubject,
      content: generatedNote,
      createdAt: new Date(),
      favorite: false,
    }
    
    setSavedNotes(prev => [newNote, ...prev])
    setGeneratedNote('')
    setTopic('')
    setActiveTab('notes')
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedNote)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const deleteNote = (id: string) => {
    setSavedNotes(prev => prev.filter(n => n.id !== id))
  }

  const toggleFavorite = (id: string) => {
    setSavedNotes(prev => prev.map(n => 
      n.id === id ? { ...n, favorite: !n.favorite } : n
    ))
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 md:pl-[280px]">
      <main className="p-4 md:p-6 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                📚 Lernen
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Lernzettel erstellen und Wissen organisieren
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-amber-500">{savedNotes.length}</p>
              <p className="text-xs text-slate-500">Lernzettel</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-rose-500">{savedNotes.filter(n => n.favorite).length}</p>
              <p className="text-xs text-slate-500">Favoriten</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-emerald-500">{subjects.length}</p>
              <p className="text-xs text-slate-500">Fächer</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="generator" className="gap-2">
              <Sparkles className="w-4 h-4" />
              Generator
            </TabsTrigger>
            <TabsTrigger value="notes" className="gap-2">
              <FileText className="w-4 h-4" />
              Meine Zettel
            </TabsTrigger>
          </TabsList>

          {/* Generator Tab */}
          <TabsContent value="generator">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Input Section */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    Lernzettel erstellen
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Topic Input */}
                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                      Thema / Titel
                    </label>
                    <Input
                      placeholder="z.B. Quadratische Gleichungen, Französische Revolution"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                    />
                  </div>

                  {/* Subject Selection */}
                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                      Fach
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {subjects.slice(0, 10).map((subject) => (
                        <button
                          key={subject.id}
                          onClick={() => setSelectedSubject(subject.id)}
                          className={cn(
                            "p-2 rounded-lg flex flex-col items-center gap-1 transition-all",
                            selectedSubject === subject.id
                              ? `bg-gradient-to-br ${subject.color} text-white`
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                          )}
                        >
                          {subject.icon}
                          <span className="text-[10px]">{subject.name.slice(0, 4)}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Type Selection */}
                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                      Art des Lernzettels
                    </label>
                    <Select value={selectedType} onValueChange={setSelectedType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {noteTypes.map((type) => (
                          <SelectItem key={type.id} value={type.id}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Generate Button */}
                  <Button
                    onClick={generateNote}
                    disabled={!topic.trim() || !selectedSubject || isGenerating}
                    className="w-full gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                  >
                    {isGenerating ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        >
                          <Sparkles className="w-4 h-4" />
                        </motion.div>
                        Generiere...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Lernzettel generieren
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Preview Section */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-emerald-500" />
                      Vorschau
                    </CardTitle>
                    {generatedNote && (
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={copyToClipboard}>
                          {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {generatedNote ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="prose prose-sm dark:prose-invert max-w-none"
                    >
                      <ReactMarkdown>{generatedNote}</ReactMarkdown>
                      <Button onClick={saveNote} className="mt-4 gap-2 bg-emerald-500 hover:bg-emerald-600 text-white">
                        <Check className="w-4 h-4" />
                        Speichern
                      </Button>
                    </motion.div>
                  ) : (
                    <div className="text-center py-12 text-slate-400">
                      <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Generiere einen Lernzettel, um ihn hier zu sehen</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Notes Tab */}
          <TabsContent value="notes">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {savedNotes.map((note, index) => {
                  const subject = subjects.find(s => s.id === note.subject)
                  return (
                    <motion.div
                      key={note.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className={cn(
                              "w-10 h-10 rounded-lg bg-gradient-to-br flex items-center justify-center",
                              subject?.color || 'from-slate-500 to-slate-600'
                            )}>
                              {subject?.icon || <BookOpen className="w-5 h-5 text-white" />}
                            </div>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => toggleFavorite(note.id)}
                              >
                                <Star className={cn(
                                  "w-4 h-4",
                                  note.favorite ? "fill-amber-400 text-amber-400" : "text-slate-400"
                                )} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteNote(note.id)}
                              >
                                <Trash2 className="w-4 h-4 text-slate-400 hover:text-rose-500" />
                              </Button>
                            </div>
                          </div>
                          <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                            {note.title}
                          </h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                            {subject?.name}
                          </p>
                          <div className="flex items-center justify-between text-xs text-slate-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {note.createdAt.toLocaleDateString('de-DE')}
                            </span>
                            <Badge variant="secondary" className="text-xs">
                              Lernzettel
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
              
              {savedNotes.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <p className="text-slate-500">Noch keine Lernzettel vorhanden</p>
                  <Button
                    onClick={() => setActiveTab('generator')}
                    className="mt-4 gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Ersten Zettel erstellen
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
