# 영어 일기장 웹앱 Design Document

> **Summary**: React + Vite + Tailwind CSS SPA — 반성란 AI 비서(Claude API), 카테고리 필터, localStorage 영속성
>
> **Project**: english-diary
> **Version**: 0.1.0
> **Author**: jointuplt2@gmail.com
> **Date**: 2026-05-30
> **Status**: Draft
> **Planning Doc**: [english-diary.plan.md](../01-plan/features/english-diary.plan.md)

---

## Context Anchor

> Copied from Plan document.

| Key | Value |
|-----|-------|
| **WHY** | 영어 일기 지속 작성의 동기 부여와 실력 향상을 위해 AI 피드백 + 카테고리 관리 도구가 필요하다 |
| **WHO** | 영어 일기를 습관화하려는 한국어 사용자 (학생, 직장인 등) |
| **RISK** | Claude API 호출 비용 및 레이트 리밋 / localStorage 용량 한계 (~5MB) |
| **SUCCESS** | 일기 CRUD 완성 + 카테고리 필터 동작 + AI 반성 코멘트 수신 성공 |
| **SCOPE** | Phase 1: 일기 CRUD + 카테고리 / Phase 2: AI 반성 비서 통합 |

---

## 1. Overview

### 1.1 Design Goals

- localStorage를 단일 진실의 원천으로 사용하는 오프라인 우선 SPA
- Claude API와의 비동기 통신을 서비스 레이어로 격리하여 컴포넌트 순수성 유지
- Zustand store가 localStorage와 React 상태를 동기화하여 불일치 방지
- Tailwind CSS로 반응형 UI 일관성 확보

### 1.2 Design Principles

- **단일 책임**: 각 컴포넌트는 하나의 역할만 담당
- **불변성 우선**: 상태 업데이트는 항상 새 객체 반환 (spread 사용)
- **API 격리**: Claude API 호출은 `services/claudeApi.ts`에서만 수행

---

## 2. Architecture

### 2.0 Architecture Selection

| 기준 | Option A: Minimal | Option B: Clean | **Option C: Pragmatic ✅** |
|------|:-:|:-:|:-:|
| 신규 파일 수 | ~8 | ~20 | ~14 |
| 복잡도 | 낮음 | 높음 | 중간 |
| 유지보수성 | 낮음 | 높음 | **높음** |
| 개발 속도 | 빠름 | 느림 | **중간** |

**Selected**: Option C — Pragmatic Balance
**Rationale**: 개인 SPA 프로젝트에서 서비스 레이어와 Zustand store를 분리하면 충분히 유지보수 가능하면서도 Clean Architecture의 과도한 boilerplate를 피할 수 있다.

### 2.1 Component Diagram

```
┌─────────────────────────────────────────────┐
│                  Browser                     │
│                                             │
│  ┌──────────────┐    ┌──────────────────┐   │
│  │  React SPA   │    │   localStorage   │   │
│  │  (Vite)      │◄──►│  (영속 저장소)    │   │
│  └──────┬───────┘    └──────────────────┘   │
│         │                                   │
│  ┌──────▼───────────────────────────────┐   │
│  │           Zustand Store              │   │
│  │  entries[] / categories[] / filters  │   │
│  └──────────────────────────────────────┘   │
│         │                                   │
│  ┌──────▼───────────────────────────────┐   │
│  │        services/claudeApi.ts         │   │
│  └──────────────┬───────────────────────┘   │
└─────────────────┼───────────────────────────┘
                  │ HTTPS
          ┌───────▼────────┐
          │  Claude API    │
          │ (Anthropic)    │
          └────────────────┘
```

### 2.2 Data Flow

```
사용자 입력
  → DiaryForm (react-hook-form 검증)
  → useDiary 훅 (비즈니스 로직)
  → diaryStore (Zustand)
  → storage.ts (localStorage 직렬화)
  → 상태 업데이트 → 컴포넌트 리렌더

AI 피드백 요청
  → AiFeedback 컴포넌트의 버튼 클릭
  → claudeApi.ts (fetch + 스트리밍 or 단일 응답)
  → 응답을 diaryStore에 저장 (entry.aiComment 필드)
  → AiFeedback 컴포넌트에 렌더
```

