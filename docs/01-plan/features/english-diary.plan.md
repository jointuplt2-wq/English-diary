# 영어 일기장 웹앱 Planning Document

> **Summary**: React + Tailwind CSS로 만드는 영어 일기장 — 반성란 AI 비서, 카테고리 필터 포함
>
> **Project**: english-diary
> **Version**: 0.1.0
> **Author**: jointuplt2@gmail.com
> **Date**: 2026-05-30
> **Status**: Draft

---

## Executive Summary

| Perspective | Content |
|-------------|---------|
| **Problem** | 영어 일기를 꾸준히 쓰고 싶지만, 반성·개선 포인트를 스스로 찾기 어렵고 일기를 카테고리별로 돌아보기 불편하다 |
| **Solution** | React SPA + localStorage로 가볍게 구동되는 일기장에, Claude API를 활용한 AI 반성 비서와 카테고리 태그 필터를 제공한다 |
| **Function/UX Effect** | 일기 작성 → AI가 한국어로 반성 코멘트·문법 피드백 제공 → 카테고리 필터로 원하는 주제 일기만 빠르게 열람 |
| **Core Value** | 영어 쓰기 습관 형성 + AI 즉각 피드백으로 실력 향상 동기 강화 |

---

## Context Anchor

> Auto-generated from Executive Summary. Propagated to Design/Do documents for context continuity.

| Key | Value |
|-----|-------|
| **WHY** | 영어 일기 지속 작성의 동기 부여와 실력 향상을 위해 AI 피드백 + 카테고리 관리 도구가 필요하다 |
| **WHO** | 영어 일기를 습관화하려는 한국어 사용자 (학생, 직장인 등) |
| **RISK** | Claude API 호출 비용 및 레이트 리밋 / localStorage 용량 한계 (~5MB) |
| **SUCCESS** | 일기 CRUD 완성 + 카테고리 필터 동작 + AI 반성 코멘트 수신 성공 |
| **SCOPE** | Phase 1: 일기 CRUD + 카테고리 / Phase 2: AI 반성 비서 통합 |

---

## 1. Overview

### 1.1 Purpose

영어 일기를 매일 작성하고, AI의 즉각적인 피드백(반성 코멘트, 문법 제안)을 받으며, 카테고리별로 일기를 관리할 수 있는 React 웹앱을 제공한다.

### 1.2 Background

- 영어 일기는 꾸준히 쓰는 것이 핵심이지만, 혼자 쓰면 피드백 없이 같은 실수를 반복하기 쉽다.
- 카테고리 없이 일기가 쌓이면 나중에 특정 주제의 일기를 찾기 어렵다.
- 별도 서버 없이 브라우저에서 즉시 사용할 수 있어야 진입 장벽이 낮다.

### 1.3 Related Documents

- 설계 문서: `docs/02-design/features/english-diary.design.md` (예정)

---

## 2. Scope

### 2.1 In Scope

- [x] 일기 작성 (날짜, 제목, 영어 본문, 카테고리 태그, 반성란)
- [x] 일기 목록 조회 (카드 형태, 날짜 역순)
- [x] 카테고리 필터링 (태그 기반 다중 필터)
- [x] 일기 상세 보기, 수정, 삭제
- [x] AI 반성 비서: Claude API로 영어 본문 분석 → 한국어 반성 코멘트 + 문법 피드백
- [x] localStorage 영속성 (새로고침 후에도 유지)
- [x] 반응형 UI (모바일 대응)

### 2.2 Out of Scope

- 로그인/회원가입 (로컬 단일 사용자 전제)
- 서버사이드 DB 저장
- 일기 검색 (텍스트 전문 검색)
- 다국어 지원 (영어/한국어 외)
- 이미지 첨부
- 일기 내보내기(Export)

---

## 3. Requirements

