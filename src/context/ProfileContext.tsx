'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Profile } from '@/types/models'

interface ProfileContextType {
  profile: Profile | null
  setProfile: (profile: Profile | null) => void
  isLoading: boolean
  isOnboarded: boolean
  completeOnboarding: () => void
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined)

const PROFILE_STORAGE_KEY = 'timerefiner-profile'
const ONBOARDING_STORAGE_KEY = 'timerefiner-onboarded'

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isOnboarded, setIsOnboarded] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)

    // Load profile from localStorage
    const storedProfile = localStorage.getItem(PROFILE_STORAGE_KEY)
    if (storedProfile) {
      try {
        const parsed = JSON.parse(storedProfile)
        setProfileState(parsed)
      } catch {
        console.error('Failed to parse stored profile')
      }
    }

    // Check onboarding status
    const onboarded = localStorage.getItem(ONBOARDING_STORAGE_KEY)
    setIsOnboarded(onboarded === 'true')

    setIsLoading(false)
  }, [])

  const setProfile = (newProfile: Profile | null) => {
    setProfileState(newProfile)
    if (newProfile) {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(newProfile))
    } else {
      localStorage.removeItem(PROFILE_STORAGE_KEY)
    }
  }

  const completeOnboarding = () => {
    setIsOnboarded(true)
    localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true')
  }

  if (!mounted) {
    return null
  }

  return (
    <ProfileContext.Provider
      value={{
        profile,
        setProfile,
        isLoading,
        isOnboarded,
        completeOnboarding,
      }}
    >
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  const context = useContext(ProfileContext)
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider')
  }
  return context
}
