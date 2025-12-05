'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { useProfile } from '@/context/ProfileContext'
import { Activity, Category } from '@/types/models'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import SummaryCard from '@/components/dashboard/SummaryCard'
import CategoryPieChart from '@/components/dashboard/CategoryPieChart'
import WeeklyTrendChart from '@/components/dashboard/WeeklyTrendChart'
import { formatDuration, getStartOfWeek, getEndOfWeek } from '@/lib/utils'
import { CATEGORY_COLORS } from '@/lib/constants'

type DateRange = 'today' | 'week' | 'month'

export default function DashboardPage() {
  const { t, language } = useLanguage()
  const { profile, isOnboarded } = useProfile()
  const [activities, setActivities] = useState<Activity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dateRange, setDateRange] = useState<DateRange>('week')

  const fetchActivities = useCallback(async () => {
    setIsLoading(true)
    try {
      const today = new Date()
      let startDate: Date
      let endDate: Date = today

      if (dateRange === 'today') {
        startDate = new Date(today)
        startDate.setHours(0, 0, 0, 0)
      } else if (dateRange === 'week') {
        startDate = getStartOfWeek(today)
        endDate = getEndOfWeek(today)
      } else {
        startDate = new Date(today.getFullYear(), today.getMonth(), 1)
        endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0)
      }

      const response = await fetch(
        `/api/activities?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
      )
      if (response.ok) {
        const data = await response.json()
        setActivities(data)
      }
    } catch (error) {
      console.error('Error fetching activities:', error)
    } finally {
      setIsLoading(false)
    }
  }, [dateRange])

  useEffect(() => {
    fetchActivities()
  }, [fetchActivities])

  // Calculate statistics
  const stats = useMemo(() => {
    const totalDuration = activities.reduce((sum, a) => sum + a.duration, 0)

    const categoryTotals: Record<string, number> = {}
    activities.forEach((a) => {
      categoryTotals[a.category] = (categoryTotals[a.category] || 0) + a.duration
    })

    const categoryData = Object.entries(categoryTotals).map(([category, duration]) => ({
      category: category as Category,
      duration,
      percentage: totalDuration > 0 ? (duration / totalDuration) * 100 : 0,
    }))

    const productiveDuration = categoryTotals[Category.PRODUCTIVE] || 0
    const wastedDuration = categoryTotals[Category.WASTED] || 0
    const productivityScore = totalDuration > 0
      ? Math.round((productiveDuration / totalDuration) * 100)
      : 0

    // Most time spent category
    const mostTimeCategory = categoryData.sort((a, b) => b.duration - a.duration)[0]

    return {
      totalDuration,
      categoryData,
      productiveDuration,
      wastedDuration,
      productivityScore,
      mostTimeCategory,
    }
  }, [activities])

  // Weekly trend data
  const weeklyTrendData = useMemo(() => {
    const dayLabels = language === 'tr'
      ? ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

    const startOfWeek = getStartOfWeek(new Date())
    const data = []

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek)
      date.setDate(date.getDate() + i)
      const dateStr = date.toISOString().split('T')[0]

      const dayActivities = activities.filter((a) => {
        const activityDate = new Date(a.date).toISOString().split('T')[0]
        return activityDate === dateStr
      })

      const dayData: { date: string; dayLabel: string; [key: string]: number | string } = {
        date: dateStr,
        dayLabel: dayLabels[i],
      }

      Object.values(Category).forEach((cat) => {
        dayData[cat] = dayActivities
          .filter((a) => a.category === cat)
          .reduce((sum, a) => sum + a.duration, 0)
      })

      data.push(dayData)
    }

    return data as { date: string; dayLabel: string; [key: string]: number | string }[]
  }, [activities, language])

  const activeCategories = useMemo(() => {
    const cats = new Set(activities.map((a) => a.category as Category))
    return Array.from(cats)
  }, [activities])

  const dateRangeLabels: Record<DateRange, string> = {
    today: t.common.today,
    week: t.common.thisWeek,
    month: t.common.thisMonth,
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t.dashboard.welcome}{profile?.name ? `, ${profile.name}` : ''}!
          </h1>
          <p className="text-gray-500 mt-1">{t.dashboard.summary}</p>
        </div>

        {/* Date Range Selector */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          {(['today', 'week', 'month'] as DateRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                dateRange === range
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {dateRangeLabels[range]}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <SummaryCard
          title={t.dashboard.totalTime}
          value={formatDuration(stats.totalDuration, language)}
          icon={<ClockIcon className="w-6 h-6" />}
          color="#4F8BF9"
        />
        <SummaryCard
          title={t.dashboard.productiveScore}
          value={`${stats.productivityScore}%`}
          subtitle={formatDuration(stats.productiveDuration, language)}
          icon={<ChartIcon className="w-6 h-6" />}
          color="#60D394"
        />
        <SummaryCard
          title={t.dashboard.timeWasted}
          value={formatDuration(stats.wastedDuration, language)}
          icon={<AlertIcon className="w-6 h-6" />}
          color="#F7A440"
        />
        <SummaryCard
          title={t.dashboard.mostTimeSpent}
          value={
            stats.mostTimeCategory
              ? t.categories[stats.mostTimeCategory.category.toLowerCase() as keyof typeof t.categories]
              : '-'
          }
          subtitle={
            stats.mostTimeCategory
              ? formatDuration(stats.mostTimeCategory.duration, language)
              : undefined
          }
          icon={<StarIcon className="w-6 h-6" />}
          color={stats.mostTimeCategory ? CATEGORY_COLORS[stats.mostTimeCategory.category] : '#4F8BF9'}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.categoryBreakdown}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-72 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : (
              <CategoryPieChart data={stats.categoryData} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.weeklyTrend}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-72 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : (
              <WeeklyTrendChart
                data={weeklyTrendData}
                categories={activeCategories.length > 0 ? activeCategories : [Category.PRODUCTIVE]}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

function ChartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  )
}

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  )
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </svg>
  )
}
