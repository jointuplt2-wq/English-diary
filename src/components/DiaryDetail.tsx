import { useState } from 'react'
import type { DiaryEntry } from '../types/diary'
import { useDiary } from '../features/diary/useDiary'
import { AiFeedback } from './AiFeedback'
import { Badge } from './ui/Badge'
import { Button } from './ui/Button'
import { ConfirmModal } from './ui/ConfirmModal'

interface DiaryDetailProps {
  entry: DiaryEntry
  onEdit: () => void
  onDelete: () => void
  onBack: () => void
}

export function DiaryDetail({ entry, onEdit, onDelete, onBack }: DiaryDetailProps) {
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const { remove } = useDiary()

  function handleDelete() {
    remove(entry.id)
    onDelete()
  }

  return (
    <div className="space-y-6">
      {/* 상단 내비게이션 */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          ← 목록으로
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onEdit}>
            수정
          </Button>
          <Button variant="danger" size="sm" onClick={() => setShowDeleteModal(true)}>
            삭제
          </Button>
        </div>
      </div>

      {/* 헤더 정보 */}
      <div>
        <time className="text-sm text-gray-500 dark:text-gray-400">{entry.date}</time>
        <h1 className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{entry.title}</h1>
        <div className="mt-2 flex flex-wrap gap-1">
          {entry.categories.map((cat) => (
            <Badge key={cat} label={cat} />
          ))}
        </div>
      </div>

      {/* 영어 본문 */}
      <section className="rounded-xl border bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
          Diary
        </h2>
        <p className="whitespace-pre-wrap leading-relaxed text-gray-800 dark:text-gray-200">{entry.body}</p>
      </section>

      {/* 반성란 */}
      {entry.reflection && (
        <section className="rounded-xl border bg-amber-50 p-5 dark:border-amber-800/40 dark:bg-amber-900/20">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
            반성란
          </h2>
          <p className="whitespace-pre-wrap leading-relaxed text-gray-800 dark:text-gray-200">{entry.reflection}</p>
        </section>
      )}

      <AiFeedback entryId={entry.id} body={entry.body} aiComment={entry.aiComment} />

      <ConfirmModal
        isOpen={showDeleteModal}
        title="일기 삭제"
        message="이 일기를 삭제하시겠습니까? 삭제 후 복구할 수 없습니다."
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  )
}