### 2.3 Dependencies

| 패키지 | 버전 | 용도 |
|--------|------|------|
| react | ^18 | UI 프레임워크 |
| vite | ^5 | 빌드 도구 |
| zustand | ^4 | 상태 관리 |
| react-hook-form | ^7 | 폼 검증 |
| tailwindcss | ^3 | 스타일링 |
| @anthropic-ai/sdk | ^0.24 | Claude API 클라이언트 (또는 native fetch) |
| vitest | ^1 | 단위 테스트 |
| @testing-library/react | ^14 | 컴포넌트 테스트 |

---

## 3. Data Model

### 3.1 Entity Definition

```typescript
// src/types/diary.ts

export type Category =
  | 'Daily'
  | 'Travel'
  | 'Work'
  | 'Study'
  | 'Food'
  | 'Health'
  | string; // 커스텀 카테고리

export interface DiaryEntry {
  id: string;           // crypto.randomUUID()
  date: string;         // 'YYYY-MM-DD'
  title: string;
  body: string;         // 영어 본문
  reflection: string;  // 반성란 (사용자 작성)
  categories: Category[];
  aiComment?: AiComment; // AI 반성 코멘트 (선택적)
  createdAt: string;    // ISO 8601
  updatedAt: string;    // ISO 8601
}

export interface AiComment {
  reflection: string;     // 전반적 반성 코멘트 (한국어)
  grammarTips: GrammarTip[]; // 문법/표현 개선 제안
  generatedAt: string;    // ISO 8601
}

export interface GrammarTip {
  original: string;       // 원문 문장
  suggestion: string;     // 개선 제안
  explanation: string;    // 설명 (한국어)
}

export interface DiaryStore {
  entries: DiaryEntry[];
  categories: Category[];
  activeFilters: Category[];
  // actions
  addEntry: (entry: Omit<DiaryEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateEntry: (id: string, patch: Partial<DiaryEntry>) => void;
  deleteEntry: (id: string) => void;
  setAiComment: (id: string, comment: AiComment) => void;
  toggleFilter: (category: Category) => void;
  clearFilters: () => void;
  addCategory: (category: string) => void;
}
```

### 3.2 localStorage 스키마

```
Key: 'english-diary-entries'
Value: JSON.stringify(DiaryEntry[])

Key: 'english-diary-categories'
Value: JSON.stringify(string[])  // 커스텀 카테고리만 저장
```

---

## 4. API Specification (Claude API)

### 4.1 AI 피드백 요청

**Endpoint**: `https://api.anthropic.com/v1/messages`  
**Auth**: `x-api-key: ${import.meta.env.VITE_CLAUDE_API_KEY}`  
**Model**: `claude-haiku-4-5-20251001` (비용 효율)

**Request Body:**
```json
{
  "model": "claude-haiku-4-5-20251001",
  "max_tokens": 1024,
  "messages": [
    {
      "role": "user",
      "content": "다음 영어 일기를 읽고 한국어로 반성 코멘트와 문법 개선 제안을 JSON 형식으로 제공해 주세요.\n\n일기:\n{body}\n\n응답 형식:\n{\"reflection\": \"...\", \"grammarTips\": [{\"original\": \"...\", \"suggestion\": \"...\", \"explanation\": \"...\"}]}"
    }
  ]
}
```

**Response (파싱 후):**
```typescript
interface ClaudeResponse {
  reflection: string;
  grammarTips: Array<{
    original: string;
    suggestion: string;
    explanation: string;
  }>;
}
```

**Error Handling:**
- `401`: API 키 오류 → "API 키를 확인해주세요" 메시지
- `429`: 레이트 리밋 → "잠시 후 다시 시도해주세요" + 재시도 버튼
- `5xx`: 서버 오류 → "Claude API 오류. 나중에 다시 시도해주세요"
- `network error`: 오프라인 → "인터넷 연결을 확인해주세요"

---

## 5. UI/UX Design

