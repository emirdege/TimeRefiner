// lib/openrouter.ts

import { OPENROUTER_API_URL, DEFAULT_MODEL_ID } from './constants'
import { Category } from '@/types/models'

interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface OpenRouterResponse {
  choices: {
    message: {
      content: string
    }
  }[]
}

async function callOpenRouter(
  messages: OpenRouterMessage[],
  options?: { temperature?: number; maxTokens?: number }
): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY
  // Force use new model - old gemma model is deprecated
  const modelId = 'meta-llama/llama-3.2-3b-instruct:free'

  if (!apiKey || apiKey === 'your-api-key-here') {
    throw new Error('OPENROUTER_API_KEY is not configured')
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'http://localhost:3000',
      'X-Title': 'TimeRefiner',
    },
    body: JSON.stringify({
      model: modelId,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 1024,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenRouter API error: ${response.status} - ${error}`)
  }

  const data: OpenRouterResponse = await response.json()
  return data.choices[0]?.message?.content || ''
}

export async function suggestCategory(
  activityName: string,
  language: 'tr' | 'en' = 'tr'
): Promise<{ category: Category; confidence: number }> {
  const systemPrompt = language === 'tr'
    ? `Sen bir zaman yonetimi asistanisin. Verilen aktivite icin en uygun kategoriyi sec.

Kategoriler:
- ENTERTAINMENT: Eglence, sosyal medya, oyun, film/dizi
- PRODUCTIVE: Calisma, ogrenme, egzersiz, kisisel gelisim
- MANDATORY: Yemek, uyku, ulasim, temizlik gibi zorunlu isler
- WASTED: Amacsiz gezinme, erteleme, bos bekleme
- OTHER: Yukaridakilere uymayan

SADECE JSON formatinda yanit ver, baska bir sey yazma:
{"category": "CATEGORY_NAME", "confidence": 0.0-1.0}`
    : `You are a time management assistant. Choose the most appropriate category for the given activity.

Categories:
- ENTERTAINMENT: Fun, social media, games, movies/shows
- PRODUCTIVE: Work, learning, exercise, personal development
- MANDATORY: Eating, sleeping, commuting, cleaning - necessary tasks
- WASTED: Aimless browsing, procrastination, idle waiting
- OTHER: Doesn't fit above categories

Reply ONLY in JSON format, nothing else:
{"category": "CATEGORY_NAME", "confidence": 0.0-1.0}`

  try {
    const response = await callOpenRouter([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: activityName },
    ], { temperature: 0.3 })

    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      const category = parsed.category as Category
      if (Object.values(Category).includes(category)) {
        return {
          category,
          confidence: Math.min(1, Math.max(0, parsed.confidence || 0.8)),
        }
      }
    }
  } catch (error) {
    console.error('Error suggesting category:', error)
  }

  return { category: Category.OTHER, confidence: 0.5 }
}

interface Insight {
  type: string
  content: string
  category?: string
}

interface Activity {
  description: string
  duration: number
  category: string
  date: Date | string
}

export async function generateInsights(
  activities: Activity[],
  language: 'tr' | 'en' = 'tr'
): Promise<Insight[]> {
  const activitiesJson = JSON.stringify(activities)

  const systemPrompt = language === 'tr'
    ? `Sen bir kisisel verimlilik kocusun. Asagidaki haftalik aktivite verilerini analiz et ve icgoruler sun.

Yanitini Turkce olarak su JSON formatinda ver:
{
  "insights": [
    {"type": "recommendation", "content": "Oneri metni", "category": "KATEGORI"},
    {"type": "pattern", "content": "Tespit edilen desen", "category": "KATEGORI"},
    {"type": "improvement", "content": "Iyilestirme onerisi", "category": "KATEGORI"}
  ]
}

En az 3 icgoru sun. type degerleri: recommendation, pattern, improvement olabilir.`
    : `You are a personal productivity coach. Analyze the following weekly activity data and provide insights.

Reply in English in this JSON format:
{
  "insights": [
    {"type": "recommendation", "content": "Recommendation text", "category": "CATEGORY"},
    {"type": "pattern", "content": "Detected pattern", "category": "CATEGORY"},
    {"type": "improvement", "content": "Improvement suggestion", "category": "CATEGORY"}
  ]
}

Provide at least 3 insights. type values can be: recommendation, pattern, improvement.`

  try {
    const response = await callOpenRouter([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: activitiesJson },
    ], { temperature: 0.7, maxTokens: 2048 })

    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      if (parsed.insights && Array.isArray(parsed.insights)) {
        return parsed.insights
      }
    }
  } catch (error) {
    console.error('Error generating insights:', error)
  }

  return []
}

interface ScheduleItem {
  time: string
  activity: string
  duration: number
  category: string
}

export async function generateIdealSchedule(
  activities: Activity[],
  goals: string[],
  preferences: Record<string, unknown>,
  language: 'tr' | 'en' = 'tr'
): Promise<ScheduleItem[]> {
  const userDataJson = JSON.stringify({ activities, goals, preferences })

  const systemPrompt = language === 'tr'
    ? `Sen bir zaman yonetimi uzmanisin. Kullanicinin aktivite gecmisine ve hedeflerine dayanarak optimize edilmis bir gunluk plan olustur.

Yanitini Turkce olarak su JSON formatinda ver:
{
  "schedule": [
    {"time": "06:00", "activity": "Aktivite adi", "duration": 60, "category": "KATEGORI"}
  ]
}

Plani sabah 06:00'dan gece 23:00'a kadar yap. duration dakika cinsindendir.`
    : `You are a time management expert. Create an optimized daily schedule based on the user's activity history and goals.

Reply in English in this JSON format:
{
  "schedule": [
    {"time": "06:00", "activity": "Activity name", "duration": 60, "category": "CATEGORY"}
  ]
}

Create the plan from 06:00 AM to 11:00 PM. duration is in minutes.`

  try {
    const response = await callOpenRouter([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userDataJson },
    ], { temperature: 0.7, maxTokens: 2048 })

    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      if (parsed.schedule && Array.isArray(parsed.schedule)) {
        return parsed.schedule
      }
    }
  } catch (error) {
    console.error('Error generating schedule:', error)
  }

  return []
}

interface ParsedActivity {
  description: string
  duration: number
  category: string
}

export async function parseActivityText(
  text: string,
  language: 'tr' | 'en' = 'tr'
): Promise<ParsedActivity[]> {
  const systemPrompt = language === 'tr'
    ? `Kullanicinin dogal dilde girdigi aktiviteleri ayristir. Birden fazla aktivite olabilir.

SADECE JSON formatinda yanit ver:
{"activities": [{"description": "aktivite_adi", "duration": sure_dakika, "category": "KATEGORI"}]}

Kategoriler: ENTERTAINMENT, PRODUCTIVE, MANDATORY, WASTED, OTHER
duration dakika cinsindendir.`
    : `Parse the user's natural language activity input. There may be multiple activities.

Reply ONLY in JSON format:
{"activities": [{"description": "activity_name", "duration": duration_minutes, "category": "CATEGORY"}]}

Categories: ENTERTAINMENT, PRODUCTIVE, MANDATORY, WASTED, OTHER
duration is in minutes.`

  try {
    const response = await callOpenRouter([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: text },
    ], { temperature: 0.3 })

    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      if (parsed.activities && Array.isArray(parsed.activities)) {
        return parsed.activities.map((a: { description?: string; name?: string; duration?: number; durationMins?: number; category?: string }) => ({
          description: a.description || a.name || '',
          duration: Math.max(1, Math.min(1440, a.duration || a.durationMins || 0)),
          category: a.category || Category.OTHER,
        })).filter((a: ParsedActivity) => a.description && a.duration > 0)
      }
    }
  } catch (error) {
    console.error('Error parsing activity:', error)
  }

  return []
}
