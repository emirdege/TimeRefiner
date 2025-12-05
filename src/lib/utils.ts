// lib/utils.ts

import { format, startOfDay, endOfDay, subDays, startOfWeek, addDays } from 'date-fns'
import { tr, enUS } from 'date-fns/locale'

export function formatDate(date: Date | string, formatStr: string = 'yyyy-MM-dd', locale: 'tr' | 'en' = 'tr'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return format(d, formatStr, { locale: locale === 'tr' ? tr : enUS })
}

export function getStartOfDay(date: Date = new Date()): Date {
  return startOfDay(date)
}

export function getEndOfDay(date: Date = new Date()): Date {
  return endOfDay(date)
}

export function getLast7Days(endDate: Date = new Date()): Date[] {
  const days: Date[] = []
  for (let i = 6; i >= 0; i--) {
    days.push(subDays(endDate, i))
  }
  return days
}

export function getWeekStart(date: Date = new Date()): Date {
  return startOfWeek(date, { weekStartsOn: 1 }) // Monday
}

export function getStartOfWeek(date: Date = new Date()): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Monday as first day
  return new Date(d.setDate(diff))
}

export function getEndOfWeek(date: Date = new Date()): Date {
  const start = getStartOfWeek(date)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  end.setHours(23, 59, 59, 999)
  return end
}

export function getWeekDays(startDate: Date): Date[] {
  const days: Date[] = []
  for (let i = 0; i < 7; i++) {
    days.push(addDays(startDate, i))
  }
  return days
}

export function minutesToHours(minutes: number): number {
  return Math.round((minutes / 60) * 10) / 10
}

export function formatDuration(minutes: number, locale: 'tr' | 'en' = 'tr'): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60

  if (locale === 'tr') {
    if (hours === 0) return `${mins} dakika`
    if (mins === 0) return `${hours} saat`
    return `${hours} saat ${mins} dakika`
  } else {
    if (hours === 0) return `${mins} min`
    if (mins === 0) return `${hours}h`
    return `${hours}h ${mins}m`
  }
}

export function parseNaturalLanguageTime(text: string): { name: string; durationMins: number } | null {
  // Turkish patterns
  const trPatterns = [
    /(\d+)\s*saat\s+(.+)/i,           // "2 saat Netflix"
    /(.+)\s+(\d+)\s*saat/i,           // "Netflix 2 saat"
    /(\d+)\s*dakika\s+(.+)/i,         // "30 dakika yemek"
    /(.+)\s+(\d+)\s*dakika/i,         // "yemek 30 dakika"
    /(\d+)\s*saat\s*(\d+)?\s*dakika?\s+(.+)/i, // "1 saat 30 dakika ders"
  ]

  // English patterns
  const enPatterns = [
    /(\d+)\s*hours?\s+(.+)/i,         // "2 hours Netflix"
    /(.+)\s+(\d+)\s*hours?/i,         // "Netflix 2 hours"
    /(\d+)\s*min(?:ute)?s?\s+(.+)/i,  // "30 minutes eating"
    /(.+)\s+(\d+)\s*min(?:ute)?s?/i,  // "eating 30 minutes"
  ]

  // Try Turkish patterns
  for (const pattern of trPatterns) {
    const match = text.match(pattern)
    if (match) {
      if (pattern.source.includes('saat') && pattern.source.includes('dakika')) {
        // Hours and minutes pattern
        const hours = parseInt(match[1]) || 0
        const mins = parseInt(match[2]) || 0
        const name = match[3]?.trim()
        if (name) return { name, durationMins: hours * 60 + mins }
      } else if (pattern.source.startsWith('(\\d+)')) {
        // Number first
        const num = parseInt(match[1])
        const name = match[2]?.trim()
        const isHours = pattern.source.includes('saat')
        if (name) return { name, durationMins: isHours ? num * 60 : num }
      } else {
        // Name first
        const name = match[1]?.trim()
        const num = parseInt(match[2])
        const isHours = pattern.source.includes('saat')
        if (name) return { name, durationMins: isHours ? num * 60 : num }
      }
    }
  }

  // Try English patterns
  for (const pattern of enPatterns) {
    const match = text.match(pattern)
    if (match) {
      if (pattern.source.startsWith('(\\d+)')) {
        const num = parseInt(match[1])
        const name = match[2]?.trim()
        const isHours = pattern.source.includes('hour')
        if (name) return { name, durationMins: isHours ? num * 60 : num }
      } else {
        const name = match[1]?.trim()
        const num = parseInt(match[2])
        const isHours = pattern.source.includes('hour')
        if (name) return { name, durationMins: isHours ? num * 60 : num }
      }
    }
  }

  return null
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}
