import { useState } from 'react'
import type { AppState, DiaryEntry } from './types/diary'
import { useDiaryStore } from './features/diary/diaryStore'
import { useDarkMode } from './hooks/useDarkMode'
import { Header } from './components/Header'
import { CategoryFilter } from './components/CategoryFilter'
import { DiaryList } from './components/DiaryList'
import { DiaryForm } from './components/DiaryForm'
import { DiaryDetail } from './components/DiaryDetail'

export default function App() {
  const { isDark, toggle: toggleDark } = useDarkMode()
  const [appState, setAppState] = useState<AppState>({
    view: 'list',
    selectedEntryId: null,
    isEditing: false,
  })

  const entries = useDiaryStore((s) => s.entries)
  const storageError = useDiaryStore((s) => s.storageError)
  const clearStorageError = useDiaryStore((s) => s.clearStorageError)

  const selectedEntry: DiaryEntry | undefined = appState.selectedEntryId
    ? entries.find((e) => e.id === appState.selectedEntryId)
    : undefined

  function goToList() {
    setAppState({ view: 'list', selectedEntryId: null, isEditing: false })
  }

  function goToCreate() {
    setAppState({ view: 'form', selectedEntryId: null, isEditing: false })
  }

  function goToDetail(id: string) {
    setAppState({ view: 'detail', selectedEntryId: id, isEditing: false })
  }

  function goToEdit(id: string) {
    setAppState({ view: 'form', selectedEntryId: id, isEditing: true })
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header onNewDiary={goToCreate} isDark={isDark} onToggleDark={toggleDark} />

      {appState.view === 'list' && <CategoryFilter />}

      <main className="mx-auto max-w-3xl px-3 py-4 sm:px-4 sm:py-6">
        {storageError && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 dark:border-red-800 dark:bg-red-900/20">
            <p className="text-sm text-red-700 dark:text-red-300">{storageError}</p>
            <button
              type="button"
              onClick={clearStorageError}
              className="ml-4 text-sm text-red-400 hover:text-red-600"
            >
              ✕
            </button>
          </div>
        )}

        {appState.view === 'list' && (
          <DiaryList onCardClick={goToDetail} onNewDiary={goToCreate} />
        )}

        {appState.view === 'form' && (!appState.isEditing || selectedEntry) && (
          <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-6 dark:border-gray-700 dark:bg-gray-800">
            <DiaryForm
              mode={appState.isEditing ? 'edit' : 'create'}
              initialData={appState.isEditing ? selectedEntry : undefined}
              onSave={goToList}
              onCancel={goToList}
            />
          </div>
        )}

        {appState.view === 'form' && appState.isEditing && !selectedEntry && (
          <div className="py-20 text-center">
            <p className="text-gray-500 dark:text-gray-400">일기를 찾을 수 없습니다.</p>
            <button type="button" onClick={goToList} className="mt-4 text-sm text-blue-500 underline">
              목록으로 돌아가기
            </button>
          </div>
        )}

        {appState.view === 'detail' && selectedEntry && (
          <DiaryDetail
            entry={selectedEntry}
            onEdit={() => goToEdit(selectedEntry.id)}
            onDelete={goToList}
            onBack={goToList}
          />
        )}
      </main>
    </div>
  )
}
