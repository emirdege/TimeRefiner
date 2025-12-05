// lib/constants.ts

import { Category } from '@/types/models'

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.ENTERTAINMENT]: '#FFC561', // Accent Yellow
  [Category.PRODUCTIVE]: '#60D394',    // Success Green
  [Category.MANDATORY]: '#4F8BF9',     // Primary Blue
  [Category.WASTED]: '#F7A440',        // Warning Amber
  [Category.OTHER]: '#68D4C7',         // Secondary Teal
}

export const THEME_COLORS = {
  primary: '#4F8BF9',
  secondary: '#68D4C7',
  accent: '#FFC561',
  success: '#60D394',
  warning: '#F7A440',
  bgLight: '#F7F9FC',
  bgDark: '#0E1A2B',
}

export const MAX_DAILY_MINUTES = 1440 // 24 hours
export const DEFAULT_DAILY_GOAL = 480 // 8 hours

export const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'
export const DEFAULT_MODEL_ID = 'meta-llama/llama-3.2-3b-instruct:free'

export const API_ROUTES = {
  profile: '/api/profile',
  activities: '/api/activities',
  activityById: (id: string) => `/api/activities/${id}`,
  parseActivity: '/api/activities/parse',
  suggestCategory: '/api/suggest-category',
  dailyStats: '/api/stats/daily',
  weeklyStats: '/api/stats/weekly',
  insights: '/api/insights',
  insightFeedback: (id: string) => `/api/insights/${id}/feedback`,
  idealSchedule: '/api/ideal-schedule',
  budgets: '/api/budgets',
  budgetStatus: '/api/budgets/status',
}

export const ROUTES = {
  home: '/',
  activities: '/activities',
  insights: '/insights',
  weekly: '/weekly',
  schedule: '/schedule',
  settings: '/settings',
}
