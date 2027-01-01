# AI Engineering Lab

AI 에이전트의 내부 동작을 TypeScript로 직접 구현하며 익히는 실습 프로젝트입니다. 목표는 에이전트를 빨리 완성하는 것이 아니라, 완성된 에이전트가 왜 그렇게 동작하는지 설명할 수 있게 되는 것입니다.

LangChain, Vercel AI SDK 같은 Agent Framework는 원리를 직접 구현한 뒤에 비교 대상으로만 사용합니다.

## 준비

필요한 것은 Node.js 24 LTS(24.12 이상)와 pnpm입니다. API 키는 필요 없습니다.

```bash
nvm use
pnpm install
pnpm check
```

`pnpm check`가 통과하면 준비가 끝난 것입니다.

## 첫 실습

```bash
pnpm example labs/01-llm-fundamentals/01-request-response/example.ts
```

출력을 본 뒤 [Lesson 01 README](labs/01-llm-fundamentals/01-request-response/README.md)를 따라갑니다. AI 멘토와 함께 진행하려면 이 디렉터리에서 Claude Code나 Codex를 열고 `다음 실습 진행`이라고 입력합니다.

## 명령

| 명령 | 하는 일 | 과금 |
|---|---|---|
| `pnpm check` | 타입 검사, Biome, 프로젝트 자체 테스트를 차례로 실행 | 없음 |
| `pnpm format` | 포맷과 자동 수정 적용 | 없음 |
| `pnpm example <파일>` | 예제를 Mock으로 실행 | 없음 |
| `pnpm exercise <실습 이름>` | 내가 구현한 과제를 검증 | 없음 |
| `pnpm exercise:watch <실습 이름>` | 저장할 때마다 과제를 다시 검증 | 없음 |
| `pnpm live <파일>` | 예제를 **실제 API**로 실행 | **있음** |

테스트는 두 묶음으로 나뉩니다. `pnpm test`는 프로젝트가 정상인지 보므로 과제를 풀지 않아도 통과합니다. `pnpm exercise`는 과제를 보므로 풀기 전에는 실패하는 것이 정상입니다.

구현 도중 타입이 맞지 않는 `exercise.ts`는 `pnpm check`의 타입 검사에 걸립니다. 과제를 안 푼 것과 코드가 깨진 것은 다르기 때문에 의도한 동작입니다.

## 실제 API 호출

선택 사항입니다. 모든 실습의 필수 과제는 Mock으로 끝낼 수 있습니다.

```bash
cp .env.example .env
# .env에 OPENAI_API_KEY를 적은 뒤
pnpm live labs/01-llm-fundamentals/01-request-response/example.ts
```

ChatGPT 구독과 API는 결제 체계가 따로입니다. ChatGPT Plus를 쓰고 있어도 API 사용료는 별도로 청구됩니다([OpenAI 도움말](https://help.openai.com/en/articles/9039756-billing-settings-in-chatgpt-vs-platform)).

`.env`는 Git이 무시합니다. 키를 코드, 문서, 로그에 적지 마십시오.

## 문서

| 문서 | 내용 |
|---|---|
| [ROADMAP.md](ROADMAP.md) | Phase 01-12의 목표와 순서, 순서를 조정한 이유 |
| [PROGRESS.md](PROGRESS.md) | 현재 위치와 학습 기록. 세션을 이어 가는 기준 |
| [AGENTS.md](AGENTS.md) | AI 멘토가 지킬 규칙 |
| [docs/learning-guide.md](docs/learning-guide.md) | 실습 한 개를 진행하는 방법 |
| [docs/glossary.md](docs/glossary.md) | AI 기초 용어집 |
| [docs/references.md](docs/references.md) | 공식 자료와 확인 날짜 |
| [docs/decisions/](docs/decisions/) | 기술 의사결정과 근거 |
