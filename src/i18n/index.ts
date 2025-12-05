import tr from './tr.json'
import en from './en.json'

export type Language = 'tr' | 'en'

export const translations = {
  tr,
  en,
} as const

export type TranslationKey = keyof typeof tr

export function getTranslation(lang: Language) {
  return translations[lang]
}

export function t(lang: Language, path: string): string {
  const keys = path.split('.')
  let result: unknown = translations[lang]

  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = (result as Record<string, unknown>)[key]
    } else {
      return path
    }
  }

  return typeof result === 'string' ? result : path
}

export { tr, en }
