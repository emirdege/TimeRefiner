'use client'

import { useState, useEffect } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { useProfile } from '@/context/ProfileContext'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import LanguageToggle from '@/components/ui/LanguageToggle'

export default function SettingsPage() {
  const { t, language, setLanguage } = useLanguage()
  const { profile, setProfile } = useProfile()
  const [name, setName] = useState(profile?.name || '')
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  useEffect(() => {
    if (profile?.name) {
      setName(profile.name)
    }
  }, [profile])

  const handleSave = async () => {
    setIsSaving(true)
    setSaveSuccess(false)
    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, language }),
      })

      if (response.ok) {
        const data = await response.json()
        setProfile(data)
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 3000)
      }
    } catch (error) {
      console.error('Error saving profile:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleExportData = async () => {
    try {
      // Fetch all data
      const [activitiesRes, budgetsRes, insightsRes] = await Promise.all([
        fetch('/api/activities'),
        fetch('/api/budget'),
        fetch('/api/ai/insights'),
      ])

      const activities = await activitiesRes.json()
      const budgets = await budgetsRes.json()
      const insights = await insightsRes.json()

      const exportData = {
        exportedAt: new Date().toISOString(),
        profile: { name, language },
        activities,
        budgets,
        insights,
      }

      // Download as JSON
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `timerefiner-export-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error exporting data:', error)
    }
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t.settings.title}</h1>

      {/* Profile Settings */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t.settings.profile}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Input
              label={t.settings.name}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={language === 'tr' ? 'Adınız' : 'Your name'}
            />

            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  {t.settings.language}
                </label>
                <p className="text-sm text-gray-500 mt-1">
                  {language === 'tr'
                    ? 'Uygulama dilini değiştirin'
                    : 'Change application language'}
                </p>
              </div>
              <LanguageToggle language={language} onChange={setLanguage} />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button onClick={handleSave} isLoading={isSaving}>
                {t.common.save}
              </Button>
              {saveSuccess && (
                <span className="text-sm text-green-600 flex items-center gap-1">
                  <CheckIcon className="w-4 h-4" />
                  {t.common.success}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>
            {language === 'tr' ? 'Veri Yönetimi' : 'Data Management'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900">{t.settings.dataExport}</h4>
                <p className="text-sm text-gray-500 mt-1">
                  {language === 'tr'
                    ? 'Tüm verilerinizi JSON formatında indirin'
                    : 'Download all your data in JSON format'}
                </p>
              </div>
              <Button variant="outline" onClick={handleExportData}>
                <DownloadIcon className="w-4 h-4 mr-2" />
                {t.settings.dataExport}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle>{t.settings.about}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">T</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">TimeRefiner</h3>
                <p className="text-gray-500">v1.0.0</p>
              </div>
            </div>
            <p>
              {language === 'tr'
                ? 'TimeRefiner, zamanınızı daha iyi yönetmenize yardımcı olan kişisel zaman analizi ve planlama asistanınızdır.'
                : 'TimeRefiner is your personal time analysis and planning assistant that helps you manage your time better.'}
            </p>
            <p className="text-gray-400">
              {language === 'tr'
                ? 'AI destekli içgörüler OpenRouter API tarafından sağlanmaktadır.'
                : 'AI-powered insights are provided by OpenRouter API.'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  )
}

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
  )
}