### 3.1 Functional Requirements

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| FR-01 | 일기 작성 폼: 날짜(기본값 오늘), 제목, 영어 본문(textarea), 카테고리 태그(복수 선택), 반성란(textarea) | High | Pending |
| FR-02 | 일기 저장: localStorage에 JSON 배열로 저장 (id, createdAt, updatedAt 자동 생성) | High | Pending |
| FR-03 | 일기 목록: 날짜 역순 정렬, 제목/날짜/카테고리 태그 표시 카드 UI | High | Pending |
| FR-04 | 카테고리 필터: 상단 필터 바에서 카테고리 태그 선택 → 목록 즉시 필터링 | High | Pending |
| FR-05 | 일기 상세 보기: 전체 내용(영어 본문, 반성란, AI 코멘트) 표시 | High | Pending |
| FR-06 | 일기 수정: 기존 내용 불러와 편집 후 저장 | Medium | Pending |
| FR-07 | 일기 삭제: 확인 모달 후 삭제 | Medium | Pending |
| FR-08 | AI 반성 비서: "AI 피드백 받기" 버튼 → Claude API 호출 → 반성란 옆에 코멘트 표시 (한국어) | High | Pending |
| FR-09 | AI 응답: 1) 전반적 반성 코멘트 2) 문법/표현 개선 제안 2~3개 포함 | High | Pending |
| FR-10 | 카테고리 관리: 기본 카테고리 제공 (Daily, Travel, Work, Study, Food, Health) + 커스텀 추가 | Medium | Pending |

### 3.2 Non-Functional Requirements

| Category | Criteria | Measurement Method |
|----------|----------|-------------------|
| Performance | 목록 렌더링 < 300ms (일기 100개 기준) | Chrome DevTools |
| Accessibility | 키보드 탐색 가능, 색상 대비 WCAG AA | axe 브라우저 확장 |
| Storage | localStorage 사용량 표시, 4MB 초과 시 경고 | 직접 계산 |
| API | Claude API 호출 로딩 상태 표시, 오류 시 메시지 표시 | 수동 테스트 |
| Responsive | 모바일(375px) ~ 데스크탑(1440px) 정상 표시 | Chrome 반응형 모드 |

---

## 4. Success Criteria

### 4.1 Definition of Done

- [ ] 모든 FR-01 ~ FR-10 구현 완료
- [ ] 페이지 새로고침 후 데이터 유지 확인
- [ ] AI 피드백 정상 수신 및 표시 확인
- [ ] 카테고리 필터 즉각 반영 확인
- [ ] 모바일 레이아웃 깨짐 없음 확인

### 4.2 Quality Criteria

- [ ] 빌드 오류 없음 (`npm run build` 성공)
- [ ] ESLint 오류 없음
- [ ] 컴포넌트 단위 테스트 (핵심 로직: 필터, localStorage 헬퍼)
- [ ] Claude API 키는 환경변수로만 사용 (하드코딩 금지)

---

## 5. Risks and Mitigation

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Claude API 키 노출 | High | Medium | `.env.local`에 저장, `.gitignore` 처리, Vite 환경변수 사용 |
| localStorage 용량 초과 (5MB) | Medium | Low | 저장 전 용량 체크, 초과 시 사용자 경고 + 오래된 항목 정리 안내 |
| Claude API 레이트 리밋 | Medium | Medium | 버튼 비활성화 + 로딩 스피너, 오류 메시지 표시 |
| React 상태와 localStorage 불일치 | Medium | Low | 단일 커스텀 훅(`useDiary`)으로 상태+저장 동시 관리 |

---

## 6. Impact Analysis

### 6.1 Changed Resources

| Resource | Type | Change Description |
|----------|------|--------------------|
| localStorage `english-diary-entries` | Browser Storage | 신규 생성 — 일기 JSON 배열 저장 |
| localStorage `english-diary-categories` | Browser Storage | 신규 생성 — 커스텀 카테고리 목록 저장 |
| `.env.local` `VITE_CLAUDE_API_KEY` | Config | 신규 생성 — Claude API 키 |

### 6.2 Current Consumers

신규 프로젝트이므로 기존 소비자 없음.

