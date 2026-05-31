import { useAllCategories, useDiaryStore } from '../features/diary/diaryStore'
import { Badge } from './ui/Badge'

export function CategoryFilter() {
  const activeFilters = useDiaryStore((s) => s.activeFilters)
  const toggleFilter = useDiaryStore((s) => s.toggleFilter)
  const clearFilters = useDiaryStore((s) => s.clearFilters)
  const allCategories = useAllCategories()

  return (
    <div className="border-b bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-900">
      <div className="mx-auto max-w-3xl">
        <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={clearFilters}
            className={[
              'flex-shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
              activeFilters.length === 0
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600',
            ].join(' ')}
          >
            전체
          </button>
          {allCategories.map((cat) => (
            <Badge
              key={cat}
              label={cat}
              isActive={activeFilters.includes(cat)}
              onClick={() => toggleFilter(cat)}
              className="flex-shrink-0"
            />
          ))}
        </div>
      </div>
    </div>
  )
}
