// Design Ref: §9.1 — Application 레이어, 컴포넌트에서 사용하는 CRUD 훅

import type { DiaryEntry, DiaryEntryInput } from '../../types/diary'
import { useDiaryStore } from './diaryStore'

export function useDiary() {
  const addEntry = useDiaryStore((s) => s.addEntry)
  const updateEntry = useDiaryStore((s) => s.updateEntry)
  const deleteEntry = useDiaryStore((s) => s.deleteEntry)
  const storageError = useDiaryStore((s) => s.storageError)
  const clearStorageError = useDiaryStore((s) => s.clearStorageError)

  function getEntryById(id: string): DiaryEntry | undefined {
    return useDiaryStore.getState().entries.find((e) => e.id === id)
  }

  function create(input: DiaryEntryInput): void {
    addEntry(input)
  }

  function update(id: string, patch: Partial<DiaryEntryInput>): void {
    updateEntry(id, patch)
  }

  function remove(id: string): void {
    deleteEntry(id)
  }

  return { create, update, remove, getEntryById, storageError, clearStorageError }
}
