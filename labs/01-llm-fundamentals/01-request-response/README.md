# Lesson 01. LLM은 어떤 입력을 받고 어떤 결과를 반환하는가

예상 시간: 60-90분. API 키는 필요 없습니다.

## 1. 학습 목표

- LLM이 답을 만드는 과정을 "다음 토큰 예측의 반복"으로 설명합니다.
- LLM API 호출이 HTTP 요청 하나라는 것을 원본으로 확인합니다.
- 응답 JSON에서 텍스트, 상태, 사용량을 찾아냅니다.
- 완료된 답, 잘린 답, API 오류를 코드로 구분합니다.

## 2. 이 개념이 필요한 이유

SDK나 Agent Framework는 `const answer = await ask(question)`처럼 보이게 만듭니다. 평소에는 편하지만, 답이 중간에 끊기거나 비용이 예상보다 크거나 429가 반복되면 그 아래를 알아야 고칠 수 있습니다.

이후 모든 Phase가 이 요청과 응답 위에 쌓입니다. Tool Calling은 응답의 `output`에 다른 종류의 item이 들어오는 것이고, Agent Loop는 이 호출을 반복하는 것입니다.

## 3. 선수 지식

`fetch`, HTTP 상태 코드, TypeScript의 discriminated union. AI 지식은 필요 없습니다.

## 4. 핵심 개념 설명

### LLM은 다음 토큰을 예측합니다

LLM(Large Language Model)은 지금까지의 텍스트를 받아 **다음에 올 조각의 확률**을 계산합니다. 하나를 골라 뒤에 붙이고, 길어진 텍스트를 다시 입력으로 삼아 반복합니다.

```text
입력: "하늘은"         -> 후보: " 파랗"(높음), " 맑"(중간), " 네모"(낮음)
입력: "하늘은 파랗"    -> 후보: "다"(높음), "고"(중간)
입력: "하늘은 파랗다"  -> 후보: [끝](높음)
```

위 조각과 확률은 설명을 위해 지어낸 것입니다. 여기서 두 가지가 따라 나옵니다.

- 모델은 사실을 조회하지 않습니다. 그럴듯하게 이어지는 내용을 만들기 때문에 틀린 답도 자연스럽습니다.
- 출력이 길수록 반복이 늘어납니다. 그래서 출력 길이가 시간과 비용에 직접 영향을 줍니다.

### Token은 그 조각의 단위입니다

토큰(Token)은 단어일 수도, 단어의 일부일 수도 있습니다. OpenAI는 영어 기준으로 약 4글자가 1토큰이라는 어림값을 안내하지만, 정확한 값은 아니고 한국어에는 그대로 적용할 수 없습니다. Lesson 02에서 직접 세어 봅니다.

지금은 **입력과 출력의 양, 한도, 가격을 모두 토큰으로 센다**는 것만 기억하면 됩니다.

### 요청

```http
POST https://api.openai.com/v1/responses
Content-Type: application/json
Authorization: Bearer <API 키>

{ "model": "gpt-6-luna", "input": "질문", "max_output_tokens": 300 }
```

| 필드 | 의미 |
|---|---|
| `model` | 사용할 모델. 가격, 성능, 지원 파라미터가 달라집니다. |
| `input` | 모델에 줄 입력. 문자열이나 메시지 배열입니다. |
| `max_output_tokens` | 생성할 토큰의 상한. 보이지 않는 추론 토큰도 포함합니다. 최솟값은 16입니다. |
| `store` | 응답을 서버에 저장할지 여부. **생략하면 `true`**이고 기본 30일 보관됩니다. 예제는 `false`로 보냅니다. |

### 응답

답은 `response.text` 같은 한 필드에 있지 않습니다. `output`은 **종류가 다른 item의 배열**이고, 텍스트는 `message` item의 `content` 안에 있습니다.

```text
body
├── status               "completed" | "incomplete" | "failed" | ...
├── incomplete_details   잘렸다면 그 이유
├── output[]
│   ├── { type: "reasoning" }              추론 과정을 나타내는 item (없을 수 있음)
│   └── { type: "message", content[] }
│       ├── { type: "output_text", text }  우리가 찾는 답
│       └── { type: "refusal", refusal }   모델이 답을 거절한 경우
└── usage                토큰 사용량
```

