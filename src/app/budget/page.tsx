'use client'

import { useState, useEffect, useCallback } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { Category } from '@/types/models'
import { CATEGORY_COLORS } from '@/lib/constants'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { cn } from '@/lib/utils'

interface Budget {
  id: string
  category: string
  weeklyHours: number
}

interface CategoryUsage {
  category: string
  usedMinutes: number
  budgetMinutes: number
  percentage: number
}

export default function BudgetPage() {
  const { t, language } = useLanguage()
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [categoryUsage, setCategoryUsage] = useState<CategoryUsage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<Category>(Category.ENTERTAINMENT)
  const [weeklyHours, setWeeklyHours] = useState(0)
  const [isSaving, setIsSaving] = useState(false)

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    try {
      // Fetch budgets
      const budgetRes = await fetch('/api/budget')
      if (budgetRes.ok) {
        const budgetData = await budgetRes.json()
        setBudgets(budgetData)
      }

      // Fetch this week's activities to calculate usage
      const today = new Date()
      const startOfWeek = new Date(today)
      startOfWeek.setDate(today.getDate() - today.getDay() + 1)
      startOfWeek.setHours(0, 0, 0, 0)

      const endOfWeek = new Date(startOfWeek)
      endOfWeek.setDate(startOfWeek.getDate() + 6)
      endOfWeek.setHours(23, 59, 59, 999)

      const activityRes = await fetch(
        `/api/activities?startDate=${startOfWeek.toISOString()}&endDate=${endOfWeek.toISOString()}`
      )

      if (activityRes.ok) {
        const activities = await activityRes.json()
        const usage: Record<string, number> = {}

        activities.forEach((a: { category: string; duration: number }) => {
          usage[a.category] = (usage[a.category] || 0) + a.duration
        })

        // Calculate usage for each budgeted category
        const budgetRes2 = await fetch('/api/budget')
        if (budgetRes2.ok) {
          const budgetData = await budgetRes2.json()
          const usageData = budgetData.map((b: Budget) => ({
            category: b.category,
            usedMinutes: usage[b.category] || 0,
            budgetMinutes: b.weeklyHours * 60,
            percentage:
              b.weeklyHours > 0
                ? Math.min(100, ((usage[b.category] || 0) / (b.weeklyHours * 60)) * 100)
                : 0,
          }))
          setCategoryUsage(usageData)
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      if (editingBudget) {
        await fetch('/api/budget', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingBudget.id,
            weeklyHours,
          }),
        })
      } else {
        await fetch('/api/budget', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category: selectedCategory,
            weeklyHours,
          }),
        })
      }
      await fetchData()
      setShowAddModal(false)
      setEditingBudget(null)
      setWeeklyHours(0)
    } catch (error) {
      console.error('Error saving budget:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/budget?id=${id}`, { method: 'DELETE' })
      await fetchData()
    } catch (error) {
      console.error('Error deleting budget:', error)
    }
  }

  const openEditModal = (budget: Budget) => {
    setEditingBudget(budget)
    setSelectedCategory(budget.category as Category)
    setWeeklyHours(budget.weeklyHours)
    setShowAddModal(true)
  }

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours === 0) return `${mins}${language === 'tr' ? 'dk' : 'm'}`
    if (mins === 0) return `${hours}${language === 'tr' ? 'sa' : 'h'}`
    return `${hours}${language === 'tr' ? 'sa' : 'h'} ${mins}${language === 'tr' ? 'dk' : 'm'}`
  }

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-red-500'
    if (percentage >= 80) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getStatusText = (percentage: number) => {
    if (percentage >= 100) return t.budget.exceeded
    if (percentage >= 80)
      return `${Math.round(100 - percentage)}% ${t.budget.remaining}`
    return t.budget.onTrack
  }

  const availableCategories = Object.values(Category).filter(
    (cat) => !budgets.some((b) => b.category === cat) || editingBudget?.category === cat
  )

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.budget.title}</h1>
          <p className="text-gray-500 mt-1">{t.budget.weeklyBudget}</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>{t.budget.setBudget}</Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent>
                <div className="h-20 bg-gray-200 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : categoryUsage.length === 0 ? (
        <Card>
          <CardContent>
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <ChartIcon className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 mb-4">{t.budget.noBudget}</p>
              <Button onClick={() => setShowAddModal(true)}>
                {t.budget.setBudget}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {categoryUsage.map((usage) => {
            const budget = budgets.find((b) => b.category === usage.category)
            const categoryName =
              t.categories[usage.category.toLowerCase() as keyof typeof t.categories] ||
              usage.category

            return (
              <Card key={usage.category}>
                <CardContent>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{
                          backgroundColor:
                            CATEGORY_COLORS[usage.category as Category] || '#888',
                        }}
                      />
                      <h3 className="font-semibold text-gray-900">{categoryName}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'px-2 py-1 text-xs font-medium rounded-full',
                          usage.percentage >= 100
                            ? 'bg-red-100 text-red-700'
                            : usage.percentage >= 80
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-green-100 text-green-700'
                        )}
                      >
                        {getStatusText(usage.percentage)}
                      </span>
                      <button
                        onClick={() => budget && openEditModal(budget)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <EditIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => budget && handleDelete(budget.id)}
                        className="p-1 text-gray-400 hover:text-red-500"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mb-2">
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          getProgressColor(usage.percentage)
                        )}
                        style={{ width: `${Math.min(100, usage.percentage)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between text-sm text-gray-600">
                    <span>
                      {formatTime(usage.usedMinutes)} / {formatTime(usage.budgetMinutes)}
                    </span>
                    <span>{Math.round(usage.percentage)}%</span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Add/Edit Budget Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false)
          setEditingBudget(null)
          setWeeklyHours(0)
        }}
        title={editingBudget ? t.common.edit : t.budget.setBudget}
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t.activities.category}
            </label>
            <div className="flex flex-wrap gap-2">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  disabled={!!editingBudget}
                  className={cn(
                    'px-3 py-2 rounded-lg text-sm font-medium transition-all',
                    selectedCategory === cat
                      ? 'text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
                    editingBudget && 'opacity-50 cursor-not-allowed'
                  )}
                  style={
                    selectedCategory === cat
                      ? { backgroundColor: CATEGORY_COLORS[cat] }
                      : undefined
                  }
                >
                  {t.categories[cat.toLowerCase() as keyof typeof t.categories]}
                </button>
              ))}
            </div>
          </div>

          <Input
            type="number"
            label={t.budget.hoursPerWeek}
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Math.max(0, parseInt(e.target.value) || 0))}
            min={0}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="ghost"
              onClick={() => {
                setShowAddModal(false)
                setEditingBudget(null)
              }}
            >
              {t.common.cancel}
            </Button>
            <Button onClick={handleSave} isLoading={isSaving} disabled={weeklyHours <= 0}>
              {t.common.save}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function ChartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  )
}

function EditIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  )
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  )
}
