import type { ApiErrorBody, ResponsesBody } from './types.ts';

// 과제 설명과 완료 조건: ./README.md의 10, 11번
// 검증: pnpm exercise 01-request-response

export type UsageSummary = {
  input: number;
  /** 사용자에게 보이는 출력 토큰 */
  visibleOutput: number;
  /** 보이지 않지만 출력으로 과금되는 추론 토큰 */
  reasoning: number;
  total: number;
};

export type Outcome =
  | { kind: 'answer'; text: string; usage: UsageSummary }
  | { kind: 'truncated'; partialText: string; reason: string; usage: UsageSummary }
  | { kind: 'api_error'; httpStatus: number; code: string | null; retryable: boolean };

export type AskConfig = {
  baseUrl: string;
  apiKey: string;
  model: string;
  maxOutputTokens: number;
};

/** 과제 1. 응답에서 사용자에게 보여 줄 텍스트만 모아 순서대로 이어 붙인다. */
export function extractText(body: ResponsesBody): string {
  throw new Error('TODO: extractText');
}

/** 과제 2. usage를 UsageSummary로 바꾼다. */
export function summarizeUsage(body: ResponsesBody): UsageSummary {
  throw new Error('TODO: summarizeUsage');
}

/** 과제 3. API 오류를 Outcome으로 바꾼다. 같은 요청을 잠시 뒤 다시 보내면 성공할 수 있는가? */
export function interpretError(
  httpStatus: number,
  body: ApiErrorBody,
): Extract<Outcome, { kind: 'api_error' }> {
  throw new Error('TODO: interpretError');
}

/** 과제 4. fetch로 Responses API를 호출하고 결과를 Outcome으로 돌려준다. */
export async function askModel(question: string, config: AskConfig): Promise<Outcome> {
  throw new Error('TODO: askModel');
}
