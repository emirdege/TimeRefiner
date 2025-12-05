'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { useLanguage } from '@/context/LanguageContext'
import { Category } from '@/types/models'
import { CATEGORY_COLORS } from '@/lib/constants'
import { formatDuration } from '@/lib/utils'

interface CategoryData {
  category: Category
  duration: number
  percentage: number
}

interface CategoryPieChartProps {
  data: CategoryData[]
}

export default function CategoryPieChart({ data }: CategoryPieChartProps) {
  const { t, language } = useLanguage()

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        {t.dashboard.noData}
      </div>
    )
  }

  const chartData = data.map((item) => ({
    name: t.categories[item.category.toLowerCase() as keyof typeof t.categories] || item.category,
    value: item.duration,
    percentage: item.percentage,
    color: CATEGORY_COLORS[item.category] || CATEGORY_COLORS.OTHER,
  }))

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: typeof chartData[0] }> }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white px-3 py-2 shadow-lg rounded-lg border border-gray-100">
          <p className="font-medium text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">
            {formatDuration(data.value, language)} ({data.percentage.toFixed(1)}%)
          </p>
        </div>
      )
    }
    return null
  }

  const renderLegend = () => (
    <div className="flex flex-wrap justify-center gap-3 mt-4">
      {chartData.map((entry, index) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-sm text-gray-600">{entry.name}</span>
        </div>
      ))}
    </div>
  )

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      {renderLegend()}
    </div>
  )
}
