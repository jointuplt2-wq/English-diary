import { describe, expect, it } from 'vitest'
import { ClaudeApiError, parseAiResponse } from '../services/claudeApi'

describe('claudeApi — parseAiResponse', () => {
  it('정상 JSON 응답 → AiComment 반환', () => {
    const raw = JSON.stringify({
      reflection: '오늘 일기를 잘 썼습니다.',
      grammarTips: [
        {
          original: 'I go to school yesterday.',
          suggestion: 'I went to school yesterday.',
          explanation: '"go"는 현재형입니다. 과거 사건에는 "went"를 사용하세요.',
        },
      ],
    })
    const result = parseAiResponse(raw)
    expect(result.reflection).toBe('오늘 일기를 잘 썼습니다.')
    expect(result.grammarTips).toHaveLength(1)
    expect(result.grammarTips[0].original).toBe('I go to school yesterday.')
    expect(result.grammarTips[0].suggestion).toBe('I went to school yesterday.')
    expect(result.generatedAt).toBeTruthy()
  })

  it('JSON 앞뒤에 텍스트가 있어도 파싱 성공', () => {
    const jsonPart = JSON.stringify({ reflection: '잘 썼어요.', grammarTips: [] })
    const raw = `분석 결과입니다:\n${jsonPart}\n감사합니다.`
    const result = parseAiResponse(raw)
    expect(result.reflection).toBe('잘 썼어요.')
    expect(result.grammarTips).toHaveLength(0)
  })

  it('grammarTips 없어도 빈 배열로 처리', () => {
    const raw = JSON.stringify({ reflection: '좋아요.', grammarTips: null })
    const result = parseAiResponse(raw)
    expect(result.grammarTips).toEqual([])
  })

  it('필수 필드 없는 grammarTip 항목은 필터링', () => {
    const raw = JSON.stringify({
      reflection: '좋아요.',
      grammarTips: [
        { original: 'text', suggestion: 'fix', explanation: 'because' },
        { original: 'incomplete' },
      ],
    })
    const result = parseAiResponse(raw)
    expect(result.grammarTips).toHaveLength(1)
  })

  it('JSON 없는 응답 → ClaudeApiError(parse) throw', () => {
    expect(() => parseAiResponse('이건 JSON이 아닙니다')).toThrow(ClaudeApiError)
    try {
      parseAiResponse('no json here')
    } catch (err) {
      expect(err).toBeInstanceOf(ClaudeApiError)
      expect((err as ClaudeApiError).code).toBe('parse')
    }
  })

  it('잘못된 JSON → ClaudeApiError(parse) throw', () => {
    expect(() => parseAiResponse('{ invalid json }')).toThrow(ClaudeApiError)
  })

  it('reflection 필드 없음 → ClaudeApiError(parse) throw', () => {
    const raw = JSON.stringify({ grammarTips: [] })
    expect(() => parseAiResponse(raw)).toThrow(ClaudeApiError)
  })

  it('generatedAt이 ISO 8601 형식', () => {
    const raw = JSON.stringify({ reflection: '좋아요.', grammarTips: [] })
    const result = parseAiResponse(raw)
    expect(new Date(result.generatedAt).toISOString()).toBe(result.generatedAt)
  })
})
