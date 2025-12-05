'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { useLanguage } from '@/context/LanguageContext'
import { Category } from '@/types/models'
import { CATEGORY_COLORS } from '@/lib/constants'

interface DayData {
  date: string
  dayLabel: string
  [key: string]: number | string
}

interface WeeklyTrendChartProps {
  data: DayData[]
  categories: Category[]
}

export default function WeeklyTrendChart({ data, categories }: WeeklyTrendChartProps) {
  const { t, language } = useLanguage()

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        {t.dashboard.noData}
      </div>
    )
  }

  const formatYAxis = (value: number) => {
    if (value >= 60) {
      return `${Math.round(value / 60)}${language === 'tr' ? 'sa' : 'h'}`
    }
    return `${value}${language === 'tr' ? 'dk' : 'm'}`
  }

  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean
    payload?: Array<{ dataKey: string; value: number; color: string }>
    label?: string
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white px-4 py-3 shadow-lg rounded-lg border border-gray-100">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          {payload.map((entry, index) => {
            const categoryKey = entry.dataKey.toLowerCase() as keyof typeof t.categories
            return (
              <div key={index} className="flex items-center gap-2 text-sm">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-gray-600">
                  {t.categories[categoryKey] || entry.dataKey}:
                </span>
                <span className="font-medium text-gray-900">
                  {formatYAxis(entry.value)}
                </span>
              </div>
            )
          })}
        </div>
      )
    }
    return null
  }

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="dayLabel"
            tick={{ fontSize: 12, fill: '#6b7280' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={formatYAxis}
            tick={{ fontSize: 12, fill: '#6b7280' }}
            tickLine={false}
            axisLine={false}
            width={40}
          />
          <Tooltip content={<CustomTooltip />} />
          {categories.map((category) => (
            <Line
              key={category}
              type="monotone"
              dataKey={category}
              stroke={CATEGORY_COLORS[category]}
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {categories.map((category) => (
          <div key={category} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: CATEGORY_COLORS[category] }}
            />
            <span className="text-sm text-gray-600">
              {t.categories[category.toLowerCase() as keyof typeof t.categories]}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
