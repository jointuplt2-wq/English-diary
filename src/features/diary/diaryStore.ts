// Design Ref: §9.1 — Application 레이어, localStorage와 React 상태 동기화 담당

import { create } from 'zustand'
import type { AiComment, Category, DiaryEntry, DiaryEntryInput } from '../../types/diary'
import { DEFAULT_CATEGORIES } from '../../types/diary'
import {
  loadCustomCategories,
  loadEntries,
  saveCustomCategories,
  saveEntries,
} from '../../lib/storage'

interface DiaryStoreState {
  entries: DiaryEntry[]
  customCategories: string[]
  activeFilters: Category[]
  storageError: string | null

  // actions
  addEntry: (input: DiaryEntryInput) => void
  updateEntry: (id: string, patch: Partial<DiaryEntryInput>) => void
  deleteEntry: (id: string) => void
  setAiComment: (id: string, comment: AiComment) => void
  toggleFilter: (category: Category) => void
  clearFilters: () => void
  addCustomCategory: (category: string) => void
  clearStorageError: () => void
}

function persist(entries: DiaryEntry[], customCategories: string[]): string | null {
  try {
    saveEntries(entries)
    saveCustomCategories(customCategories)
    return null
  } catch (err) {
    return err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.'
  }
}

export const useDiaryStore = create<DiaryStoreState>((set, get) => ({
  entries: loadEntries(),
  customCategories: loadCustomCategories(),
  activeFilters: [],
  storageError: null,

  addEntry: (input) => {
    const now = new Date().toISOString()
    const newEntry: DiaryEntry = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    const entries = [newEntry, ...get().entries]
    const storageError = persist(entries, get().customCategories)
    set({ entries, storageError })
  },

  updateEntry: (id, patch) => {
    const entries = get().entries.map((entry) =>
      entry.id === id
        ? { ...entry, ...patch, updatedAt: new Date().toISOString() }
        : entry
    )
    const storageError = persist(entries, get().customCategories)
    set({ entries, storageError })
  },

  deleteEntry: (id) => {
    const entries = get().entries.filter((entry) => entry.id !== id)
    const storageError = persist(entries, get().customCategories)
    set({ entries, storageError })
  },

  setAiComment: (id, comment) => {
    const entries = get().entries.map((entry) =>
      entry.id === id
        ? { ...entry, aiComment: comment, updatedAt: new Date().toISOString() }
        : entry
    )
    const storageError = persist(entries, get().customCategories)
    set({ entries, storageError })
  },

  toggleFilter: (category) => {
    const current = get().activeFilters
    const activeFilters = current.includes(category)
      ? current.filter((c) => c !== category)
      : [...current, category]
    set({ activeFilters })
  },

  clearFilters: () => set({ activeFilters: [] }),

  addCustomCategory: (category) => {
    const trimmed = category.trim()
    if (!trimmed) return
    const allCategories = [...DEFAULT_CATEGORIES, ...get().customCategories]
    if (allCategories.includes(trimmed)) return
    const customCategories = [...get().customCategories, trimmed]
    try {
      saveCustomCategories(customCategories)
      set({ customCategories })
    } catch (err) {
      set({ storageError: err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.' })
    }
  },

  clearStorageError: () => set({ storageError: null }),
}))

export function useFilteredEntries(): DiaryEntry[] {
  const entries = useDiaryStore((s) => s.entries)
  const activeFilters = useDiaryStore((s) => s.activeFilters)

  if (activeFilters.length === 0) return entries
  return entries.filter((entry) =>
    activeFilters.some((f) => entry.categories.includes(f))
  )
}

export function useAllCategories(): Category[] {
  const customCategories = useDiaryStore((s) => s.customCategories)
  return [...DEFAULT_CATEGORIES, ...customCategories]
}
