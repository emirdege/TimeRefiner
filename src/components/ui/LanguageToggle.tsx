'use client'

import { cn } from '@/lib/utils'

interface LanguageToggleProps {
  language: 'tr' | 'en'
  onChange: (lang: 'tr' | 'en') => void
  className?: string
}

export default function LanguageToggle({
  language,
  onChange,
  className,
}: LanguageToggleProps) {
  return (
    <div
      className={cn(
        'flex items-center bg-gray-100 rounded-full p-1',
        className
      )}
    >
      <button
        onClick={() => onChange('tr')}
        className={cn(
          'px-3 py-1 text-sm font-medium rounded-full transition-all',
          language === 'tr'
            ? 'bg-primary text-white shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        )}
      >
        TR
      </button>
      <button
        onClick={() => onChange('en')}
        className={cn(
          'px-3 py-1 text-sm font-medium rounded-full transition-all',
          language === 'en'
            ? 'bg-primary text-white shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        )}
      >
        EN
      </button>
    </div>
  )
}