### 6.3 Verification

- [ ] 빌드 환경에서 API 키 환경변수 정상 주입 확인
- [ ] 다른 탭에서 localStorage 변경 시 앱 상태 영향 없음 확인

---

## 7. Architecture Considerations

### 7.1 Project Level Selection

| Level | Characteristics | Recommended For | Selected |
|-------|-----------------|-----------------|:--------:|
| **Starter** | 단순 구조 (`components/`, `lib/`, `types/`) | 정적 사이트, 포트폴리오 | ☐ |
| **Dynamic** | 기능 기반 모듈, 외부 API 통합 | 백엔드 없는 SPA, 외부 API 활용 앱 | ✅ |
| **Enterprise** | 엄격한 레이어 분리, DI | 대형 시스템 | ☐ |

**Dynamic 선택 이유**: localStorage + Claude API 통합이 있으므로 서비스 레이어가 필요하지만, 풀스택 BaaS까지는 불필요.

### 7.2 Key Architectural Decisions

| Decision | Options | Selected | Rationale |
|----------|---------|----------|-----------|
| Framework | Next.js / React+Vite / Vue | **React + Vite** | SPA 특성, 빠른 개발, 서버 불필요 |
| State Management | Context / Zustand / Redux | **Zustand** | 간결한 API, localStorage 미들웨어 내장 지원 |
| API Client | fetch / axios | **fetch (native)** | 외부 의존성 최소화, Claude API 단일 호출 |
| Form Handling | react-hook-form / native | **react-hook-form** | 검증 처리 편리 |
| Styling | Tailwind / CSS Modules | **Tailwind CSS** | 사용자 선택 |
| Testing | Vitest / Jest | **Vitest** | Vite 프로젝트와 통합 자연스러움 |
| Storage | localStorage / IndexedDB | **localStorage** | 사용자 선택, 간단한 구현 |

### 7.3 Folder Structure Preview

```
english-diary/
├── src/
│   ├── components/          # 재사용 UI 컴포넌트
│   │   ├── DiaryCard.tsx
│   │   ├── DiaryForm.tsx
│   │   ├── CategoryFilter.tsx
│   │   ├── AiFeedback.tsx
│   │   └── ui/              # 기본 UI (Button, Modal, Badge)
│   ├── features/
│   │   └── diary/
│   │       ├── useDiary.ts      # 일기 CRUD 훅
│   │       └── diaryStore.ts    # Zustand store
│   ├── services/
│   │   └── claudeApi.ts     # Claude API 호출 서비스
│   ├── types/
│   │   └── diary.ts         # Diary, Category 타입 정의
│   ├── lib/
│   │   └── storage.ts       # localStorage 헬퍼
│   ├── App.tsx
│   └── main.tsx
├── .env.local               # VITE_CLAUDE_API_KEY
└── vite.config.ts
```

---

## 8. Convention Prerequisites

### 8.1 Conventions to Define

| Category | Rule |
|----------|------|
| **Naming** | 컴포넌트 PascalCase, 훅 camelCase + `use` 접두사, 타입 PascalCase |
| **Folder** | 기능별 `features/`, 재사용 `components/`, 외부 API `services/` |
| **Env vars** | `VITE_` 접두사 필수 (Vite 규칙) |
| **Immutability** | 상태 업데이트 시 항상 새 객체 반환 (spread 사용) |
| **Error handling** | try/catch + 사용자 친화적 에러 메시지 표시 |

### 8.2 Environment Variables

| Variable | Purpose | Scope |
|----------|---------|-------|
| `VITE_CLAUDE_API_KEY` | Claude API 인증 | Client (주의: Vite는 클라이언트에 노출됨 — 개인 프로젝트 한정) |

---

## 9. Next Steps

1. [ ] 설계 문서 작성: `/pdca design english-diary`
2. [ ] Vite + React 프로젝트 초기화
3. [ ] 구현 시작: `/pdca do english-diary`

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-05-30 | Initial draft | jointuplt2@gmail.com |
