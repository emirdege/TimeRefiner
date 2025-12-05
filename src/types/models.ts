// types/models.ts

export enum Category {
  ENTERTAINMENT = 'ENTERTAINMENT',
  PRODUCTIVE = 'PRODUCTIVE',
  MANDATORY = 'MANDATORY',
  WASTED = 'WASTED',
  OTHER = 'OTHER'
}

export const CategoryLabels: Record<Category, { tr: string; en: string }> = {
  [Category.ENTERTAINMENT]: { tr: 'Eglence', en: 'Entertainment' },
  [Category.PRODUCTIVE]: { tr: 'Verimli Zaman', en: 'Productive Time' },
  [Category.MANDATORY]: { tr: 'Zorunlu Is', en: 'Mandatory Work' },
  [Category.WASTED]: { tr: 'Bosa Giden Zaman', en: 'Wasted Time' },
  [Category.OTHER]: { tr: 'Diger', en: 'Other' }
}

export interface Profile {
  id: string
  name?: string
  language: 'tr' | 'en'
  createdAt: Date
  updatedAt: Date
}

export interface Activity {
  id: string
  description: string
  duration: number
  category: string
  date: Date
  startTime?: string | null
  endTime?: string | null
  aiSuggested: boolean
  createdAt: Date
  updatedAt: Date
}

export interface AIInsightContent {
  summary: string
  wastedTimeMinutes: number
  suggestions: string[]
  categoryBreakdown: {
    category: Category
    minutes: number
    comment: string
  }[]
  monthlyWastedHours?: number
}

export interface AIInsight {
  id: string
  profileId: string
  content: AIInsightContent
  createdAt: Date
}

export interface ScheduleSlot {
  startTime: string // "06:00"
  endTime: string   // "08:00"
  activity: string
  reason?: string
}

export interface IdealScheduleContent {
  slots: ScheduleSlot[]
  generatedAt: Date
}

export interface IdealSchedule {
  id: string
  profileId: string
  schedule: IdealScheduleContent
  createdAt: Date
}

export interface TimeBudget {
  id: string
  profileId: string
  category: Category
  weeklyLimitMins: number
  periodStart: Date
}