### 5.1 화면 구조

```
┌─────────────────────────────────────┐
│  Header: "English Diary" + 새 글 버튼 │
├─────────────────────────────────────┤
│  CategoryFilter (태그 버튼 가로 스크롤)  │
├─────────────────────────────────────┤
│                                     │
│  DiaryList                          │
│  ┌──────────┐  ┌──────────┐         │
│  │ DiaryCard│  │ DiaryCard│         │
│  │ 날짜/제목  │  │ 날짜/제목  │         │
│  │ 카테고리   │  │ 카테고리   │         │
│  └──────────┘  └──────────┘         │
│                                     │
└─────────────────────────────────────┘

[일기 상세 / 작성 / 수정 → Modal 또는 별도 뷰]
```

### 5.2 User Flow

```
홈(목록)
  ├─ 카테고리 필터 선택 → 목록 즉시 필터링
  ├─ "새 일기" 클릭 → DiaryForm (작성 모드)
  │   └─ 저장 → 목록으로 복귀
  └─ DiaryCard 클릭 → DiaryDetail
      ├─ "수정" 클릭 → DiaryForm (수정 모드)
      ├─ "삭제" 클릭 → ConfirmModal → 목록으로 복귀
      └─ "AI 피드백 받기" → 로딩 → AiFeedback 표시
```

### 5.3 컴포넌트 목록

| 컴포넌트 | 경로 | 역할 |
|---------|------|------|
| `App` | `src/App.tsx` | 라우팅, 뷰 전환 |
| `Header` | `src/components/Header.tsx` | 타이틀, 새 글 버튼 |
| `CategoryFilter` | `src/components/CategoryFilter.tsx` | 카테고리 태그 필터 바 |
| `DiaryList` | `src/components/DiaryList.tsx` | 필터된 일기 카드 그리드 |
| `DiaryCard` | `src/components/DiaryCard.tsx` | 목록의 단일 일기 카드 |
| `DiaryForm` | `src/components/DiaryForm.tsx` | 작성/수정 폼 |
| `DiaryDetail` | `src/components/DiaryDetail.tsx` | 상세 보기 |
| `AiFeedback` | `src/components/AiFeedback.tsx` | AI 코멘트 표시 + 버튼 |
| `ConfirmModal` | `src/components/ui/ConfirmModal.tsx` | 삭제 확인 모달 |
| `Badge` | `src/components/ui/Badge.tsx` | 카테고리 태그 배지 |
| `Button` | `src/components/ui/Button.tsx` | 공통 버튼 |
| `LoadingSpinner` | `src/components/ui/LoadingSpinner.tsx` | AI 로딩 상태 |

### 5.4 Page UI Checklist

#### 홈 (목록 뷰)

- [ ] Header: "English Diary" 타이틀 텍스트
- [ ] Button: "새 일기 쓰기" (우상단 또는 헤더 내)
- [ ] CategoryFilter: 카테고리 태그 버튼 목록 (기본 6개 + 커스텀)
- [ ] CategoryFilter: 선택된 필터 시각적 강조 (배경색 변경)
- [ ] CategoryFilter: "전체" 초기화 버튼
- [ ] DiaryList: 일기 카드 그리드 (2열, 모바일 1열)
- [ ] DiaryCard: 날짜 표시 (YYYY-MM-DD)
- [ ] DiaryCard: 제목 표시 (1-2줄 truncate)
- [ ] DiaryCard: 카테고리 Badge 표시 (최대 3개)
- [ ] DiaryCard: 반성란 유무 아이콘 (선택적)
- [ ] DiaryCard: AI 피드백 유무 아이콘 (선택적)
- [ ] EmptyState: 일기 없을 때 안내 메시지 + 첫 일기 쓰기 버튼

#### 일기 작성/수정 폼

