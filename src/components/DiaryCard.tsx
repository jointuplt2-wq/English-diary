import type { DiaryEntry } from '../types/diary'
import { Badge } from './ui/Badge'

interface DiaryCardProps {
  entry: DiaryEntry
  onClick: () => void
}

export function DiaryCard({ entry, onClick }: DiaryCardProps) {
  const displayCategories = entry.categories.slice(0, 3)
  const extraCount = entry.categories.length - 3

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      className="cursor-pointer rounded-xl border bg-white p-4 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:hover:shadow-gray-900"
    >
      <div className="flex items-start justify-between gap-2">
        <time className="text-xs text-gray-500 dark:text-gray-400">{entry.date}</time>
        <div className="flex gap-1 text-sm text-gray-400 dark:text-gray-500">
          {entry.reflection && <span title="반성란 있음">📝</span>}
          {entry.aiComment && <span title="AI 피드백 있음">🤖</span>}
        </div>
      </div>
      <h2 className="mt-1 line-clamp-2 font-semibold text-gray-900 dark:text-gray-100">{entry.title}</h2>
      <p className="mt-1 line-clamp-2 text-sm text-gray-500 dark:text-gray-400">{entry.body}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1">
        {displayCategories.map((cat) => (
          <Badge key={cat} label={cat} />
        ))}
        {extraCount > 0 && (
          <span className="text-xs text-gray-400 dark:text-gray-500">+{extraCount}</span>
        )}
      </div>
    </article>
  )
}
