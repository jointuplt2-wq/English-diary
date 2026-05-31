import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { DiaryEntry, DiaryEntryInput } from '../types/diary'
import { useDiary } from '../features/diary/useDiary'
import { useAllCategories, useDiaryStore } from '../features/diary/diaryStore'
import { Button } from './ui/Button'

interface DiaryFormProps {
  mode: 'create' | 'edit'
  initialData?: DiaryEntry
  onSave: () => void
  onCancel: () => void
}

interface FormValues {
  date: string
  title: string
  body: string
  reflection: string
  customCategory: string
}

function todayString(): string {
  return new Date().toISOString().split('T')[0]
}

const inputClass =
  'mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-400 dark:focus:border-blue-400'

export function DiaryForm({ mode, initialData, onSave, onCancel }: DiaryFormProps) {
  const { create, update } = useDiary()
  const addCustomCategory = useDiaryStore((s) => s.addCustomCategory)
  const allCategories = useAllCategories()
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialData?.categories ?? []
  )

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<FormValues>({
    defaultValues: {
      date: initialData?.date ?? todayString(),
      title: initialData?.title ?? '',
      body: initialData?.body ?? '',
      reflection: initialData?.reflection ?? '',
      customCategory: '',
    },
  })

  function toggleCategory(cat: string) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    )
  }

  function handleAddCustomCategory() {
    const val = watch('customCategory').trim()
    if (!val) return
    addCustomCategory(val)
    if (!selectedCategories.includes(val)) {
      setSelectedCategories((prev) => [...prev, val])
    }
    setValue('customCategory', '')
  }

  function onSubmit(data: FormValues) {
    const input: DiaryEntryInput = {
      date: data.date,
      title: data.title,
      body: data.body,
      reflection: data.reflection,
      categories: selectedCategories,
    }
    if (mode === 'create') {
      create(input)
    } else if (initialData) {
      update(initialData.id, input)
    }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        {mode === 'create' ? '새 일기 쓰기' : '일기 수정'}
      </h2>

      {/* 날짜 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">날짜</label>
        <input
          type="date"
          {...register('date', { required: '날짜를 선택해주세요' })}
          className={inputClass}
        />
        {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date.message}</p>}
      </div>

      {/* 제목 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">제목</label>
        <input
          type="text"
          placeholder="Diary title"
          {...register('title', {
            required: '제목을 입력해주세요',
            maxLength: { value: 100, message: '제목은 100자 이내로 입력해주세요' },
          })}
          className={inputClass}
        />
        {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>}
      </div>

      {/* 영어 본문 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">영어 본문</label>
        <textarea
          rows={6}
          placeholder="Write your diary in English..."
          {...register('body', {
            required: '영어 본문을 입력해주세요',
            maxLength: { value: 5000, message: '본문은 5000자 이내로 입력해주세요' },
          })}
          className={inputClass}
        />
        {errors.body && <p className="mt-1 text-xs text-red-500">{errors.body.message}</p>}
      </div>

      {/* 카테고리 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">카테고리</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {allCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => toggleCategory(cat)}
              className={[
                'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                selectedCategories.includes(cat)
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600',
              ].join(' ')}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            placeholder="커스텀 카테고리 추가"
            {...register('customCategory')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddCustomCategory()
              }
            }}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-400"
          />
          <Button type="button" variant="secondary" size="sm" onClick={handleAddCustomCategory}>
            추가
          </Button>
        </div>
      </div>

      {/* 반성란 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          반성란 <span className="font-normal text-gray-400 dark:text-gray-500">(선택)</span>
        </label>
        <textarea
          rows={3}
          placeholder="오늘 일기를 쓰면서 느낀 점, 아쉬운 점..."
          {...register('reflection', {
            maxLength: { value: 2000, message: '반성란은 2000자 이내로 입력해주세요' },
          })}
          className={inputClass}
        />
        {errors.reflection && (
          <p className="mt-1 text-xs text-red-500">{errors.reflection.message}</p>
        )}
      </div>

      {/* 버튼 */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          저장
        </Button>
      </div>
    </form>
  )
}
