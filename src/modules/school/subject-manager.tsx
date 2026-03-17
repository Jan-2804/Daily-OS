'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  Edit, 
  Trash2, 
  BookOpen,
  User,
  MapPin,
  Clock,
  Palette,
  X
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useSubjectStore, type Subject, type SubjectSchedule } from '@/stores/school-store'
import { cn } from '@/lib/utils'

const SUBJECT_COLORS = [
  { name: 'Violet', value: '#8B5CF6' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Amber', value: '#F59E0B' },
  { name: 'Rose', value: '#F43F5E' },
  { name: 'Cyan', value: '#06B6D4' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Indigo', value: '#6366F1' },
]

const DAY_NAMES = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']

interface SubjectManagerProps {
  className?: string
}

export function SubjectManager({ className }: SubjectManagerProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null)
  
  // Form state
  const [name, setName] = useState('')
  const [color, setColor] = useState(SUBJECT_COLORS[0].value)
  const [teacher, setTeacher] = useState('')
  const [room, setRoom] = useState('')
  const [schedules, setSchedules] = useState<SubjectSchedule[]>([])
  
  const { subjects, addSubject, updateSubject, deleteSubject } = useSubjectStore()

  const resetForm = () => {
    setName('')
    setColor(SUBJECT_COLORS[0].value)
    setTeacher('')
    setRoom('')
    setSchedules([])
    setEditingSubject(null)
  }

  const openCreateDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const openEditDialog = (subject: Subject) => {
    setEditingSubject(subject)
    setName(subject.name)
    setColor(subject.color)
    setTeacher(subject.teacher || '')
    setRoom(subject.room || '')
    setSchedules(subject.schedule || [])
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (!name.trim()) return

    const subjectData: Subject = {
      id: editingSubject?.id || `subject-${Date.now()}`,
      name: name.trim(),
      color,
      icon: null,
      teacher: teacher.trim() || null,
      room: room.trim() || null,
      schedule: schedules,
      createdAt: editingSubject?.createdAt || new Date(),
      updatedAt: new Date(),
    }

    if (editingSubject) {
      updateSubject(editingSubject.id, subjectData)
    } else {
      addSubject(subjectData)
    }

    setIsDialogOpen(false)
    resetForm()
  }

  const handleDelete = (id: string) => {
    if (confirm('Möchtest du dieses Fach wirklich löschen?')) {
      deleteSubject(id)
    }
  }

  const addSchedule = () => {
    setSchedules([
      ...schedules,
      { day: 1, startTime: '08:00', endTime: '09:00' },
    ])
  }

  const updateSchedule = (index: number, updates: Partial<SubjectSchedule>) => {
    const newSchedules = [...schedules]
    newSchedules[index] = { ...newSchedules[index], ...updates }
    setSchedules(newSchedules)
  }

  const removeSchedule = (index: number) => {
    setSchedules(schedules.filter((_, i) => i !== index))
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Fächer-Verwaltung
          </CardTitle>
          <Button size="sm" onClick={openCreateDialog}>
            <Plus className="w-4 h-4 mr-1" />
            Neues Fach
          </Button>
        </CardHeader>
        
        <CardContent>
          {subjects.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                Keine Fächer vorhanden
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                Füge deine Schulfächer hinzu, um Noten und Hausaufgaben zu verwalten.
              </p>
              <Button onClick={openCreateDialog}>
                <Plus className="w-4 h-4 mr-2" />
                Erstes Fach hinzufügen
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence mode="popLayout">
                {subjects.map((subject) => (
                  <motion.div
                    key={subject.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    layout
                  >
                    <Card className="group hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: subject.color }}
                            />
                            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                              {subject.name}
                            </h3>
                          </div>
                          
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => openEditDialog(subject)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-500 hover:text-red-600"
                              onClick={() => handleDelete(subject.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="space-y-2 text-sm">
                          {subject.teacher && (
                            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                              <User className="w-4 h-4" />
                              <span>{subject.teacher}</span>
                            </div>
                          )}
                          
                          {subject.room && (
                            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                              <MapPin className="w-4 h-4" />
                              <span>{subject.room}</span>
                            </div>
                          )}
                          
                          {subject.schedule.length > 0 && (
                            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                              <Clock className="w-4 h-4" />
                              <span>
                                {subject.schedule.length} Stunden pro Woche
                              </span>
                            </div>
                          )}
                        </div>
                        
                        {subject.schedule.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-3">
                            {subject.schedule.map((sch, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {DAY_NAMES[sch.day].slice(0, 2)} {sch.startTime}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingSubject ? 'Fach bearbeiten' : 'Neues Fach'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="z.B. Mathematik"
              />
            </div>

            {/* Color */}
            <div className="space-y-2">
              <Label>Farbe</Label>
              <div className="flex gap-2">
                {SUBJECT_COLORS.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setColor(c.value)}
                    className={cn(
                      'w-8 h-8 rounded-full transition-transform',
                      color === c.value && 'ring-2 ring-offset-2 ring-slate-400 scale-110'
                    )}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            </div>

            {/* Teacher */}
            <div className="space-y-2">
              <Label htmlFor="teacher">Lehrer/in</Label>
              <Input
                id="teacher"
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                placeholder="z.B. Frau Müller"
              />
            </div>

            {/* Room */}
            <div className="space-y-2">
              <Label htmlFor="room">Raum</Label>
              <Input
                id="room"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="z.B. R101"
              />
            </div>

            {/* Schedule */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Stundenplan</Label>
                <Button variant="outline" size="sm" onClick={addSchedule}>
                  <Plus className="w-4 h-4 mr-1" />
                  Stunde hinzufügen
                </Button>
              </div>
              
              <ScrollArea className="h-32">
                <div className="space-y-2">
                  {schedules.map((sch, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <select
                        value={sch.day}
                        onChange={(e) => updateSchedule(index, { day: Number(e.target.value) })}
                        className="flex-1 bg-transparent border-0 text-sm"
                      >
                        {DAY_NAMES.map((day, i) => (
                          <option key={i} value={i}>{day}</option>
                        ))}
                      </select>
                      
                      <Input
                        type="time"
                        value={sch.startTime}
                        onChange={(e) => updateSchedule(index, { startTime: e.target.value })}
                        className="w-24 h-8 text-xs"
                      />
                      
                      <span className="text-xs text-slate-400">-</span>
                      
                      <Input
                        type="time"
                        value={sch.endTime}
                        onChange={(e) => updateSchedule(index, { endTime: e.target.value })}
                        className="w-24 h-8 text-xs"
                      />
                      
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => removeSchedule(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleSave} disabled={!name.trim()}>
              {editingSubject ? 'Speichern' : 'Erstellen'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
