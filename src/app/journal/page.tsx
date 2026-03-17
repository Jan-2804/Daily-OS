'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  BookOpen, 
  Heart,
  Lightbulb,
  FileText,
  Calendar,
  Sparkles
} from 'lucide-react'
import { Sidebar } from '@/components/dashboard/sidebar'
import { DailyJournal, JournalList, GratitudeList, IdeaBoard } from '@/modules/journal'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useJournalStore } from '@/stores'

export default function JournalPage() {
  const { journals, gratitudeEntries, ideas } = useJournalStore()
  const [activeTab, setActiveTab] = useState('today')

  // Statistiken
  const thisMonthJournals = journals.filter(j => {
    const now = new Date()
    const journalDate = new Date(j.date)
    return journalDate.getMonth() === now.getMonth() && 
           journalDate.getFullYear() === now.getFullYear()
  }).length

  const todayGratitude = gratitudeEntries.filter(g => {
    const today = new Date()
    const entryDate = new Date(g.date)
    return entryDate.toDateString() === today.toDateString()
  }).length

  const activeIdeas = ideas.filter(i => i.status !== 'discarded' && i.status !== 'completed').length

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      
      <main className="md:ml-[280px] min-h-screen">
        <div className="p-4 md:p-6 lg:p-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-900/30">
                    <BookOpen className="w-6 h-6 text-rose-500" />
                  </div>
                  Journal
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">
                  Reflektiere, plane und entwickle dich weiter
                </p>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
          >
            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-900/30">
                    <FileText className="w-5 h-5 text-rose-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {journals.length}
                    </p>
                    <p className="text-xs text-slate-500">Einträge</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                    <Calendar className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {thisMonthJournals}
                    </p>
                    <p className="text-xs text-slate-500">Diesen Monat</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-violet-100 dark:bg-violet-900/30">
                    <Heart className="w-5 h-5 text-violet-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {todayGratitude}
                    </p>
                    <p className="text-xs text-slate-500">Dankbar heute</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                    <Lightbulb className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {activeIdeas}
                    </p>
                    <p className="text-xs text-slate-500">Aktive Ideen</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full max-w-lg grid-cols-4">
                <TabsTrigger value="today" className="gap-2">
                  <Sparkles className="w-4 h-4" />
                  Heute
                </TabsTrigger>
                <TabsTrigger value="entries" className="gap-2">
                  <FileText className="w-4 h-4" />
                  Einträge
                </TabsTrigger>
                <TabsTrigger value="gratitude" className="gap-2">
                  <Heart className="w-4 h-4" />
                  Dankbar
                </TabsTrigger>
                <TabsTrigger value="ideas" className="gap-2">
                  <Lightbulb className="w-4 h-4" />
                  Ideen
                </TabsTrigger>
              </TabsList>

              <TabsContent value="today">
                <div className="grid gap-6 lg:grid-cols-2">
                  <DailyJournal />
                  
                  <div className="space-y-6">
                    <Card className="border-0 shadow-md">
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-amber-500" />
                          Tages-Tipp
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          Nimm dir jeden Abend 5 Minuten Zeit, um deinen Tag zu reflektieren. 
                          Schreibe auf, was gut lief, was du verbessern kannst, und wofür du 
                          dankbar bist. Diese einfache Gewohnheit kann dein Wohlbefinden 
                          erheblich steigern.
                        </p>
                      </CardContent>
                    </Card>

                    <GratitudeList compact />
                    <IdeaBoard compact />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="entries">
                <JournalList />
              </TabsContent>

              <TabsContent value="gratitude">
                <GratitudeList />
              </TabsContent>

              <TabsContent value="ideas">
                <IdeaBoard />
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
