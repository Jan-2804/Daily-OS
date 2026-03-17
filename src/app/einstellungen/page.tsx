'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Settings, 
  User,
  Bell,
  Palette,
  Shield,
  HelpCircle,
  Moon,
  Sun,
  Monitor,
  Check
} from 'lucide-react'
import { Sidebar } from '@/components/dashboard/sidebar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'

const SETTINGS_SECTIONS = [
  { id: 'profile', label: 'Profil', icon: User },
  { id: 'notifications', label: 'Benachrichtigungen', icon: Bell },
  { id: 'appearance', label: 'Aussehen', icon: Palette },
  { id: 'privacy', label: 'Datenschutz', icon: Shield },
  { id: 'help', label: 'Hilfe', icon: HelpCircle },
]

export default function EinstellungenPage() {
  const { theme, setTheme } = useTheme()
  const [activeSection, setActiveSection] = useState('profile')
  const [notifications, setNotifications] = useState({
    push: true,
    email: false,
    sound: true,
    dailyReminder: true,
    habitReminder: true,
  })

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
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                <Settings className="w-6 h-6 text-slate-500" />
              </div>
              Einstellungen
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Passe Daily-OS nach deinen Wünschen an
            </p>
          </motion.div>

          {/* Main Content */}
          <div className="grid gap-6 lg:grid-cols-4">
            {/* Sidebar Navigation */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-1"
            >
              <Card className="border-0 shadow-md">
                <CardContent className="p-2">
                  <nav className="space-y-1">
                    {SETTINGS_SECTIONS.map((section) => {
                      const Icon = section.icon
                      const isActive = activeSection === section.id
                      return (
                        <button
                          key={section.id}
                          onClick={() => setActiveSection(section.id)}
                          className={cn(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left",
                            isActive
                              ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                          )}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="font-medium">{section.label}</span>
                        </button>
                      )
                    })}
                  </nav>
                </CardContent>
              </Card>
            </motion.div>

            {/* Content Area */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-3 space-y-6"
            >
              {/* Profile Section */}
              {activeSection === 'profile' && (
                <Card className="border-0 shadow-md">
                  <CardHeader>
                    <CardTitle>Profil</CardTitle>
                    <CardDescription>Verwalte deine persönlichen Informationen</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-2xl font-bold">
                        DU
                      </div>
                      <div>
                        <Button variant="outline" size="sm">Bild ändern</Button>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="Dein Name" defaultValue="Max Mustermann" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">E-Mail</Label>
                        <Input id="email" type="email" placeholder="deine@email.de" defaultValue="max@example.com" />
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h4 className="font-medium">Statistiken</h4>
                      <div className="grid gap-4 sm:grid-cols-3">
                        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                          <div className="text-2xl font-bold text-emerald-600">Level 15</div>
                          <p className="text-sm text-slate-500">Aktuelles Level</p>
                        </div>
                        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                          <div className="text-2xl font-bold text-amber-600">2,450</div>
                          <p className="text-sm text-slate-500">Gesamtpunkte</p>
                        </div>
                        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                          <div className="text-2xl font-bold text-violet-600">32</div>
                          <p className="text-sm text-slate-500">Tage aktiv</p>
                        </div>
                      </div>
                    </div>

                    <Button className="bg-emerald-500 hover:bg-emerald-600">
                      Änderungen speichern
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Notifications Section */}
              {activeSection === 'notifications' && (
                <Card className="border-0 shadow-md">
                  <CardHeader>
                    <CardTitle>Benachrichtigungen</CardTitle>
                    <CardDescription>Entscheide, wie du benachrichtigt werden möchtest</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Push-Benachrichtigungen</Label>
                          <p className="text-sm text-slate-500">Erhalte Benachrichtigungen im Browser</p>
                        </div>
                        <Switch 
                          checked={notifications.push}
                          onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, push: checked }))}
                        />
                      </div>

                      <Separator />

                      <div className="flex items-center justify-between">
                        <div>
                          <Label>E-Mail-Benachrichtigungen</Label>
                          <p className="text-sm text-slate-500">Wöchentliche Zusammenfassungen per E-Mail</p>
                        </div>
                        <Switch 
                          checked={notifications.email}
                          onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, email: checked }))}
                        />
                      </div>

                      <Separator />

                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Töne</Label>
                          <p className="text-sm text-slate-500">Akustische Benachrichtigungen</p>
                        </div>
                        <Switch 
                          checked={notifications.sound}
                          onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, sound: checked }))}
                        />
                      </div>

                      <Separator />

                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Tägliche Erinnerung</Label>
                          <p className="text-sm text-slate-500">Erinnere mich an meine täglichen Aufgaben</p>
                        </div>
                        <Switch 
                          checked={notifications.dailyReminder}
                          onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, dailyReminder: checked }))}
                        />
                      </div>

                      <Separator />

                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Habit-Erinnerungen</Label>
                          <p className="text-sm text-slate-500">Erinnere mich an meine Habits</p>
                        </div>
                        <Switch 
                          checked={notifications.habitReminder}
                          onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, habitReminder: checked }))}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Appearance Section */}
              {activeSection === 'appearance' && (
                <Card className="border-0 shadow-md">
                  <CardHeader>
                    <CardTitle>Aussehen</CardTitle>
                    <CardDescription>Passe das Erscheinungsbild an</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <Label>Design-Modus</Label>
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          onClick={() => setTheme('light')}
                          className={cn(
                            "p-4 rounded-lg border-2 transition-all",
                            theme === 'light' 
                              ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20"
                              : "border-slate-200 dark:border-slate-700"
                          )}
                        >
                          <Sun className="w-6 h-6 mx-auto mb-2 text-amber-500" />
                          <span className="text-sm font-medium">Hell</span>
                          {theme === 'light' && (
                            <Check className="w-4 h-4 mx-auto mt-2 text-emerald-500" />
                          )}
                        </button>
                        <button
                          onClick={() => setTheme('dark')}
                          className={cn(
                            "p-4 rounded-lg border-2 transition-all",
                            theme === 'dark' 
                              ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20"
                              : "border-slate-200 dark:border-slate-700"
                          )}
                        >
                          <Moon className="w-6 h-6 mx-auto mb-2 text-violet-500" />
                          <span className="text-sm font-medium">Dunkel</span>
                          {theme === 'dark' && (
                            <Check className="w-4 h-4 mx-auto mt-2 text-emerald-500" />
                          )}
                        </button>
                        <button
                          onClick={() => setTheme('system')}
                          className={cn(
                            "p-4 rounded-lg border-2 transition-all",
                            theme === 'system' 
                              ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20"
                              : "border-slate-200 dark:border-slate-700"
                          )}
                        >
                          <Monitor className="w-6 h-6 mx-auto mb-2 text-slate-500" />
                          <span className="text-sm font-medium">System</span>
                          {theme === 'system' && (
                            <Check className="w-4 h-4 mx-auto mt-2 text-emerald-500" />
                          )}
                        </button>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <Label>Akzentfarbe</Label>
                      <div className="flex gap-2">
                        {['emerald', 'violet', 'amber', 'rose', 'cyan'].map((color) => (
                          <button
                            key={color}
                            className={cn(
                              "w-10 h-10 rounded-full",
                              color === 'emerald' && "bg-emerald-500",
                              color === 'violet' && "bg-violet-500",
                              color === 'amber' && "bg-amber-500",
                              color === 'rose' && "bg-rose-500",
                              color === 'cyan' && "bg-cyan-500",
                              "ring-2 ring-offset-2 ring-transparent hover:ring-slate-300"
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Privacy Section */}
              {activeSection === 'privacy' && (
                <Card className="border-0 shadow-md">
                  <CardHeader>
                    <CardTitle>Datenschutz</CardTitle>
                    <CardDescription>Verwalte deine Daten und Privatsphäre</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                      <h4 className="font-medium mb-2">Daten-Speicherung</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Alle deine Daten werden lokal auf diesem Gerät gespeichert. 
                        Es werden keine Daten an externe Server übertragen.
                      </p>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h4 className="font-medium">Daten verwalten</h4>
                      <div className="flex gap-3">
                        <Button variant="outline">Daten exportieren</Button>
                        <Button variant="destructive">Alle Daten löschen</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Help Section */}
              {activeSection === 'help' && (
                <Card className="border-0 shadow-md">
                  <CardHeader>
                    <CardTitle>Hilfe</CardTitle>
                    <CardDescription>Hilfe und Support für Daily-OS</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {[
                        { title: 'Erste Schritte', desc: 'Lerne die Grundlagen von Daily-OS' },
                        { title: 'Features', desc: 'Übersicht aller verfügbaren Funktionen' },
                        { title: 'KI-Assistent', desc: 'Wie du den KI-Assistenten effektiv nutzt' },
                        { title: 'FAQ', desc: 'Häufig gestellte Fragen' },
                      ].map((item, index) => (
                        <button
                          key={index}
                          className="w-full p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <h4 className="font-medium text-slate-900 dark:text-white">{item.title}</h4>
                          <p className="text-sm text-slate-500">{item.desc}</p>
                        </button>
                      ))}
                    </div>

                    <Separator />

                    <div className="text-center text-sm text-slate-500">
                      <p>Daily-OS v1.0.0</p>
                      <p className="mt-1">Made with ❤️ for productivity</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  )
}