- [ ] Input: 날짜 (date picker, 기본값 오늘)
- [ ] Input: 제목 (text, 필수)
- [ ] Textarea: 영어 본문 (최소 4줄 높이)
- [ ] MultiSelect: 카테고리 태그 선택 (체크박스 또는 토글 버튼)
- [ ] Input: 커스텀 카테고리 추가 입력란
- [ ] Textarea: 반성란 (선택, 한국어/영어 자유)
- [ ] Button: "저장" (primary)
- [ ] Button: "취소" (secondary)
- [ ] ValidationError: 필수 필드 미입력 시 오류 메시지

#### 일기 상세 뷰

- [ ] Text: 날짜
- [ ] Text: 제목
- [ ] Badge: 카테고리 태그들
- [ ] Text: 영어 본문 (전체 표시)
- [ ] Section: 반성란 (내용 있을 때만 표시)
- [ ] Button: "AI 피드백 받기" (아직 받지 않은 경우)
- [ ] LoadingSpinner: AI 요청 중
- [ ] AiFeedback: 반성 코멘트 텍스트 (받은 경우)
- [ ] AiFeedback: 문법 팁 목록 (original / suggestion / explanation)
- [ ] Button: "AI 피드백 재생성" (이미 받은 경우)
- [ ] Button: "수정"
- [ ] Button: "삭제" (ConfirmModal 트리거)
- [ ] Button: "목록으로"

---

## 6. Error Handling

### 6.1 에러 분류

| 상황 | 원인 | 처리 방법 |
|------|------|----------|
| localStorage 저장 실패 | 용량 초과 (>4.5MB) | 경고 토스트 + 용량 정리 안내 |
| Claude API 401 | API 키 오류 | 에러 메시지 + 설정 안내 |
| Claude API 429 | 레이트 리밋 | 재시도 버튼 + 대기 시간 표시 |
| Claude API 5xx | 서버 오류 | 에러 메시지 + 나중에 다시 시도 안내 |
| 네트워크 오류 | 오프라인 | 오프라인 배너 표시 |
| 폼 검증 실패 | 필수 입력 누락 | 필드별 인라인 오류 메시지 |
| JSON 파싱 실패 | AI 응답 형식 오류 | "응답 파싱 실패" 메시지 + 원문 표시 |

### 6.2 에러 표시 패턴

```typescript
// 토스트 알림 (비침습적)
type ToastType = 'success' | 'error' | 'warning' | 'info'

// 인라인 에러 (폼)
// react-hook-form의 formState.errors 활용

// 블로킹 에러 (AI 응답 영역)
// AiFeedback 컴포넌트 내 ErrorState 컴포넌트
```

---

## 7. Security Considerations

- [ ] `VITE_CLAUDE_API_KEY`는 `.env.local`에만 저장, `.gitignore`에 포함
- [ ] XSS 방지: 사용자 입력을 `dangerouslySetInnerHTML` 없이 텍스트로만 렌더
- [ ] API 키 클라이언트 노출: 개인 프로젝트 전제 (배포 시 프록시 서버 권장)
- [ ] localStorage 데이터: 민감 정보 없음 (개인 일기, 로컬 전용)
- [ ] 입력 길이 제한: 제목 100자, 본문 5000자, 반성란 2000자

---

## 8. Test Plan

### 8.1 Test Scope

| 타입 | 대상 | 도구 |
|------|------|------|
| L1: 단위 테스트 | storage.ts, diaryStore, claudeApi 파싱 로직 | Vitest |
| L2: 컴포넌트 테스트 | CategoryFilter 필터링, DiaryForm 검증 | Vitest + Testing Library |
| L3: E2E (선택) | 일기 작성 → 저장 → 필터 → 확인 전체 플로우 | Playwright |

### 8.2 L1: 단위 테스트 시나리오

| # | 대상 | 테스트 설명 | 예상 결과 |
|---|------|-----------|---------|
| 1 | `storage.ts` | `saveEntries` → `loadEntries` 왕복 | 저장된 데이터 동일하게 복원 |
| 2 | `storage.ts` | 용량 초과 시 에러 throw | `StorageQuotaError` 발생 |
| 3 | `diaryStore` | `addEntry` → entries 배열에 추가됨 | length 1 증가, id/createdAt 자동 생성 |
| 4 | `diaryStore` | `updateEntry` → 기존 객체 불변성 유지 | 원본 객체 참조 변경됨 |
| 5 | `diaryStore` | `toggleFilter` → activeFilters 토글 | 추가/제거 정상 동작 |
| 6 | `claudeApi.ts` | 정상 JSON 응답 파싱 | `AiComment` 객체 반환 |
| 7 | `claudeApi.ts` | 잘못된 JSON 응답 | 에러 throw |

