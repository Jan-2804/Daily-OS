'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import {
  Clock,
  GripVertical,
  Edit3,
  Trash2,
  Check,
  AlertCircle,
  Repeat,
  Bell,
} from 'lucide-react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'
import type { ScheduleEntry, ScheduleCategory } from '@/stores/schedule-store'
import { CATEGORY_LABELS, useScheduleStore } from '@/stores/schedule-store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface TimeBlockProps {
  entry: ScheduleEntry
  onClick?: () => void
  onEdit?: () => void
  onDelete?: () => void
  showDetails?: boolean
  isDragging?: boolean
  style?: React.CSSProperties
  className?: string
}

export function TimeBlock({
  entry,
  onClick,
  onEdit,
  onDelete,
  showDetails = false,
  isDragging = false,
  style,
  className,
}: TimeBlockProps) {
  const [isHovered, setIsHovered] = useState(false)
  const completeEntry = useScheduleStore((s) => s.completeEntry)
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging: isActualDragging,
  } = useDraggable({
    id: entry.id,
    data: {
      type: 'time-block',
      entry,
    },
  })
  
  const dragStyle = transform
    ? {
        transform: CSS.Translate.toString(transform),
        zIndex: isActualDragging ? 50 : undefined,
      }
    : undefined
  
  // Calculate block height based on duration (60px per hour)
  const durationMinutes = entry.duration
  const blockHeight = Math.max((durationMinutes / 60) * 60, 30)
  
  // Parse time for display
  const startTime = entry.startTime
  const endTime = entry.endTime
  
  const handleComplete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    completeEntry(entry.id)
  }, [completeEntry, entry.id])
  
  const handleEdit = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    onEdit?.()
  }, [onEdit])
  
  const handleDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    onDelete?.()
  }, [onDelete])
  
  // Background color with opacity
  const bgColor = `${entry.color}20`
  const borderColor = entry.color
  const textColor = entry.color
  
  return (
    <motion.div
      ref={setNodeRef}
      style={{
        ...style,
        ...dragStyle,
        height: blockHeight,
        backgroundColor: bgColor,
        borderLeft: `4px solid ${borderColor}`,
      }}
      className={cn(
        'absolute left-1 right-1 rounded-md border border-transparent',
        'cursor-pointer transition-all duration-200',
        'group overflow-hidden',
        isActualDragging && 'shadow-lg opacity-90 scale-[1.02]',
        entry.isCompleted && 'opacity-60',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ scale: 1.01 }}
      layout
    >
      {/* Content */}
      <div className="flex h-full flex-col p-1.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-1">
          <div className="flex-1 min-w-0">
            <p
              className={cn(
                'text-xs font-medium truncate',
                entry.isCompleted && 'line-through'
              )}
              style={{ color: textColor }}
            >
              {entry.title}
            </p>
            {blockHeight >= 50 && (
              <div className="flex items-center gap-1 mt-0.5">
                <Clock className="h-2.5 w-2.5 text-muted-foreground" />
                <span className="text-[10px] text-muted-foreground">
                  {startTime} - {endTime}
                </span>
              </div>
            )}
          </div>
          
          {/* Actions - show on hover */}
          <AnimatePresence>
            {isHovered && !isActualDragging && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-0.5"
              >
                <TooltipProvider>
                  {!entry.isCompleted && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 p-0"
                          onClick={handleComplete}
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <p>Als erledigt markieren</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                  
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 p-0"
                        onClick={handleEdit}
                      >
                        <Edit3 className="h-3 w-3" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <p>Bearbeiten</p>
                    </TooltipContent>
                  </Tooltip>
                  
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 p-0 text-destructive hover:text-destructive"
                        onClick={handleDelete}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <p>Löschen</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Description */}
        {showDetails && entry.description && blockHeight >= 80 && (
          <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">
            {entry.description}
          </p>
        )}
        
        {/* Footer Icons */}
        {blockHeight >= 60 && (
          <div className="flex items-center gap-1 mt-auto pt-1">
            {entry.isRecurring && (
              <Repeat className="h-2.5 w-2.5 text-muted-foreground" />
            )}
            {entry.reminderMinutes && (
              <Bell className="h-2.5 w-2.5 text-muted-foreground" />
            )}
            {entry.taskId && (
              <AlertCircle className="h-2.5 w-2.5 text-muted-foreground" />
            )}
          </div>
        )}
      </div>
      
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute top-0 left-0 right-0 h-4 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: `${borderColor}30` }}
      >
        <GripVertical className="h-3 w-3 mx-auto text-muted-foreground" />
      </div>
      
      {/* Resize Handle - Bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: `${borderColor}20` }}
      />
    </motion.div>
  )
}

// Compact version for week view
export function TimeBlockCompact({
  entry,
  onClick,
  className,
}: {
  entry: ScheduleEntry
  onClick?: () => void
  className?: string
}) {
  return (
    <motion.button
      className={cn(
        'w-full text-left px-2 py-1 rounded text-xs truncate',
        'border-l-2 transition-all duration-200',
        'hover:scale-[1.02]',
        entry.isCompleted && 'opacity-60'
      )}
      style={{
        backgroundColor: `${entry.color}20`,
        borderLeftColor: entry.color,
      }}
      onClick={onClick}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ scale: 1.02 }}
    >
      <span className={cn(entry.isCompleted && 'line-through')}>
        {entry.title}
      </span>
      <span className="text-muted-foreground ml-1">
        {entry.startTime}
      </span>
    </motion.button>
  )
}

// Ghost block for dragging preview
export function TimeBlockGhost({
  entry,
  style,
}: {
  entry: ScheduleEntry
  style?: React.CSSProperties
}) {
  const blockHeight = Math.max((entry.duration / 60) * 60, 30)
  
  return (
    <div
      className={cn(
        'rounded-md border-2 border-dashed',
        'flex items-center justify-center'
      )}
      style={{
        ...style,
        height: blockHeight,
        backgroundColor: `${entry.color}10`,
        borderColor: entry.color,
      }}
    >
      <p className="text-xs font-medium" style={{ color: entry.color }}>
        {entry.title}
      </p>
    </div>
  )
}

export default TimeBlock
