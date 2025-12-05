'use client'

import { useState, useEffect } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { Activity, Category } from '@/types/models'
import { CATEGORY_COLORS } from '@/lib/constants'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/utils'

interface ActivityEditModalProps {
  activity: Activity | null
  isOpen: boolean
  onClose: () => void
  onSave: (activity: Partial<Activity>) => Promise<void>
}

const CATEGORIES: Category[] = [
  Category.ENTERTAINMENT,
  Category.PRODUCTIVE,
  Category.MANDATORY,
  Category.WASTED,
  Category.OTHER,
]

export default function ActivityEditModal({
  activity,
  isOpen,
  onClose,
  onSave,
}: ActivityEditModalProps) {
  const { t, language } = useLanguage()
  const [description, setDescription] = useState('')
  const [hours, setHours] = useState(0)
  const [minutes, setMinutes] = useState(0)
  const [category, setCategory] = useState<Category>(Category.OTHER)
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (activity) {
      setDescription(activity.description)
      setHours(Math.floor(activity.duration / 60))
      setMinutes(activity.duration % 60)
      setCategory(activity.category as Category)
      setStartTime(activity.startTime || '')
      setEndTime(activity.endTime || '')
    } else {
      setDescription('')
      setHours(0)
      setMinutes(0)
      setCategory(Category.OTHER)
      setStartTime('')
      setEndTime('')
    }
  }, [activity])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave({
        id: activity?.id,
        description,
        duration: hours * 60 + minutes,
        category,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
      })
      onClose()
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={activity ? t.activities.editActivity : t.activities.addActivity}
      size="md"
    >
      <div className="space-y-4">
        <Input
          label={t.activities.description}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={language === 'tr' ? 'Ne yaptınız?' : 'What did you do?'}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t.activities.duration}
          </label>
          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                type="number"
                value={hours}
                onChange={(e) => setHours(Math.max(0, parseInt(e.target.value) || 0))}
                min={0}
                hint={t.time.hours}
              />
            </div>
            <div className="flex-1">
              <Input
                type="number"
                value={minutes}
                onChange={(e) => setMinutes(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
                min={0}
                max={59}
                hint={t.time.minutes}
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t.activities.category}
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-all',
                  category === cat
                    ? 'text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
                style={
                  category === cat
                    ? { backgroundColor: CATEGORY_COLORS[cat] }
                    : undefined
                }
              >
                {t.categories[cat.toLowerCase() as keyof typeof t.categories]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            type="time"
            label={t.activities.startTime}
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
          <Input
            type="time"
            label={t.activities.endTime}
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="ghost" onClick={onClose} disabled={isSaving}>
            {t.common.cancel}
          </Button>
          <Button
            onClick={handleSave}
            disabled={!description.trim() || (hours === 0 && minutes === 0)}
            isLoading={isSaving}
          >
            {t.common.save}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
