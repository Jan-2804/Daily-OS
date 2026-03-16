'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Quote, RefreshCw, Sparkles, Heart, Flame, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

const motivationalQuotes = [
  { text: "Der beste Zeitpunkt, einen Baum zu pflanzen, war vor 20 Jahren. Der zweitbeste Zeitpunkt ist jetzt.", author: "Chinesisches Sprichwort", icon: Sparkles },
  { text: "Erfolg ist nicht final, Scheitern ist nicht fatal: Es ist der Mut weiterzumachen, der zählt.", author: "Winston Churchill", icon: Flame },
  { text: "Der Weg zum Erfolg beginnt mit dem Entschluss, es zu versuchen.", author: "Unbekannt", icon: Zap },
  { text: "Jede Reise beginnt mit einem einzigen Schritt.", author: "Lao Tzu", icon: Heart },
  { text: "Du bist nie zu alt, um das zu werden, was du hättest sein können.", author: "George Eliot", icon: Sparkles },
  { text: "Der einzige Weg, großartige Arbeit zu leisten, ist zu lieben, was du tust.", author: "Steve Jobs", icon: Heart },
  { text: "Glaube an dich selbst und alles ist möglich.", author: "Unbekannt", icon: Flame },
  { text: "Kleine Schritte führen zu großen Ergebnissen.", author: "Unbekannt", icon: Zap },
  { text: "Heute ist der erste Tag vom Rest deines Lebens.", author: "Unbekannt", icon: Sparkles },
  { text: "Träume nicht dein Leben, lebe deinen Traum.", author: "Unbekannt", icon: Flame },
  { text: "Schwierigkeiten sind Chancen in Arbeitskleidung.", author: "Henry Ford", icon: Zap },
  { text: "Der Erfolg gehört denen, die zu spät kommen, aber schneller laufen.", author: "Walter Ludin", icon: Heart },
  { text: "Tu was du kannst, mit dem was du hast, wo du bist.", author: "Theodore Roosevelt", icon: Sparkles },
  { text: "Jeder Tag ist eine neue Chance, das zu tun, was dich glücklich macht.", author: "Unbekannt", icon: Heart },
  { text: "Deine einzige Grenze ist dein Verstand.", author: "Unbekannt", icon: Flame },
]

const gradientColors = [
  'from-emerald-500 to-teal-500',
  'from-violet-500 to-purple-500',
  'from-amber-500 to-orange-500',
  'from-cyan-500 to-blue-500',
  'from-rose-500 to-pink-500',
]

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

export function MotivationalQuote() {
  const [quote, setQuote] = useState(() => getRandomItem(motivationalQuotes))
  const [gradient, setGradient] = useState(() => getRandomItem(gradientColors))
  const [isAnimating, setIsAnimating] = useState(false)

  const getRandomQuote = () => {
    setIsAnimating(true)
    setTimeout(() => {
      setQuote(getRandomItem(motivationalQuotes))
      setGradient(getRandomItem(gradientColors))
      setIsAnimating(false)
    }, 300)
  }

  const IconComponent = quote.icon

  return (
    <Card className="border-0 shadow-lg overflow-hidden">
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-10", gradient)} />
      <CardContent className="p-4 relative">
        <div className="flex items-start gap-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className={cn(
              "w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0",
              gradient
            )}
          >
            <Quote className="w-5 h-5 text-white" />
          </motion.div>
          
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={quote.text}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: isAnimating ? 0 : 1, y: isAnimating ? -10 : 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <p className="text-sm text-slate-700 dark:text-slate-300 italic mb-2">
                  "{quote.text}"
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  — {quote.author}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={getRandomQuote}
            className="flex-shrink-0"
          >
            <RefreshCw className={cn("w-4 h-4", isAnimating && "animate-spin")} />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
