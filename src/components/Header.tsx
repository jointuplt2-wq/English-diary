import { Button } from './ui/Button'

interface HeaderProps {
  onNewDiary: () => void
  isDark: boolean
  onToggleDark: () => void
}

export function Header({ onNewDiary, isDark, onToggleDark }: HeaderProps) {
  return (
    <header className="border-b bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div className="mx-auto flex max-w-3xl items-center justify-between">
        <h1 className="ml-4 flex items-center gap-2 text-lg font-bold text-blue-700 sm:text-xl dark:text-blue-400">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
          </svg>
          English Diary
        </h1>
        <div className="mr-4 flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            {isDark ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
              </svg>
            )}
          </button>
          <Button onClick={onNewDiary} size="sm">
            <span className="hidden sm:inline">+ 새 일기 쓰기</span>
            <span className="sm:hidden">+ 쓰기</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
