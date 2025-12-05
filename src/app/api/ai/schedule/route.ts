import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateIdealSchedule } from '@/lib/openrouter'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { goals = [], preferences = {}, language = 'tr' } = body

    // Get recent activities for context
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 14)

    const activities = await prisma.activity.findMany({
      where: {
        date: {
          gte: startDate,
        },
      },
      orderBy: { date: 'desc' },
    })

    // Get time budgets if any
    const budgets = await prisma.timeBudget.findMany()

    // Generate ideal schedule using AI
    const schedule = await generateIdealSchedule(
      activities,
      goals,
      preferences,
      language
    )

    // Save schedule to database
    const savedSchedule = await prisma.idealSchedule.create({
      data: {
        schedule: JSON.stringify(schedule),
        goals: JSON.stringify(goals),
      },
    })

    return NextResponse.json({
      id: savedSchedule.id,
      schedule,
      goals,
      createdAt: savedSchedule.createdAt,
    })
  } catch (error) {
    console.error('Error generating schedule:', error)
    return NextResponse.json(
      { error: 'Failed to generate schedule' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Get the latest schedule
    const schedule = await prisma.idealSchedule.findFirst({
      orderBy: { createdAt: 'desc' },
    })

    if (!schedule) {
      return NextResponse.json(null)
    }

    return NextResponse.json({
      id: schedule.id,
      schedule: JSON.parse(schedule.schedule),
      goals: JSON.parse(schedule.goals),
      createdAt: schedule.createdAt,
    })
  } catch (error) {
    console.error('Error fetching schedule:', error)
    return NextResponse.json(
      { error: 'Failed to fetch schedule' },
      { status: 500 }
    )
  }
}