### 8.3 L2: 컴포넌트 테스트 시나리오

| # | 컴포넌트 | 액션 | 예상 결과 |
|---|---------|------|---------|
| 1 | `CategoryFilter` | 카테고리 클릭 | `toggleFilter` 호출, 버튼 스타일 변경 |
| 2 | `CategoryFilter` | "전체" 클릭 | `clearFilters` 호출 |
| 3 | `DiaryForm` | 제목 없이 저장 | 에러 메시지 표시 |
| 4 | `DiaryForm` | 전체 입력 후 저장 | `addEntry` 호출, 폼 초기화 |
| 5 | `DiaryList` | 필터 적용 시 | 해당 카테고리 일기만 렌더 |

### 8.4 L3: E2E 시나리오

| # | 시나리오 | 단계 | 성공 기준 |
|---|---------|------|---------|
| 1 | 일기 작성 전체 플로우 | 새 글 버튼 → 폼 작성 → 저장 → 목록 확인 | 카드에 제목/카테고리 표시 |
| 2 | 카테고리 필터 | Study 태그 클릭 → 목록 변경 | Study 일기만 표시 |
| 3 | AI 피드백 | 상세 뷰 → AI 버튼 클릭 → 응답 확인 | 반성 코멘트 + 팁 표시 |
| 4 | 삭제 | 삭제 버튼 → 모달 확인 → 목록 | 해당 카드 사라짐 |

### 8.5 Seed Data

| 항목 | 최소 수량 | 필수 필드 |
|------|---------|---------|
| DiaryEntry | 5개 이상 | 날짜, 제목, 본문, 카테고리 최소 1개 |
| Category 다양성 | 3가지 이상 | Daily, Study, Travel 포함 |

---

## 9. Clean Architecture — Layer Assignment

### 9.1 레이어 구조

| 레이어 | 역할 | 위치 |
|--------|------|------|
| **Presentation** | 컴포넌트, 페이지 뷰 | `src/components/`, `src/App.tsx` |
| **Application** | 비즈니스 로직, 훅 | `src/features/diary/` |
| **Domain** | 타입, 엔티티 | `src/types/` |
| **Infrastructure** | localStorage, Claude API | `src/lib/`, `src/services/` |

### 9.2 레이어별 파일 배정

| 파일 | 레이어 | 설명 |
|------|--------|------|
| `components/DiaryCard.tsx` | Presentation | 카드 UI 렌더만 담당 |
| `components/DiaryForm.tsx` | Presentation | 폼 UI + react-hook-form |
| `components/AiFeedback.tsx` | Presentation | AI 결과 표시 |
| `features/diary/useDiary.ts` | Application | CRUD 훅, 필터 로직 |
| `features/diary/diaryStore.ts` | Application | Zustand store |
| `types/diary.ts` | Domain | 타입 정의만 (의존성 없음) |
| `lib/storage.ts` | Infrastructure | localStorage read/write |
| `services/claudeApi.ts` | Infrastructure | Claude API fetch |

---

## 10. Coding Convention

### 10.1 명명 규칙

| 대상 | 규칙 | 예시 |
|------|------|------|
| 컴포넌트 | PascalCase | `DiaryCard`, `AiFeedback` |
| 훅 | camelCase + `use` 접두사 | `useDiary`, `useAiFeedback` |
| 타입/인터페이스 | PascalCase | `DiaryEntry`, `AiComment` |
| 상수 | UPPER_SNAKE_CASE | `MAX_BODY_LENGTH`, `DEFAULT_CATEGORIES` |
| 파일(컴포넌트) | PascalCase.tsx | `DiaryCard.tsx` |
| 파일(유틸) | camelCase.ts | `storage.ts`, `claudeApi.ts` |

