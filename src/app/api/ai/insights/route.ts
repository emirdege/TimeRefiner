import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateInsights } from '@/lib/openrouter'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { days = 7, language = 'tr' } = body

    // Get activities from the last N days
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const activities = await prisma.activity.findMany({
      where: {
        date: {
          gte: startDate,
        },
      },
      orderBy: { date: 'desc' },
    })

    if (activities.length === 0) {
      return NextResponse.json({
        insights: [],
        message: language === 'tr'
          ? 'Analiz için yeterli aktivite bulunamadı'
          : 'Not enough activities for analysis',
      })
    }

    // Generate insights using AI
    const insights = await generateInsights(activities, language)

    // Save insights to database
    const savedInsights = await Promise.all(
      insights.map((insight) =>
        prisma.aIInsight.create({
          data: {
            type: insight.type,
            content: insight.content,
            category: insight.category || null,
          },
        })
      )
    )

    return NextResponse.json({ insights: savedInsights })
  } catch (error) {
    console.error('Error generating insights:', error)
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Get the latest insights
    const insights = await prisma.aIInsight.findMany({
      orderBy: { generatedAt: 'desc' },
      take: 10,
    })

    return NextResponse.json(insights)
  } catch (error) {
    console.error('Error fetching insights:', error)
    return NextResponse.json(
      { error: 'Failed to fetch insights' },
      { status: 500 }
    )
  }
}
