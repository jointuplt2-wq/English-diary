import type { DiaryEntry } from '../types/diary'

const ENTRIES_KEY = 'english-diary-entries'
const CUSTOM_CATEGORIES_KEY = 'english-diary-categories'
const STORAGE_WARN_BYTES = 4.5 * 1024 * 1024

export class StorageQuotaError extends Error {
  constructor() {
    super('localStorage 용량이 초과되었습니다. 오래된 일기를 삭제해주세요.')
    this.name = 'StorageQuotaError'
  }
}

function estimateStorageUsage(): number {
  let total = 0
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key !== null) {
      total += key.length * 2 + (localStorage.getItem(key) ?? '').length * 2
    }
  }
  return total
}

function isValidEntry(item: unknown): item is DiaryEntry {
  if (!item || typeof item !== 'object') return false
  const e = item as Record<string, unknown>
  return (
    typeof e.id === 'string' &&
    typeof e.date === 'string' &&
    typeof e.title === 'string' &&
    typeof e.body === 'string' &&
    typeof e.reflection === 'string' &&
    Array.isArray(e.categories)
  )
}

export function loadEntries(): DiaryEntry[] {
  try {
    const raw = localStorage.getItem(ENTRIES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isValidEntry)
  } catch {
    return []
  }
}

export function saveEntries(entries: DiaryEntry[]): void {
  const serialized = JSON.stringify(entries)
  if (estimateStorageUsage() + serialized.length * 2 > STORAGE_WARN_BYTES) {
    throw new StorageQuotaError()
  }
  localStorage.setItem(ENTRIES_KEY, serialized)
}

export function loadCustomCategories(): string[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CATEGORIES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((c): c is string => typeof c === 'string') : []
  } catch {
    return []
  }
}

export function saveCustomCategories(categories: string[]): void {
  try {
    localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(categories))
  } catch {
    throw new StorageQuotaError()
  }
}
