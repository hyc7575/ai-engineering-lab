# 참고 자료

확인일이 적힌 자료만 실제로 열어 본 것입니다. 가격, 모델명, 명세는 바뀌므로 사용할 때 다시 확인하고 날짜를 갱신합니다.

## OpenAI

| 자료 | 사용한 내용 | 확인일 |
|---|---|---|
| [Create a response](https://developers.openai.com/api/reference/resources/responses/methods/create) | 요청과 응답 필드, `store` 기본값, `max_output_tokens` 최솟값 | 2027-01-01 |
| [Text generation](https://developers.openai.com/api/docs/guides/text) | endpoint, header, Responses API 권장, `output[0]` 가정 금지 | 2027-01-01 |
| [Conversation state](https://developers.openai.com/api/docs/guides/conversation-state) | `previous_response_id`, 30일 보관, 이전 입력 과금 | 2027-01-01 |
| [Reasoning](https://developers.openai.com/api/docs/guides/reasoning) | reasoning token, `incomplete` 상태 (앞부분만 확인) | 2027-01-01 |
| [Error codes](https://developers.openai.com/api/docs/guides/error-codes) | 상태 코드, 429의 종류 | 2027-01-01 |
| [Rate limits](https://developers.openai.com/api/docs/guides/rate-limits) | `rate_limit_exceeded`, `Retry-After` | 2027-01-01 |
| [Token counting](https://developers.openai.com/api/docs/guides/token-counting) | 어림 계산의 한계 | 2027-01-01 |
| [Pricing](https://developers.openai.com/api/docs/pricing) | 아래 단가 | 2027-01-01 |
| [gpt-6-luna](https://developers.openai.com/api/docs/models/gpt-6-luna) | reasoning effort, context window | 2027-01-01 |
| [ChatGPT와 API의 결제](https://help.openai.com/en/articles/9039756-billing-settings-in-chatgpt-vs-platform) | 결제 체계 분리 | 2027-01-01 |
| [What are tokens](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them) | 약 4글자당 1토큰이라는 어림값 | 2027-01-01 |
| `openai@7.83.0` 소스의 `core/error.js`, `responses.d.ts` | 오류 본문의 `error` 구조, `incomplete_details.reason` 목록 | 2027-01-01 |

실습 모델 `gpt-6-luna`의 표준 단가(100만 토큰당, 2027-01-01 확인): 입력 $0.10, cached input $0.01, cache write $0.125, 출력 $0.50.

## Agent와 Protocol

| 자료 | 비고 | 확인일 |
|---|---|---|
| [MCP Specification](https://modelcontextprotocol.io/specification/latest) | 2026-07-28판 | 2027-01-01 |
| [Agent Skills Specification](https://agentskills.io/specification) | 버전 표기 없음 | 2027-01-01 |
| [AGENTS.md](https://agents.md/) | 버전 표기 없음 | 2027-01-01 |
| [Claude Code Memory](https://code.claude.com/docs/en/memory) | `CLAUDE.md`에서 `@AGENTS.md`를 불러오는 방법 | 2027-01-01 |
| [Building effective agents](https://www.anthropic.com/research/building-effective-agents) | 2024-12 글. 도구 환경이 바뀌었다는 안내가 있음 | 2027-01-01 |
| [Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) | 2025-09 글 | 2027-01-01 |

## 오픈소스

저장소가 있는지만 확인했습니다. 분석할 때 Commit SHA와 파일 경로를 적습니다.

| 프로젝트 | 저장소 | 기본 branch | 확인일 |
|---|---|---|---|
| Pi Coding Agent | [earendil-works/pi](https://github.com/earendil-works/pi) (이전 이름 `badlogic/pi-mono`) | `main` | 2027-01-01 |
| OpenCode | [anomalyco/opencode](https://github.com/anomalyco/opencode) (이전 이름 `sst/opencode`) | `dev` | 2027-01-01 |
| Hermes Agent | [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) | `main` | 2027-01-01 |
| OpenClaw | [openclaw/openclaw](https://github.com/openclaw/openclaw) | `main` | 2027-01-01 |

## 개발 도구

| 자료 | 사용한 내용 | 확인일 |
|---|---|---|
| [Node.js TypeScript](https://nodejs.org/api/typescript.html) | type stripping, 권장 tsconfig | 2027-01-01 |
| [TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) | 기본값 변경 (`types`, `strict`) | 2027-01-01 |
| [pnpm Settings](https://pnpm.io/settings) | 설정 위치 | 2027-01-01 |
| [Vitest Projects](https://vitest.dev/guide/projects) | 테스트 분리 | 2027-01-01 |
| [Biome Configuration](https://biomejs.dev/reference/configuration/) | `linter.rules.preset` | 2027-01-01 |