공식 문서도 `output[0].content[0].text`에 답이 있다고 가정하지 말라고 안내합니다. 공식 SDK의 `output_text`는 이 탐색을 대신해 주는 편의 기능입니다.

### 사용량

| 필드 | 의미 |
|---|---|
| `input_tokens` | 보낸 토큰 |
| `output_tokens` | 생성된 토큰. **추론 토큰을 포함**합니다. |
| `output_tokens_details.reasoning_tokens` | 그중 추론에 쓴 토큰. 글로 보이지 않지만 출력으로 과금됩니다. |
| `total_tokens` | 입력과 출력의 합 |

응답에 금액은 없습니다. 비용은 사용량에 단가를 곱해 계산하며 Lesson 07에서 다룹니다.

### 실패는 세 층에서 일어납니다

| 층 | 예 | 알아내는 방법 |
|---|---|---|
| HTTP | 401, 429, 500 | 상태 코드와 `error` 본문 |
| 생성 | 상한에 걸려 중간에 잘림 | HTTP는 200, `status`는 `incomplete` |
| 내용 | 틀린 답, 거절 | 상태만으로는 알 수 없음. 내용을 검사해야 함 |

429는 특히 조심해야 합니다. 요청이 너무 잦은 경우와 잔액이 없는 경우가 **같은 상태 코드**로 옵니다. 앞의 것은 기다리면 풀리고, 뒤의 것은 아무리 재시도해도 실패합니다.

### ChatGPT 구독과 API는 다릅니다

| | ChatGPT 구독 | OpenAI API |
|---|---|---|
| 대상 | 완성된 앱을 쓰는 사람 | 모델을 프로그램에서 호출하는 개발자 |
| 과금 | 요금제별 구독료 | 사용한 토큰만큼 |
| 대화 이력, UI | 앱이 관리 | 직접 구현 |

두 결제 체계는 분리되어 있어서, ChatGPT를 구독해도 API 사용료는 따로 냅니다.

## 5. 기존 소프트웨어 개발 개념과의 연결

| 익숙한 것 | LLM API | 비유가 깨지는 지점 |
|---|---|---|
| REST API 호출 | 똑같은 HTTP POST | 같은 요청에도 응답 본문이 달라질 수 있습니다. |
| GraphQL의 `200 + errors` | `200 + status: "incomplete"` | 틀린 답은 `errors`처럼 표시되지 않습니다. |
| discriminated union | `output` 배열의 `type` | 새 종류가 추가될 수 있어 모르는 `type`도 견뎌야 합니다. |
| 페이지네이션의 `limit` | `max_output_tokens` | 다음 페이지가 없습니다. 답이 문장 중간에서 끊깁니다. |

## 6. 동작 흐름

```mermaid
sequenceDiagram
  participant App as 애플리케이션
  participant API as Responses API
  participant LLM as 모델
  App->>API: POST /v1/responses
  API->>API: 인증과 한도 확인
  alt 오류
    API-->>App: 4xx 또는 5xx, error
  else 통과
    API->>LLM: 입력 토큰
    loop 종료 또는 상한까지
      LLM->>LLM: 다음 토큰 선택
    end
    LLM-->>API: 출력 토큰
    API-->>App: 200, status, output, usage
  end
```

내부 구조는 개념적으로 단순화한 것입니다.

## 7. 최소 실행 예제

[example.ts](example.ts)는 `fetch`로 요청을 보내고 원본을 출력합니다. 기본 모드에서는 [mock-server.ts](mock-server.ts)가 같은 컴퓨터에서 HTTP 서버를 띄우고 [fixture](../../../fixtures/README.md)를 돌려줍니다. 모델은 실행되지 않으므로 질문을 바꿔도 답은 같습니다.

## 8. 실행 방법

프로젝트 루트에서 실행합니다.

```bash
pnpm example labs/01-llm-fundamentals/01-request-response/example.ts
```

뒤에 시나리오를 붙이면 다른 응답을 볼 수 있습니다. **실행하기 전에 무엇이 달라질지 먼저 예상해 보십시오.**

```bash
pnpm example labs/01-llm-fundamentals/01-request-response/example.ts reasoning-first
pnpm example labs/01-llm-fundamentals/01-request-response/example.ts incomplete
pnpm example labs/01-llm-fundamentals/01-request-response/example.ts error-rate-limit
pnpm example labs/01-llm-fundamentals/01-request-response/example.ts error-quota
```

