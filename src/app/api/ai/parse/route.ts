import { NextRequest, NextResponse } from 'next/server'
import { parseActivityText } from '@/lib/openrouter'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, language } = body

    if (!text) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      )
    }

    const activities = await parseActivityText(text, language || 'tr')

    return NextResponse.json({ activities })
  } catch (error) {
    console.error('Error parsing activity text:', error)
    return NextResponse.json(
      { error: 'Failed to parse activity text' },
      { status: 500 }
    )
  }
}
