import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { CategoryFilter } from '../components/CategoryFilter'
import { DiaryForm } from '../components/DiaryForm'

// Zustand store mock
const mockToggleFilter = vi.fn()
const mockClearFilters = vi.fn()
const mockAddCustomCategory = vi.fn()

const mockStoreState = {
  activeFilters: [] as string[],
  customCategories: [] as string[],
  toggleFilter: mockToggleFilter,
  clearFilters: mockClearFilters,
  addCustomCategory: mockAddCustomCategory,
}

vi.mock('../features/diary/diaryStore', () => ({
  useDiaryStore: (selector: (s: typeof mockStoreState) => unknown) =>
    selector(mockStoreState),
  useAllCategories: () => ['Daily', 'Travel', 'Work', 'Study', 'Food', 'Health'],
  useFilteredEntries: () => [],
}))

// useDiary hook mock
const mockCreate = vi.fn()
const mockUpdate = vi.fn()

vi.mock('../features/diary/useDiary', () => ({
  useDiary: () => ({
    create: mockCreate,
    update: mockUpdate,
    remove: vi.fn(),
    getEntryById: vi.fn(),
    storageError: null,
    clearStorageError: vi.fn(),
  }),
}))

describe('CategoryFilter — L2 컴포넌트 테스트', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockStoreState.activeFilters = []
  })

  it('카테고리 클릭 시 toggleFilter 호출', () => {
    render(<CategoryFilter />)
    fireEvent.click(screen.getByText('Daily'))
    expect(mockToggleFilter).toHaveBeenCalledWith('Daily')
  })

  it('"전체" 클릭 시 clearFilters 호출', () => {
    render(<CategoryFilter />)
    fireEvent.click(screen.getByText('전체'))
    expect(mockClearFilters).toHaveBeenCalledOnce()
  })

  it('activeFilters 없으면 "전체" 버튼 active 스타일 적용', () => {
    mockStoreState.activeFilters = []
    render(<CategoryFilter />)
    const allBtn = screen.getByText('전체')
    expect(allBtn.className).toContain('bg-blue-600')
  })
})

describe('DiaryForm — L2 컴포넌트 테스트', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('제목 없이 저장 시 에러 메시지 표시', async () => {
    render(
      <DiaryForm mode="create" onSave={vi.fn()} onCancel={vi.fn()} />
    )
    fireEvent.click(screen.getByText('저장'))
    await waitFor(() => {
      expect(screen.getByText('제목을 입력해주세요')).toBeTruthy()
    })
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('전체 필드 입력 후 저장 시 create 호출', async () => {
    const onSave = vi.fn()
    render(
      <DiaryForm mode="create" onSave={onSave} onCancel={vi.fn()} />
    )
    fireEvent.change(screen.getByPlaceholderText('Diary title'), {
      target: { value: 'My Diary' },
    })
    fireEvent.change(screen.getByPlaceholderText('Write your diary in English...'), {
      target: { value: 'Today was a great day.' },
    })
    fireEvent.click(screen.getByText('저장'))
    await waitFor(() => {
      expect(mockCreate).toHaveBeenCalledOnce()
    })
    expect(onSave).toHaveBeenCalledOnce()
  })
})