### 선택: 실제 API 호출

**과금됩니다.** `.env`에 키를 적은 뒤 실행합니다.

```bash
pnpm live labs/01-llm-fundamentals/01-request-response/example.ts
```

출력을 300토큰으로 제한했으므로 출력 비용은 최대 $0.00015입니다(`gpt-6-luna` 출력 단가 100만 토큰당 $0.50, 2027-01-01 확인). 짧은 입력의 비용이 조금 더해집니다. 이 명령은 프로젝트를 구성할 때 실행해 보지 않았습니다.

## 9. 예상 실행 결과

기본 시나리오의 출력 일부입니다. 포트 번호는 실행할 때마다 다릅니다.

```text
=== MODE: MOCK (completed) ===

--- HTTP Request ---
POST http://127.0.0.1:63610/v1/responses
Content-Type: application/json
Authorization: Bearer ****
...
--- HTTP Response ---
200 OK
...
  "usage": {
    "input_tokens": 36,
    ...
    "output_tokens": 16,
    ...
    "total_tokens": 52
  }
```

토큰 수는 fixture에 적어 둔 설명용 값이며 측정한 값이 아닙니다.

## 10. 직접 구현할 과제

[exercise.ts](exercise.ts)의 함수 네 개를 구현합니다. 타입은 [types.ts](types.ts)에 있습니다.

1. **`extractText`**: 모든 `message` item에서 `output_text`만 모아 구분자 없이 순서대로 잇습니다. 텍스트가 없으면 빈 문자열을 돌려줍니다.
2. **`summarizeUsage`**: 출력 토큰을 보이는 토큰과 추론 토큰으로 나눕니다.
3. **`interpretError`**: API 오류를 `Outcome`으로 바꾸고 `retryable`을 정합니다. 429 두 종류를 구분하고, 5xx는 재시도할 수 있다고 봅니다. `message` 문구로 판단하지 않습니다.
4. **`askModel`**: 요청을 한 번 보내고 결과를 `Outcome`으로 돌려줍니다. HTTP 오류는 throw하지 않습니다. `completed`가 아닌 응답은 이번 과제에서 모두 `truncated`로 다룹니다.

실제 재시도, timeout, 네트워크 단절 처리는 Phase 02에서 합니다. 이번에는 구현하지 않아도 됩니다.

```bash
pnpm exercise 01-request-response
```

## 11. 완료 조건

- [ ] `pnpm exercise 01-request-response`가 통과한다.
- [ ] `pnpm check`가 통과한다.
- [ ] 멘토의 코드 리뷰를 받았다.
- [ ] 아래 질문에 자기 말로 답했다.
- [ ] `notes.md`를 작성했다.

## 12. 이해도 확인 질문

1. `output[0].content[0].text`로 답을 꺼내는 코드는 언제 깨집니까?
2. HTTP 200을 받았는데도 답을 사용자에게 그대로 보여 주면 안 되는 경우는 언제입니까?
3. 화면에 보인 답은 짧은데 `output_tokens`가 1,186이라면 무엇을 확인해야 합니까?
4. 모든 429를 재시도하는 코드는 어떤 문제를 일으킵니까?
5. 모델이 존재하지 않는 npm 패키지를 추천했습니다. 생성 원리로 설명하면 왜 그런 일이 생깁니까?

## 13. 심화 학습 주제

- 공식 SDK의 `output_text`는 여러 텍스트를 어떻게 합칩니까? `node_modules/openai`에서 찾아 내 구현과 비교해 보십시오.
- `refusal`을 `Outcome`의 별도 종류로 만든다면 호출하는 쪽 코드는 어떻게 달라집니까?
- `failed` 상태를 `truncated`로 다루는 지금의 단순화는 어떤 문제를 만듭니까?

## 14. 공식 참고 자료

모두 2027-01-01에 확인했습니다.

- [Responses API reference](https://developers.openai.com/api/reference/resources/responses/methods/create)
- [Text generation guide](https://developers.openai.com/api/docs/guides/text)
- [Error codes](https://developers.openai.com/api/docs/guides/error-codes)
- [Pricing](https://developers.openai.com/api/docs/pricing)
- [What are tokens and how to count them](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them)
- [ChatGPT와 API의 결제](https://help.openai.com/en/articles/9039756-billing-settings-in-chatgpt-vs-platform)
