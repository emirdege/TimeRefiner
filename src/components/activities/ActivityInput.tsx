'use client'

import { useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/utils'

interface ParsedActivity {
  description: string
  duration: number
  category: string
}

interface ActivityInputProps {
  onActivitiesParsed: (activities: ParsedActivity[]) => void
  isLoading?: boolean
}

export default function ActivityInput({
  onActivitiesParsed,
  isLoading = false,
}: ActivityInputProps) {
  const { t, language } = useLanguage()
  const [text, setText] = useState('')
  const [isParsing, setIsParsing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!text.trim()) return

    setIsParsing(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language }),
      })

      if (!response.ok) {
        throw new Error('Failed to parse')
      }

      const data = await response.json()

      if (data.activities && data.activities.length > 0) {
        onActivitiesParsed(data.activities)
        setText('')
      } else {
        setError(t.activities.parseError)
      }
    } catch {
      setError(t.activities.parseError)
    } finally {
      setIsParsing(false)
    }
  }

  const isSubmitting = isParsing || isLoading

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.activities.placeholder}
          className={cn(
            'w-full px-4 py-3 rounded-xl border border-gray-200 resize-none',
            'focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary',
            'transition-all min-h-[120px]',
            error && 'border-red-300 focus:border-red-500 focus:ring-red-200'
          )}
          disabled={isSubmitting}
        />

        <div className="absolute bottom-3 right-3">
          <Button
            type="submit"
            disabled={!text.trim() || isSubmitting}
            isLoading={isSubmitting}
            size="sm"
          >
            {t.activities.addActivity}
          </Button>
        </div>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-500">{error}</p>
      )}

      <p className="mt-2 text-xs text-gray-500">
        {language === 'tr'
          ? 'Örnek: "Sabah 2 saat kod yazdım, sonra 30dk kahve molası verdim, akşam 1.5 saat Netflix izledim"'
          : 'Example: "Coded for 2 hours in the morning, then took a 30min coffee break, watched Netflix for 1.5 hours in the evening"'}
      </p>
    </form>
  )
}