### 10.2 환경변수

| 변수 | 용도 | 주의 |
|------|------|------|
| `VITE_CLAUDE_API_KEY` | Claude API 인증 | 클라이언트 노출됨, 개인 프로젝트 한정 |

---

## 11. Implementation Guide

### 11.1 최종 파일 구조

```
english-diary/
├── src/
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── CategoryFilter.tsx
│   │   ├── DiaryList.tsx
│   │   ├── DiaryCard.tsx
│   │   ├── DiaryForm.tsx
│   │   ├── DiaryDetail.tsx
│   │   ├── AiFeedback.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Badge.tsx
│   │       ├── ConfirmModal.tsx
│   │       └── LoadingSpinner.tsx
│   ├── features/diary/
│   │   ├── diaryStore.ts     # Zustand store + localStorage 동기화
│   │   └── useDiary.ts       # CRUD + 필터 훅
│   ├── services/
│   │   └── claudeApi.ts      # Claude API fetch 서비스
│   ├── types/
│   │   └── diary.ts          # 모든 타입 정의
│   ├── lib/
│   │   └── storage.ts        # localStorage 헬퍼
│   ├── App.tsx               # 뷰 전환 로직
│   └── main.tsx
├── src/test/
│   ├── storage.test.ts
│   ├── diaryStore.test.ts
│   └── claudeApi.test.ts
├── .env.local                # VITE_CLAUDE_API_KEY (gitignore)
├── .env.example              # 키 이름만 공개
├── vite.config.ts
├── tailwind.config.ts
└── package.json
```

### 11.2 구현 순서

1. [ ] **M1: 프로젝트 초기화** — Vite + React + TS + Tailwind + Zustand 설치
2. [ ] **M2: 도메인 레이어** — `types/diary.ts` 타입 정의
3. [ ] **M3: 인프라 레이어** — `lib/storage.ts` localStorage 헬퍼
4. [ ] **M4: 애플리케이션 레이어** — `features/diary/diaryStore.ts` + `useDiary.ts`
5. [ ] **M5: UI 기반 컴포넌트** — `ui/Button`, `ui/Badge`, `ui/Modal`, `ui/LoadingSpinner`
6. [ ] **M6: 핵심 컴포넌트** — `DiaryForm`, `DiaryCard`, `DiaryList`, `CategoryFilter`
7. [ ] **M7: 상세/AI 컴포넌트** — `DiaryDetail`, `AiFeedback`, `services/claudeApi.ts`
8. [ ] **M8: App 통합 + 반응형** — `App.tsx` 라우팅/뷰 전환, 모바일 CSS
9. [ ] **M9: 테스트** — Vitest 단위 테스트 작성 및 통과

### 11.3 Session Guide

#### Module Map

| 모듈 | Scope Key | 설명 | 예상 턴 수 |
|------|-----------|------|:--------:|
| 프로젝트 초기화 + 타입 + 스토리지 | `module-1` | M1~M3: 환경 구성, 타입, localStorage | 20~25 |
| Zustand store + 기본 UI | `module-2` | M4~M5: 상태 관리, 공통 UI 컴포넌트 | 25~30 |
| 핵심 기능 컴포넌트 | `module-3` | M6: DiaryForm, DiaryCard, DiaryList, CategoryFilter | 30~40 |
| AI 통합 + 앱 완성 | `module-4` | M7~M9: AiFeedback, claudeApi, App 통합, 테스트 | 30~40 |

#### Recommended Session Plan

| 세션 | 단계 | Scope | 예상 턴 |
|------|------|-------|:------:|
| Session 1 | Plan + Design | 전체 (현재 완료) | 30~35 |
| Session 2 | Do | `--scope module-1,module-2` | 40~50 |
| Session 3 | Do | `--scope module-3` | 35~45 |
| Session 4 | Do | `--scope module-4` | 35~45 |
| Session 5 | Check + Report | 전체 | 25~35 |

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-05-30 | Initial draft (Option C: Pragmatic) | jointuplt2@gmail.com |
