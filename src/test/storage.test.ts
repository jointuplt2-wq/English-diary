import { beforeEach, describe, expect, it } from 'vitest'
import type { DiaryEntry } from '../types/diary'
import {
  loadCustomCategories,
  loadEntries,
  saveCustomCategories,
  saveEntries,
  StorageQuotaError,
} from '../lib/storage'

const mockEntry = (): DiaryEntry => ({
  id: 'test-id',
  date: '2026-05-30',
  title: 'Test Entry',
  body: 'Today I learned about TypeScript.',
  reflection: '오늘 많이 배웠다.',
  categories: ['Study'],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

beforeEach(() => {
  localStorage.clear()
})

describe('storage — entries', () => {
  it('빈 localStorage에서 빈 배열 반환', () => {
    expect(loadEntries()).toEqual([])
  })

  it('saveEntries → loadEntries 왕복 시 데이터 동일', () => {
    const entry = mockEntry()
    saveEntries([entry])
    const loaded = loadEntries()
    expect(loaded).toHaveLength(1)
    expect(loaded[0].id).toBe(entry.id)
    expect(loaded[0].title).toBe(entry.title)
  })

  it('여러 항목 저장 후 순서 유지', () => {
    const entries = [
      { ...mockEntry(), id: 'a', title: 'First' },
      { ...mockEntry(), id: 'b', title: 'Second' },
    ]
    saveEntries(entries)
    const loaded = loadEntries()
    expect(loaded[0].id).toBe('a')
    expect(loaded[1].id).toBe('b')
  })

  it('손상된 JSON은 빈 배열 반환', () => {
    localStorage.setItem('english-diary-entries', 'invalid-json{')
    expect(loadEntries()).toEqual([])
  })
})

describe('storage — StorageQuotaError', () => {
  it('용량 초과 시 StorageQuotaError throw', () => {
    // 4.5MB를 초과하는 가짜 기존 데이터 삽입
    const bigValue = 'x'.repeat(4.6 * 1024 * 1024 / 2)
    localStorage.setItem('other-key', bigValue)
    expect(() => saveEntries([mockEntry()])).toThrow(StorageQuotaError)
  })
})

describe('storage — custom categories', () => {
  it('빈 localStorage에서 빈 배열 반환', () => {
    expect(loadCustomCategories()).toEqual([])
  })

  it('saveCustomCategories → loadCustomCategories 왕복', () => {
    saveCustomCategories(['Exercise', 'Cooking'])
    expect(loadCustomCategories()).toEqual(['Exercise', 'Cooking'])
  })
})
