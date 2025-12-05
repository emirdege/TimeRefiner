// types/api.ts

import { Category } from './models'

// Profile
export interface ProfileInput {
  language?: 'tr' | 'en'
  onboardingDone?: boolean
  dailyGoalMins?: number
}

// Activity
export interface ActivityInput {
  name: string
  durationMins: number
  category?: Category
  date?: string // ISO date string
}

export interface ParsedActivity {
  name: string
  durationMins: number
  suggestedCategory?: Category
  confidence?: number
}

// Stats
export interface DailyStats {
  date: string
  totalMins: number
  productiveMins: number
  wastedMins: number
  entertainmentMins: number
  mandatoryMins: number
  otherMins: number
  freeTimeMins: number
  dailyGoalMins: number
  categoryBreakdown: {
    category: Category
    minutes: number
    percentage: number
  }[]
}

export interface WeeklyTrend {
  days: {
    date: string
    productiveMins: number
    wastedMins: number
    totalMins: number
  }[]
}

// Budget
export interface TimeBudgetInput {
  category: Category
  weeklyLimitMins: number
}

export interface BudgetStatus {
  category: Category
  weeklyLimitMins: number
  usedMins: number
  remainingMins: number
  percentageUsed: number
  isWarning: boolean
  isExceeded: boolean
}

// API Response
export interface ApiError {
  error: string
  message: string
  code?: string
}

export interface ApiResponse<T> {
  data?: T
  error?: ApiError
}
