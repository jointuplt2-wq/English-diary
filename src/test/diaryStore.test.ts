import { beforeEach, describe, expect, it } from 'vitest'
import { useDiaryStore } from '../features/diary/diaryStore'
import type { DiaryEntryInput } from '../types/diary'

const testInput = (): DiaryEntryInput => ({
  date: '2026-05-30',
  title: 'Test Diary',
  body: 'I studied TypeScript today.',
  reflection: '오늘 공부를 잘 했다.',
  categories: ['Study'],
})

beforeEach(() => {
  localStorage.clear()
  useDiaryStore.setState({
    entries: [],
    customCategories: [],
    activeFilters: [],
    storageError: null,
  })
})

describe('diaryStore — addEntry', () => {
  it('addEntry 후 entries 길이 1 증가', () => {
    useDiaryStore.getState().addEntry(testInput())
    expect(useDiaryStore.getState().entries).toHaveLength(1)
  })

  it('addEntry 시 id, createdAt, updatedAt 자동 생성', () => {
    useDiaryStore.getState().addEntry(testInput())
    const entry = useDiaryStore.getState().entries[0]
    expect(entry.id).toBeTruthy()
    expect(entry.createdAt).toBeTruthy()
    expect(entry.updatedAt).toBeTruthy()
  })

  it('addEntry 후 localStorage에 저장됨', () => {
    useDiaryStore.getState().addEntry(testInput())
    const stored = localStorage.getItem('english-diary-entries')
    expect(stored).not.toBeNull()
    const parsed = JSON.parse(stored!)
    expect(parsed).toHaveLength(1)
  })
})

describe('diaryStore — updateEntry', () => {
  it('updateEntry 시 원본 객체 참조 변경 (불변성)', () => {
    useDiaryStore.getState().addEntry(testInput())
    const before = useDiaryStore.getState().entries[0]
    useDiaryStore.getState().updateEntry(before.id, { title: 'Updated Title' })
    const after = useDiaryStore.getState().entries[0]
    expect(after).not.toBe(before)
    expect(after.title).toBe('Updated Title')
  })

  it('updateEntry 시 updatedAt 갱신', async () => {
    useDiaryStore.getState().addEntry(testInput())
    const before = useDiaryStore.getState().entries[0]
    await new Promise((r) => setTimeout(r, 10))
    useDiaryStore.getState().updateEntry(before.id, { title: 'New' })
    const after = useDiaryStore.getState().entries[0]
    expect(after.updatedAt > before.updatedAt).toBe(true)
  })
})

describe('diaryStore — deleteEntry', () => {
  it('deleteEntry 후 entries에서 제거', () => {
    useDiaryStore.getState().addEntry(testInput())
    const id = useDiaryStore.getState().entries[0].id
    useDiaryStore.getState().deleteEntry(id)
    expect(useDiaryStore.getState().entries).toHaveLength(0)
  })
})

describe('diaryStore — toggleFilter', () => {
  it('toggleFilter — 없으면 추가', () => {
    useDiaryStore.getState().toggleFilter('Study')
    expect(useDiaryStore.getState().activeFilters).toContain('Study')
  })

  it('toggleFilter — 있으면 제거', () => {
    useDiaryStore.getState().toggleFilter('Study')
    useDiaryStore.getState().toggleFilter('Study')
    expect(useDiaryStore.getState().activeFilters).not.toContain('Study')
  })

  it('clearFilters — activeFilters 초기화', () => {
    useDiaryStore.getState().toggleFilter('Study')
    useDiaryStore.getState().toggleFilter('Work')
    useDiaryStore.getState().clearFilters()
    expect(useDiaryStore.getState().activeFilters).toHaveLength(0)
  })
})

describe('diaryStore — addCustomCategory', () => {
  it('중복 카테고리 추가 방지', () => {
    useDiaryStore.getState().addCustomCategory('Exercise')
    useDiaryStore.getState().addCustomCategory('Exercise')
    expect(useDiaryStore.getState().customCategories).toHaveLength(1)
  })

  it('기본 카테고리와 동일한 이름 추가 방지', () => {
    useDiaryStore.getState().addCustomCategory('Daily')
    expect(useDiaryStore.getState().customCategories).toHaveLength(0)
  })
})
