import { useFilteredEntries } from '../features/diary/diaryStore'
import { Button } from './ui/Button'
import { DiaryCard } from './DiaryCard'

interface DiaryListProps {
  onCardClick: (id: string) => void
  onNewDiary: () => void
}

export function DiaryList({ onCardClick, onNewDiary }: DiaryListProps) {
  const entries = useFilteredEntries()

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-5xl">📖</p>
        <p className="mt-4 text-lg font-medium text-gray-700 dark:text-gray-300">아직 일기가 없어요</p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">첫 번째 영어 일기를 써보세요!</p>
        <Button className="mt-6" onClick={onNewDiary}>
          첫 일기 쓰기
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {entries.map((entry) => (
        <DiaryCard key={entry.id} entry={entry} onClick={() => onCardClick(entry.id)} />
      ))}
    </div>
  )
}
