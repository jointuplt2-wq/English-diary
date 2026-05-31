import { useState } from 'react'
import type { AiComment } from '../types/diary'
import { useDiaryStore } from '../features/diary/diaryStore'
import { fetchAiFeedback } from '../services/claudeApi'
import { Button } from './ui/Button'
import { LoadingSpinner } from './ui/LoadingSpinner'

interface AiFeedbackProps {
  entryId: string
  body: string
  aiComment?: AiComment
}

export function AiFeedback({ entryId, body, aiComment }: AiFeedbackProps) {
  const setAiComment = useDiaryStore((s) => s.setAiComment)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleRequest() {
    setIsLoading(true)
    setError(null)
    try {
      const comment = await fetchAiFeedback(body)
      setAiComment(entryId, comment)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI 피드백 요청 중 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="rounded-xl border bg-blue-50 p-5 dark:border-blue-800/40 dark:bg-blue-900/20">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
          AI 피드백
        </h2>
        {aiComment && !isLoading && (
          <Button variant="ghost" size="sm" onClick={handleRequest}>
            재생성
          </Button>
        )}
      </div>

      {isLoading && (
        <LoadingSpinner label="AI가 일기를 분석하고 있습니다..." />
      )}

      {!isLoading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20">
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <Button variant="ghost" size="sm" className="mt-2 text-red-600 dark:text-red-400" onClick={handleRequest}>
            다시 시도
          </Button>
        </div>
      )}

      {!isLoading && !error && aiComment && (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-gray-800 dark:text-gray-200">{aiComment.reflection}</p>
          {aiComment.grammarTips.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-blue-500 dark:text-blue-400">문법 &amp; 표현 개선 제안</p>
              <ul className="space-y-2">
                {aiComment.grammarTips.map((tip) => (
                  <li key={tip.original} className="rounded-lg border bg-white p-3 text-sm dark:border-gray-600 dark:bg-gray-800">
                    <p className="text-red-500 line-through">{tip.original}</p>
                    <p className="mt-1 text-green-700 dark:text-green-400">→ {tip.suggestion}</p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{tip.explanation}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-xs text-gray-400 dark:text-gray-500">
            생성: {new Date(aiComment.generatedAt).toLocaleString('ko-KR')}
          </p>
        </div>
      )}

      {!isLoading && !error && !aiComment && (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-blue-500 dark:text-blue-400">
            AI가 영어 일기를 분석해 반성 코멘트와 문법 팁을 제공합니다.
          </p>
          <Button onClick={handleRequest}>AI 피드백 받기</Button>
        </div>
      )}
    </section>
  )
}
