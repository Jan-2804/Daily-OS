'use client'

import { motion } from 'framer-motion'
import { 
  FileText, 
  Star, 
  Clock, 
  MoreVertical,
  Edit,
  Trash2,
  Download,
  Copy,
  BookOpen,
  Calculator,
  Lightbulb,
  Layers,
  Brain
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { StudyNote, StudyNoteType } from '@/stores/school-store'

interface StudyNoteCardProps {
  note: StudyNote
  onEdit?: (note: StudyNote) => void
  onDelete?: (id: string) => void
  onToggleFavorite?: (id: string) => void
  onView?: (note: StudyNote) => void
}

const TYPE_ICONS: Record<StudyNoteType, React.ElementType> = {
  summary: FileText,
  formulas: Calculator,
  definitions: BookOpen,
  flashcards: Layers,
  mindmap: Lightbulb,
  notes: Edit,
}

const TYPE_COLORS: Record<StudyNoteType, string> = {
  summary: 'text-violet-500 bg-violet-50 dark:bg-violet-900/30',
  formulas: 'text-amber-500 bg-amber-50 dark:bg-amber-900/30',
  definitions: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/30',
  flashcards: 'text-cyan-500 bg-cyan-50 dark:bg-cyan-900/30',
  mindmap: 'text-rose-500 bg-rose-50 dark:bg-rose-900/30',
  notes: 'text-slate-500 bg-slate-50 dark:bg-slate-900/30',
}

const TYPE_LABELS: Record<StudyNoteType, string> = {
  summary: 'Zusammenfassung',
  formulas: 'Formeln',
  definitions: 'Definitionen',
  flashcards: 'Karteikarten',
  mindmap: 'Mindmap',
  notes: 'Notizen',
}

export function StudyNoteCard({ 
  note, 
  onEdit, 
  onDelete, 
  onToggleFavorite,
  onView 
}: StudyNoteCardProps) {
  const [showContent, setShowContent] = useState(false)
  
  const TypeIcon = TYPE_ICONS[note.type]
  const typeColor = TYPE_COLORS[note.type]
  
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(note.content)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleDownload = () => {
    const blob = new Blob([note.content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${note.title}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Preview content (first 150 chars)
  const previewContent = note.content.slice(0, 150) + (note.content.length > 150 ? '...' : '')

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      layout
    >
      <Card 
        className={cn(
          'group cursor-pointer transition-all hover:shadow-md',
          note.isFavorite && 'ring-2 ring-amber-400 dark:ring-amber-500'
        )}
        onClick={() => onView?.(note)}
      >
        <CardHeader className="p-4 pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className={cn('p-2 rounded-lg', typeColor)}>
                <TypeIcon className="w-4 h-4" />
              </div>
              
              <div className="flex-1 min-w-0">
                <CardTitle className="text-base font-semibold truncate">
                  {note.title}
                </CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-xs">
                    {note.subject}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {TYPE_LABELS[note.type]}
                  </Badge>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  'h-8 w-8',
                  note.isFavorite && 'text-amber-500'
                )}
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleFavorite?.(note.id)
                }}
              >
                <Star className={cn('w-4 h-4', note.isFavorite && 'fill-current')} />
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit?.(note)}>
                    <Edit className="w-4 h-4 mr-2" />
                    Bearbeiten
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleCopy}>
                    <Copy className="w-4 h-4 mr-2" />
                    Kopieren
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleDownload}>
                    <Download className="w-4 h-4 mr-2" />
                    Exportieren
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="text-red-600 dark:text-red-400"
                    onClick={() => onDelete?.(note.id)}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Löschen
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-4 pt-2">
          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
            {previewContent}
          </p>
          
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Clock className="w-3 h-3" />
              {formatDate(note.createdAt)}
            </div>
            
            {note.tags.length > 0 && (
              <div className="flex gap-1">
                {note.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="outline" className="text-[10px] px-1.5 py-0">
                    {tag}
                  </Badge>
                ))}
                {note.tags.length > 3 && (
                  <span className="text-[10px] text-slate-400">
                    +{note.tags.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// Expanded view for full content
export function StudyNoteExpanded({ note, onClose }: { note: StudyNote; onClose?: () => void }) {
  const TypeIcon = TYPE_ICONS[note.type]
  const typeColor = TYPE_COLORS[note.type]
  
  const renderContent = (content: string) => {
    // Simple markdown rendering
    return content.split('\n').map((line, index) => {
      if (line.startsWith('## ')) {
        return <h3 key={index} className="text-lg font-semibold mt-4 mb-2">{line.slice(3)}</h3>
      }
      if (line.startsWith('### ')) {
        return <h4 key={index} className="text-base font-semibold mt-3 mb-1">{line.slice(4)}</h4>
      }
      if (line.startsWith('- ')) {
        return <li key={index} className="ml-4 text-slate-600 dark:text-slate-400">{line.slice(2)}</li>
      }
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={index} className="font-semibold">{line.slice(2, -2)}</p>
      }
      if (line.trim()) {
        return <p key={index} className="text-slate-600 dark:text-slate-400 mb-1">{line}</p>
      }
      return null
    })
  }

  return (
    <Card className="h-full">
      <CardHeader className="border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={cn('p-2 rounded-lg', typeColor)}>
              <TypeIcon className="w-5 h-5" />
            </div>
            <div>
              <CardTitle>{note.title}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary">{note.subject}</Badge>
                <Badge variant="outline">{TYPE_LABELS[note.type]}</Badge>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6 max-h-[500px] overflow-y-auto">
        <div className="prose prose-sm dark:prose-invert max-w-none">
          {renderContent(note.content)}
        </div>
      </CardContent>
    </Card>
  )
}
