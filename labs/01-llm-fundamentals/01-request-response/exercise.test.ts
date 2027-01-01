import { afterEach, describe, expect, it } from 'vitest';
import { askModel, extractText, interpretError, summarizeUsage } from './exercise.ts';
import { type Scenario, startMockServer } from './mock-server.ts';
import type { ResponsesBody } from './types.ts';

function makeBody(overrides: Partial<ResponsesBody> = {}): ResponsesBody {
  return {
    id: 'resp_test',
    model: 'test-model',
    status: 'completed',
    incomplete_details: null,
    output: [],
    usage: {
      input_tokens: 10,
      input_tokens_details: { cached_tokens: 0 },
      output_tokens: 50,
      output_tokens_details: { reasoning_tokens: 30 },
      total_tokens: 60,
    },
    ...overrides,
  };
}

describe('과제 1. extractText', () => {
  it('reasoning item이 앞에 있어도 message의 텍스트를 찾는다', () => {
    const body = makeBody({
      output: [
        { type: 'reasoning', id: 'rs_1' },
        {
          type: 'message',
          id: 'msg_1',
          role: 'assistant',
          content: [{ type: 'output_text', text: '안녕하세요' }],
        },
      ],
    });
    expect(extractText(body)).toBe('안녕하세요');
  });

  it('여러 message와 여러 content를 구분자 없이 순서대로 잇는다', () => {
    const body = makeBody({
      output: [
        {
          type: 'message',
          id: 'msg_1',
          role: 'assistant',
          content: [
            { type: 'output_text', text: 'A' },
            { type: 'output_text', text: 'B' },
          ],
        },
        {
          type: 'message',
          id: 'msg_2',
          role: 'assistant',
          content: [{ type: 'output_text', text: 'C' }],
        },
      ],
    });
    expect(extractText(body)).toBe('ABC');
  });

  it('refusal은 텍스트에 섞지 않고, 텍스트가 없으면 빈 문자열을 돌려준다', () => {
    const body = makeBody({
      output: [
        {
          type: 'message',
          id: 'msg_1',
          role: 'assistant',
          content: [{ type: 'refusal', refusal: '도와드릴 수 없습니다' }],
        },
      ],
    });
    expect(extractText(body)).toBe('');
  });
});

describe('과제 2. summarizeUsage', () => {
  it('출력 토큰을 보이는 토큰과 추론 토큰으로 나눈다', () => {
    expect(summarizeUsage(makeBody())).toEqual({
      input: 10,
      visibleOutput: 20,
      reasoning: 30,
      total: 60,
    });
  });
});

describe('과제 3. interpretError', () => {
  const error = (type: string, code: string | null) => ({
    error: { message: '문구는 바뀔 수 있다', type, param: null, code },
  });

  it.each([
    [429, 'rate_limit_error', 'rate_limit_exceeded', true],
    [429, 'insufficient_quota', 'credit_balance_exhausted', false],
    [401, 'invalid_request_error', 'invalid_api_key', false],
    [400, 'invalid_request_error', null, false],
    [500, 'server_error', null, true],
    [503, 'service_unavailable_error', 'server_is_overloaded', true],
  ])('HTTP %i, type=%s, code=%s이면 retryable=%s', (status, type, code, retryable) => {
    expect(interpretError(status, error(type, code))).toEqual({
      kind: 'api_error',
      httpStatus: status,
      code,
      retryable,
    });
  });
});

describe('과제 4. askModel', () => {
  let server: Awaited<ReturnType<typeof startMockServer>> | undefined;
  afterEach(async () => {
    await server?.close();
    server = undefined;
  });

  async function ask(scenario: Scenario, apiKey = 'test-key') {
    server = await startMockServer(scenario);
    return askModel('질문입니다', {
      baseUrl: server.baseUrl,
      apiKey,
      model: 'test-model',
      maxOutputTokens: 100,
    });
  }

  it('config와 질문을 요청에 담아 한 번만 호출한다', async () => {
    await ask('completed');
    expect(server?.requests).toHaveLength(1);
    expect(server?.requests[0]).toMatchObject({
      method: 'POST',
      path: '/v1/responses',
      headers: { authorization: 'Bearer test-key' },
      body: { model: 'test-model', input: '질문입니다', max_output_tokens: 100 },
    });
  });

  it('완료된 응답은 answer가 된다', async () => {
    expect(await ask('reasoning-first')).toEqual({
      kind: 'answer',
      text: '첫 번째 문단입니다.두 번째 문단입니다.',
      usage: { input: 75, visibleOutput: 162, reasoning: 1024, total: 1261 },
    });
  });

  it('HTTP 200이어도 잘린 응답은 answer가 아니라 truncated다', async () => {
    expect(await ask('incomplete')).toMatchObject({
      kind: 'truncated',
      partialText: 'LLM은 입력 토큰 다음에 올',
      reason: 'max_output_tokens',
    });
  });

  it('HTTP 오류는 throw하지 않고 api_error로 돌려준다', async () => {
    expect(await ask('error-quota')).toEqual({
      kind: 'api_error',
      httpStatus: 429,
      code: 'credit_balance_exhausted',
      retryable: false,
    });
  });

  it('API 키가 비어 있으면 서버의 401을 그대로 해석한다', async () => {
    expect(await ask('completed', '')).toMatchObject({
      kind: 'api_error',
      httpStatus: 401,
      retryable: false,
    });
  });
});
