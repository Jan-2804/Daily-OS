'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTaskStore, useGamificationStore, useUIStore } from '@/stores'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Send,
  Sparkles,
  User,
  Bot,
  Plus,
  Calendar,
  BookOpen,
  Lightbulb,
  FileText,
  Clock,
  CheckCircle2,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  actions?: {
    type: 'create_task' | 'create_note' | 'schedule'
    data: Record<string, unknown>
  }[]
}

const quickPrompts = [
  { icon: Plus, label: 'Neue Aufgabe', prompt: 'Erstelle eine neue Aufgabe: ' },
  { icon: Calendar, label: 'Tagesplan', prompt: 'Erstelle mir einen optimalen Tagesplan für heute.' },
  { icon: BookOpen, label: 'Lernzettel', prompt: 'Erstelle einen Lernzettel zum Thema: ' },
  { icon: Lightbulb, label: 'Ideen', prompt: 'Ich brauche Ideen für: ' },
  { icon: FileText, label: 'Zusammenfassung', prompt: 'Fasse meine Aufgaben für heute zusammen.' },
  { icon: Clock, label: 'Priorisieren', prompt: 'Priorisiere meine Aufgaben nach Wichtigkeit.' },
]

export default function KIChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  
  const { tasks, addTask } = useTaskStore()
  const { addPoints } = useGamificationStore()
  const { addNotification } = useUIStore()

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const sendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return
    
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    }
    
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      // Simulierte KI-Antwort (in echter App würde hier die API stehen)
      const response = await generateAIResponse(content, tasks)
      
      const assistantMessage: Message = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
        actions: response.actions,
      }
      
      setMessages(prev => [...prev, assistantMessage])
      addPoints(2)
    } catch (error) {
      console.error('AI Error:', error)
      addNotification({
        type: 'error',
        title: 'Fehler',
        message: 'Die KI konnte nicht antworten. Bitte versuche es erneut.',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const generateAIResponse = async (userInput: string, currentTasks: typeof tasks) => {
    // Simulierte KI-Logik
    const lowerInput = userInput.toLowerCase()
    
    // Aufgabe erstellen
    if (lowerInput.includes('erstelle') && lowerInput.includes('aufgabe')) {
      const title = userInput.replace(/erstelle eine? neue? aufgabe:?\s*/i, '').trim()
      if (title) {
        return {
          message: `✅ Ich habe die Aufgabe **"${title}"** erstellt!\n\nMöchtest du weitere Details hinzufügen wie eine Deadline oder Priorität?`,
          actions: [{ type: 'create_task', data: { title } }]
        }
      }
    }
    
    // Tagesplan
    if (lowerInput.includes('tagesplan')) {
      const pendingTasks = currentTasks.filter(t => !t.completed)
      return {
        message: `## 📅 Dein optimaler Tagesplan\n\n` +
          `### Vormittag (hohe Energie)\n` +
          `- Erledige wichtige und dringende Aufgaben zuerst\n` +
          `${pendingTasks.filter(t => t.priority === 'urgent' || t.priority === 'high').map(t => `- ⭐ ${t.title}`).join('\n') || '- Keine dringenden Aufgaben'}\n\n` +
          `### Nachmittag\n` +
          `- Fokus-Arbeit und tiefere Aufgaben\n` +
          `- Habits erledigen\n\n` +
          `### Abend\n` +
          `- Tagesreflexion\n` +
          `- Vorbereitung für morgen\n\n` +
          `💡 **Tipp:** Starte mit der wichtigsten Aufgabe (Eat the Frog)!`,
        actions: []
      }
    }
    
    // Lernzettel
    if (lowerInput.includes('lernzettel')) {
      const topic = userInput.replace(/erstelle einen lernzettel zum thema:?\s*/i, '').trim()
      return {
        message: `## 📚 Lernzettel: ${topic || 'Allgemein'}\n\n` +
          `### Wichtige Konzepte\n` +
          `- Konzept 1: Definition und Erklärung\n` +
          `- Konzept 2: Anwendungsbereiche\n` +
          `- Konzept 3: Zusammenhänge\n\n` +
          `### Formeln & Definitionen\n` +
          `| Begriff | Erklärung |\n` +
          `|---------|----------|\n` +
          `| Beispiel | Definition |\n\n` +
          `### Zusammenfassung\n` +
          `Die wichtigsten Punkte zum Merken...\n\n` +
          `💡 Möchtest du den Lernzettel speichern oder weiter ausarbeiten?`,
        actions: []
      }
    }
    
    // Zusammenfassung
    if (lowerInput.includes('zusammenfassung') || lowerInput.includes('zusammenfassen')) {
      const pending = currentTasks.filter(t => !t.completed)
      const completed = currentTasks.filter(t => t.completed)
      return {
        message: `## 📊 Aufgaben-Übersicht\n\n` +
          `**Offene Aufgaben:** ${pending.length}\n` +
          `**Erledigt:** ${completed.length}\n\n` +
          `### Prioritäten\n` +
          `- 🔴 Dringend: ${pending.filter(t => t.priority === 'urgent').length}\n` +
          `- 🟠 Hoch: ${pending.filter(t => t.priority === 'high').length}\n` +
          `- 🟡 Mittel: ${pending.filter(t => t.priority === 'medium').length}\n` +
          `- ⚪ Niedrig: ${pending.filter(t => t.priority === 'low').length}\n\n` +
          `💡 Du machst gute Fortschritte! Weiter so! 🎉`,
        actions: []
      }
    }
    
    // Priorisierung
    if (lowerInput.includes('priorisiere') || lowerInput.includes('priorität')) {
      const pending = currentTasks.filter(t => !t.completed)
        .sort((a, b) => {
          const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 }
          return priorityOrder[b.priority] - priorityOrder[a.priority]
        })
      
      return {
        message: `## 🎯 Priorisierte Aufgaben\n\n` +
          `Ich habe deine Aufgaben nach Wichtigkeit sortiert:\n\n` +
          pending.slice(0, 5).map((t, i) => 
            `${i + 1}. ${t.priority === 'urgent' ? '🔴' : t.priority === 'high' ? '🟠' : t.priority === 'medium' ? '🟡' : '⚪'} ${t.title}`
          ).join('\n') +
          (pending.length > 5 ? `\n\n... und ${pending.length - 5} weitere` : '') +
          `\n\n💡 **Empfehlung:** Starte mit Aufgabe 1!`,
        actions: []
      }
    }
    
    // Ideen
    if (lowerInput.includes('idee') || lowerInput.includes('ideen')) {
      const topic = userInput.replace(/ich brauche ideen für:?\s*/i, '').trim()
      return {
        message: `## 💡 Ideen für ${topic || 'dein Projekt'}\n\n` +
          `1. **Start klein** - Zerlege große Ziele in kleine Schritte\n` +
          `2. **Nutze die 2-Minuten-Regel** - Alles unter 2 Minuten sofort erledigen\n` +
          `3. **Time-Blocking** - Feste Zeiten für bestimmte Aufgaben\n` +
          `4. **Wöchentliche Planung** - Jeden Sonntag die Woche planen\n` +
          `5. **Energie-Management** - Wichtige Aufgaben in produktive Phasen legen\n\n` +
          `Welche Idee möchtest du umsetzen? Ich kann dir dabei helfen! 🚀`,
        actions: []
      }
    }
    
    // Standard-Antwort
    return {
      message: `Hallo! 👋 Ich bin dein Daily-OS KI-Assistent.\n\n` +
        `Ich kann dir helfen mit:\n` +
        `- 📝 **Aufgaben erstellen** - "Erstelle eine neue Aufgabe: ..."\n` +
        `- 📅 **Tagesplan erstellen** - "Erstelle mir einen Tagesplan"\n` +
        `- 📚 **Lernzettel generieren** - "Erstelle einen Lernzettel zu: ..."\n` +
        `- 🎯 **Priorisieren** - "Priorisiere meine Aufgaben"\n` +
        `- 📊 **Zusammenfassung** - "Fasse meine Aufgaben zusammen"\n` +
        `- 💡 **Ideen finden** - "Ich brauche Ideen für: ..."\n\n` +
        `Wie kann ich dir heute helfen?`,
      actions: []
    }
  }

  const handleAction = (action: Message['actions'] extends (infer T)[] ? T : never) => {
    if (action.type === 'create_task') {
      const title = action.data.title as string
      addTask({
        id: `task-${Date.now()}`,
        userId: 'default-user',
        title,
        description: null,
        completed: false,
        completedAt: null,
        dueDate: null,
        dueTime: null,
        startDate: null,
        endDate: null,
        duration: null,
        allDay: false,
        priority: 'medium',
        importance: 2,
        categoryId: null,
        category: null,
        folderId: null,
        folder: null,
        status: 'todo',
        isPinned: false,
        isFavorite: false,
        isRecurring: false,
        recurrenceRule: null,
        templateId: null,
        isTemplate: false,
        progress: 0,
        pointsAwarded: 10,
        pointsClaimed: false,
        aiGenerated: true,
        aiSuggestion: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        subtasks: [],
        tags: [],
      })
      addNotification({
        type: 'success',
        title: 'Aufgabe erstellt!',
        message: `"${title}" wurde zur Aufgabenliste hinzugefügt.`,
      })
    }
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 md:pl-[280px]">
      <main className="p-4 md:p-6 pb-24 flex flex-col h-screen">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                KI-Assistent
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Dein intelligenter Helfer für Aufgaben & Schule
              </p>
            </div>
          </div>
        </motion.div>

        {/* Chat Container */}
        <Card className="flex-1 border-0 shadow-lg flex flex-col overflow-hidden">
          <CardContent className="flex-1 flex flex-col p-0">
            {/* Messages */}
            <ScrollArea ref={scrollRef} className="flex-1 p-4">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                    className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mb-6"
                  >
                    <Bot className="w-10 h-10 text-white" />
                  </motion.div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                    Willkommen! 👋
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 max-w-md mb-6">
                    Ich bin dein KI-Assistent. Stelle mir eine Frage oder nutze die Schnellaktionen unten.
                  </p>
                  
                  {/* Quick Prompts Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-w-lg">
                    {quickPrompts.map((qp, index) => {
                      const Icon = qp.icon
                      return (
                        <Button
                          key={index}
                          variant="outline"
                          className="h-auto py-3 flex flex-col gap-1"
                          onClick={() => {
                            setInput(qp.prompt)
                            inputRef.current?.focus()
                          }}
                        >
                          <Icon className="w-4 h-4 text-violet-500" />
                          <span className="text-xs">{qp.label}</span>
                        </Button>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence>
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn(
                          "flex gap-3",
                          message.role === 'user' ? "justify-end" : "justify-start"
                        )}
                      >
                        {message.role === 'assistant' && (
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                            <Bot className="w-4 h-4 text-white" />
                          </div>
                        )}
                        
                        <div className={cn(
                          "max-w-[80%] rounded-2xl px-4 py-3",
                          message.role === 'user'
                            ? "bg-emerald-500 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white"
                        )}>
                          {message.role === 'assistant' ? (
                            <div className="prose prose-sm dark:prose-invert max-w-none">
                              <ReactMarkdown>{message.content}</ReactMarkdown>
                            </div>
                          ) : (
                            <p>{message.content}</p>
                          )}
                          
                          {/* Actions */}
                          {message.actions && message.actions.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                              {message.actions.map((action, i) => (
                                <Button
                                  key={i}
                                  size="sm"
                                  className="gap-2 mr-2"
                                  onClick={() => handleAction(action)}
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  Aufgabe erstellen
                                </Button>
                              ))}
                            </div>
                          )}
                          
                          {/* Copy Button */}
                          {message.role === 'assistant' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="mt-2 h-6 w-6"
                              onClick={() => copyToClipboard(message.content, message.id)}
                            >
                              {copiedId === message.id ? (
                                <Check className="w-3 h-3 text-emerald-500" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </Button>
                          )}
                          
                          <p className="text-xs mt-2 opacity-50">
                            {message.timestamp.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        
                        {message.role === 'user' && (
                          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                      <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl px-4 py-3">
                        <div className="flex items-center gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin text-violet-500" />
                          <span className="text-slate-500">Denkt nach...</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}
            </ScrollArea>
            
            {/* Input */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  sendMessage(input)
                }}
                className="flex gap-2"
              >
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Schreibe eine Nachricht..."
                  className="flex-1"
                  disabled={isLoading}
                />
                <Button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="gap-2 bg-violet-500 hover:bg-violet-600 text-white"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
