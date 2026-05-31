// Design Ref: §3.1 — 모든 도메인 타입 정의, 외부 의존성 없음 (Domain 레이어)

export type Category =
  | 'Daily'
  | 'Travel'
  | 'Work'
  | 'Study'
  | 'Food'
  | 'Health'
  | string

export const DEFAULT_CATEGORIES: Category[] = [
  'Daily',
  'Travel',
  'Work',
  'Study',
  'Food',
  'Health',
]

export interface GrammarTip {
  original: string
  suggestion: string
  explanation: string
}

export interface AiComment {
  reflection: string
  grammarTips: GrammarTip[]
  generatedAt: string
}

export interface DiaryEntry {
  id: string
  date: string        // 'YYYY-MM-DD'
  title: string
  body: string        // 영어 본문
  reflection: string  // 사용자 작성 반성란
  categories: Category[]
  aiComment?: AiComment
  createdAt: string   // ISO 8601
  updatedAt: string   // ISO 8601
}

export type DiaryEntryInput = Omit<DiaryEntry, 'id' | 'createdAt' | 'updatedAt'>

export type View = 'list' | 'form' | 'detail'

export interface AppState {
  view: View
  selectedEntryId: string | null
  isEditing: boolean
}
