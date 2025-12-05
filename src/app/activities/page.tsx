'use client'

import { useState, useEffect, useCallback } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { Activity, Category } from '@/types/models'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import ActivityInput from '@/components/activities/ActivityInput'
import ActivityList from '@/components/activities/ActivityList'
import ActivityEditModal from '@/components/activities/ActivityEditModal'
import { formatDate } from '@/lib/utils'

interface ParsedActivity {
  description: string
  duration: number
  category: string
}

export default function ActivitiesPage() {
  const { t, language } = useLanguage()
  const [activities, setActivities] = useState<Activity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null)
  const [selectedDate, setSelectedDate] = useState(new Date())

  const fetchActivities = useCallback(async () => {
    setIsLoading(true)
    try {
      const dateStr = selectedDate.toISOString().split('T')[0]
      const response = await fetch(`/api/activities?date=${dateStr}`)
      if (response.ok) {
        const data = await response.json()
        setActivities(data)
      }
    } catch (error) {
      console.error('Error fetching activities:', error)
    } finally {
      setIsLoading(false)
    }
  }, [selectedDate])

  useEffect(() => {
    fetchActivities()
  }, [fetchActivities])

  const handleActivitiesParsed = async (parsedActivities: ParsedActivity[]) => {
    setIsSaving(true)
    try {
      for (const activity of parsedActivities) {
        await fetch('/api/activities', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...activity,
            date: selectedDate.toISOString(),
            aiSuggested: true,
          }),
        })
      }
      await fetchActivities()
    } catch (error) {
      console.error('Error saving activities:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (activity: Activity) => {
    setEditingActivity(activity)
  }

  const handleSave = async (activityData: Partial<Activity>) => {
    const url = activityData.id
      ? `/api/activities/${activityData.id}`
      : '/api/activities'
    const method = activityData.id ? 'PUT' : 'POST'

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...activityData,
        date: selectedDate.toISOString(),
      }),
    })

    await fetchActivities()
  }

  const handleDelete = async (id: string) => {
    await fetch(`/api/activities/${id}`, { method: 'DELETE' })
    await fetchActivities()
  }

  const goToDate = (days: number) => {
    const newDate = new Date(selectedDate)
    newDate.setDate(newDate.getDate() + days)
    setSelectedDate(newDate)
  }

  const isToday = selectedDate.toDateString() === new Date().toDateString()

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {t.activities.title}
      </h1>

      {/* Date Selector */}
      <Card className="mb-6">
        <CardContent>
          <div className="flex items-center justify-between">
            <button
              onClick={() => goToDate(-1)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeftIcon className="w-5 h-5 text-gray-600" />
            </button>

            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">
                {isToday ? t.common.today : formatDate(selectedDate, language)}
              </p>
              {!isToday && (
                <button
                  onClick={() => setSelectedDate(new Date())}
                  className="text-sm text-primary hover:underline"
                >
                  {t.common.today}
                </button>
              )}
            </div>

            <button
              onClick={() => goToDate(1)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              disabled={isToday}
            >
              <ChevronRightIcon
                className={`w-5 h-5 ${isToday ? 'text-gray-300' : 'text-gray-600'}`}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Activity Input */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t.activities.description}</CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityInput
            onActivitiesParsed={handleActivitiesParsed}
            isLoading={isSaving}
          />
        </CardContent>
      </Card>

      {/* Activities List */}
      <Card>
        <CardHeader>
          <CardTitle>{t.activities.todayActivities}</CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityList
            activities={activities}
            onEdit={handleEdit}
            onDelete={handleDelete}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <ActivityEditModal
        activity={editingActivity}
        isOpen={editingActivity !== null}
        onClose={() => setEditingActivity(null)}
        onSave={handleSave}
      />
    </div>
  )
}

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  )
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  )
}
