// Design Ref: §4.1 — Claude API fetch 서비스 (Infrastructure 레이어)

import type { AiComment } from '../types/diary'

const API_URL = 'https://api.anthropic.com/v1/messages'

export class ClaudeApiError extends Error {
  constructor(
    message: string,
    public readonly code: 'auth' | 'rate_limit' | 'server' | 'network' | 'parse'
  ) {
    super(message)
    this.name = 'ClaudeApiError'
  }
}

const PROMPT_TEMPLATE = `다음 영어 일기를 읽고 한국어로 반성 코멘트와 문법 개선 제안을 JSON 형식으로 제공해 주세요.

일기:
{body}

다음 JSON 형식만 응답해주세요 (설명 없이):
{"reflection": "전반적인 반성 코멘트 (한국어)", "grammarTips": [{"original": "원문 문장", "suggestion": "개선 제안", "explanation": "설명 (한국어)"}]}`

export async function fetchAiFeedback(body: string): Promise<AiComment> {
  const apiKey = import.meta.env.VITE_CLAUDE_API_KEY as string | undefined

  if (!apiKey) {
    throw new ClaudeApiError(
      'VITE_CLAUDE_API_KEY가 설정되지 않았습니다. .env.local 파일을 확인해주세요.',
      'auth'
    )
  }

  let response: Response
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: PROMPT_TEMPLATE.replace('{body}', body),
          },
        ],
      }),
    })
  } catch {
    throw new ClaudeApiError('인터넷 연결을 확인해주세요.', 'network')
  }

  if (response.status === 401) {
    throw new ClaudeApiError('API 키를 확인해주세요.', 'auth')
  }
  if (response.status === 429) {
    throw new ClaudeApiError('잠시 후 다시 시도해주세요.', 'rate_limit')
  }
  if (response.status >= 500) {
    throw new ClaudeApiError('Claude API 오류. 나중에 다시 시도해주세요.', 'server')
  }
  if (!response.ok) {
    throw new ClaudeApiError(`요청 실패 (${response.status})`, 'server')
  }

  const json = await response.json() as { content?: Array<{ text?: string }> }
  const rawText = json.content?.[0]?.text ?? ''

  return parseAiResponse(rawText)
}

export function parseAiResponse(rawText: string): AiComment {
  const jsonMatch = rawText.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new ClaudeApiError('응답 파싱에 실패했습니다. 다시 시도해주세요.', 'parse')
  }

  let parsed: { reflection?: unknown; grammarTips?: unknown }
  try {
    parsed = JSON.parse(jsonMatch[0]) as { reflection?: unknown; grammarTips?: unknown }
  } catch {
    throw new ClaudeApiError('응답 파싱에 실패했습니다. 다시 시도해주세요.', 'parse')
  }

  if (typeof parsed.reflection !== 'string') {
    throw new ClaudeApiError('응답 형식이 올바르지 않습니다.', 'parse')
  }

  const grammarTips = Array.isArray(parsed.grammarTips)
    ? parsed.grammarTips.filter(
        (tip): tip is { original: string; suggestion: string; explanation: string } =>
          typeof (tip as Record<string, unknown>).original === 'string' &&
          typeof (tip as Record<string, unknown>).suggestion === 'string' &&
          typeof (tip as Record<string, unknown>).explanation === 'string'
      )
    : []

  return {
    reflection: parsed.reflection,
    grammarTips,
    generatedAt: new Date().toISOString(),
  }
}
