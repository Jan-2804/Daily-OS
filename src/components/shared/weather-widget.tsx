'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Sun, Cloud, CloudRain, CloudSnow, Wind, Droplets, Thermometer, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'

interface WeatherData {
  temp: number
  condition: 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy'
  humidity: number
  location: string
}

// Simulierte Wetterdaten (in einer echten App würde hier eine API stehen)
const getWeatherData = (): WeatherData => {
  const conditions: WeatherData['condition'][] = ['sunny', 'cloudy', 'rainy', 'snowy', 'windy']
  return {
    temp: Math.floor(Math.random() * 25) + 5,
    condition: conditions[Math.floor(Math.random() * conditions.length)],
    humidity: Math.floor(Math.random() * 60) + 30,
    location: 'Berlin',
  }
}

const weatherIcons = {
  sunny: { icon: Sun, color: 'text-amber-500', bg: 'from-amber-400 to-orange-500' },
  cloudy: { icon: Cloud, color: 'text-slate-400', bg: 'from-slate-400 to-slate-500' },
  rainy: { icon: CloudRain, color: 'text-cyan-500', bg: 'from-cyan-400 to-blue-500' },
  snowy: { icon: CloudSnow, color: 'text-sky-300', bg: 'from-sky-300 to-slate-400' },
  windy: { icon: Wind, color: 'text-teal-500', bg: 'from-teal-400 to-cyan-500' },
}

const weatherTips = {
  sunny: 'Perfektes Wetter für einen Spaziergang zwischen den Aufgaben! ☀️',
  cloudy: 'Guter Tag für fokussierte Arbeit am Schreibtisch. ☁️',
  rainy: 'Regen draußen, Fokus drinnen - perfekte Produktivitätsbedingungen! 🌧️',
  snowy: 'Gemütlich bleiben und Aufgaben abhaken! ❄️',
  windy: 'Lass dich von diesem Wind zu neuen Höhenflügen tragen! 💨',
}

export function WeatherWidget() {
  // Initialize with random weather data
  const [weather] = useState<WeatherData>(() => getWeatherData())
  const [time, setTime] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date())
    }, 60000) // Jede Minute aktualisieren

    return () => clearInterval(timer)
  }, [])

  const weatherStyle = weatherIcons[weather.condition]
  const WeatherIcon = weatherStyle.icon

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
  }

  return (
    <Card className="border-0 shadow-lg overflow-hidden">
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-20", weatherStyle.bg)} />
      <CardContent className="p-4 relative">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <MapPin className="w-3 h-3" />
              <span className="text-xs">{weather.location}</span>
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">
              {weather.temp}°C
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {formatDate(time)}
            </p>
          </div>
          
          <motion.div
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            className={cn(
              "w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center",
              weatherStyle.bg
            )}
          >
            <WeatherIcon className="w-8 h-8 text-white" />
          </motion.div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <Droplets className="w-3 h-3" />
            <span>{weather.humidity}%</span>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatTime(time)}
            </span>
          </div>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-3 text-xs text-slate-600 dark:text-slate-400 italic"
        >
          {weatherTips[weather.condition]}
        </motion.p>
      </CardContent>
    </Card>
  )
}
