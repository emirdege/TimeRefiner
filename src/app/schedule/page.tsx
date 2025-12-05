'use client'

import { useState, useEffect } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import Button from '@/components/ui/Button'

interface ScheduleItem {
  time: string
  activity: string
  duration: number
  category: string
}

interface Schedule {
  id: string
  schedule: ScheduleItem[]
  goals: string[]
  createdAt: string
}

export default function SchedulePage() {
  const { t, language } = useLanguage()
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [goals, setGoals] = useState<string>('')

  useEffect(() => {
    fetchSchedule()
  }, [])

  const fetchSchedule = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/ai/schedule')
      if (response.ok) {
        const data = await response.json()
        setSchedule(data)
      }
    } catch (error) {
      console.error('Error fetching schedule:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const generateSchedule = async () => {
    setIsGenerating(true)
    try {
      const goalsArray = goals
        .split('\n')
        .map((g) => g.trim())
        .filter((g) => g)

      const response = await fetch('/api/ai/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goals: goalsArray,
          preferences: {},
          language,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setSchedule(data)
      }
    } catch (error) {
      console.error('Error generating schedule:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const getTimeOfDay = (time: string) => {
    const hour = parseInt(time.split(':')[0])
    if (hour >= 5 && hour < 12) return 'morning'
    if (hour >= 12 && hour < 17) return 'afternoon'
    if (hour >= 17 && hour < 21) return 'evening'
    return 'night'
  }

  const timeOfDayLabels: Record<string, string> = {
    morning: t.schedule.morning,
    afternoon: t.schedule.afternoon,
    evening: t.schedule.evening,
    night: t.schedule.night,
  }

  const timeOfDayColors: Record<string, string> = {
    morning: 'bg-yellow-50 border-yellow-200',
    afternoon: 'bg-blue-50 border-blue-200',
    evening: 'bg-orange-50 border-orange-200',
    night: 'bg-indigo-50 border-indigo-200',
  }

  const groupScheduleByTimeOfDay = (items: ScheduleItem[]) => {
    const groups: Record<string, ScheduleItem[]> = {
      morning: [],
      afternoon: [],
      evening: [],
      night: [],
    }

    items.forEach((item) => {
      const timeOfDay = getTimeOfDay(item.time)
      groups[timeOfDay].push(item)
    })

    return groups
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t.schedule.title}</h1>
        <p className="text-gray-500 mt-1">{t.schedule.basedOnGoals}</p>
      </div>

      {/* Goals Input */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>
            {language === 'tr' ? 'Hedefleriniz' : 'Your Goals'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <textarea
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            placeholder={
              language === 'tr'
                ? 'Her satıra bir hedef yazın...\nÖrnek:\n- Daha fazla kitap okumak\n- Günde 1 saat egzersiz yapmak'
                : 'Enter one goal per line...\nExample:\n- Read more books\n- Exercise 1 hour daily'
            }
            className="w-full px-4 py-3 rounded-xl border border-gray-200 resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary min-h-[100px]"
          />
          <div className="mt-4 flex justify-end">
            <Button onClick={generateSchedule} isLoading={isGenerating}>
              {isGenerating ? t.schedule.generating : t.schedule.generate}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Schedule Display */}
      {isLoading ? (
        <Card className="animate-pulse">
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-16 h-6 bg-gray-200 rounded" />
                  <div className="flex-1 h-6 bg-gray-200 rounded" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : !schedule ? (
        <Card>
          <CardContent>
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <CalendarIcon className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">{t.schedule.noSchedule}</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.schedule.yourIdealDay}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500 mb-4">
                {language === 'tr' ? 'Oluşturulma tarihi: ' : 'Created: '}
                {new Date(schedule.createdAt).toLocaleDateString(
                  language === 'tr' ? 'tr-TR' : 'en-US'
                )}
              </p>

              {Object.entries(groupScheduleByTimeOfDay(schedule.schedule)).map(
                ([timeOfDay, items]) =>
                  items.length > 0 && (
                    <div key={timeOfDay} className="mb-6 last:mb-0">
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">
                        {timeOfDayLabels[timeOfDay]}
                      </h3>
                      <div className="space-y-2">
                        {items.map((item, index) => (
                          <div
                            key={index}
                            className={`flex items-center gap-4 p-3 rounded-lg border ${timeOfDayColors[timeOfDay]}`}
                          >
                            <span className="text-sm font-mono text-gray-600 w-14">
                              {item.time}
                            </span>
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">
                                {item.activity}
                              </p>
                              <p className="text-sm text-gray-500">
                                {item.duration}{' '}
                                {language === 'tr' ? 'dakika' : 'minutes'}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  )
}
