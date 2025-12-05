'use client'

import { Activity } from '@/types/models'
import { useLanguage } from '@/context/LanguageContext'
import ActivityCard from './ActivityCard'

interface ActivityListProps {
  activities: Activity[]
  onEdit?: (activity: Activity) => void
  onDelete?: (id: string) => void
  isLoading?: boolean
}

export default function ActivityList({
  activities,
  onEdit,
  onDelete,
  isLoading = false,
}: ActivityListProps) {
  const { t } = useLanguage()

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 animate-pulse"
          >
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <div className="h-5 bg-gray-200 rounded w-20 mb-3" />
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-1/4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
          <EmptyIcon className="w-8 h-8 text-gray-400" />
        </div>
        <p className="text-gray-500">{t.activities.noActivities}</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <ActivityCard
          key={activity.id}
          activity={activity}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

function EmptyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  )
}
