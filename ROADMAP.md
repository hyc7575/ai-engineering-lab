# 학습 로드맵

각 Phase는 앞 Phase에서 만든 것의 한계를 해결합니다. 세부 Lesson은 Phase를 시작할 때 나눕니다. 지금은 [Phase 01](labs/01-llm-fundamentals/README.md)만 나눠 두었습니다.

원래 계획에서 바꾼 점과 이유는 [0002. 커리큘럼 조정](docs/decisions/0002-curriculum-adjustments.md)에 있습니다.

```mermaid
flowchart TD
  P1[01 LLM 기초] --> P2[02 LLM 애플리케이션]
  P2 --> P3[03 Tool Calling]
  P3 --> P4[04 Agent Loop]
  P4 --> P5[05 MCP]
  P4 --> P6[06 Context Engineering]
  P6 --> P7[07 Memory와 RAG]
  P5 --> P8[08 Agent Harness]
  P7 --> P8
  P8 --> P9[09 평가와 관측]
  P9 --> P10[10 고급 구조]
  P10 --> P11[11 오픈소스 분석]
  P11 --> P12[12 Capstone]
```

## 여러 Phase에 걸친 작업

| 작업 | 시작 | 내용 |
|---|---|---|
| 평가 사례 수집 | Phase 02 | 실패한 입력을 `evals/`에 쌓습니다. Phase 09의 Golden Dataset이 됩니다. |
| 경로와 권한 제한 | Phase 03 | 파일 도구를 만들 때 함께 만듭니다. Phase 08에서 승인 체계로 넓힙니다. |
| 실행 기록 | Phase 04 | 단계별 기록을 JSONL로 남깁니다. Phase 09에서 Tracing으로 넓힙니다. |
| Pi 나눠 읽기 | Phase 04, 06, 08 끝 | 방금 구현한 기능에 해당하는 부분만 30분 읽습니다. Phase 11에서 종합합니다. |
| Capstone 통합 | Phase 04 | 검증된 기능을 `labs/12-capstone/`에 하나씩 합칩니다. |

## Phase 01. LLM Fundamentals

**질문**: LLM은 무엇을 받아 무엇을 돌려주며, 비용은 어디서 생기는가?

- 주제: 동작 원리, Token과 Tokenization, Context Window, Input / Output Token, Temperature와 Top-p, 모델별 지원 파라미터, 메시지 역할, Stateless API, Hallucination, 비용 계산, Reasoning Model
- 실습: HTTP로 직접 호출, 공식 SDK로 호출, 요청과 응답 원본 확인, 토큰 사용량 확인
- 마치면: 응답 JSON의 주요 필드를 설명하고, 호출 전에 비용의 상한을 계산할 수 있습니다.

## Phase 02. LLM Application Fundamentals

**질문**: 느리고, 실패하고, 형식이 들쭉날쭉한 API로 어떻게 믿을 만한 프로그램을 만드는가?

- 주제: Prompt Engineering, Few-shot, Structured Output, JSON Schema, Zod Validation, Streaming과 SSE, AbortController, Timeout, Retry와 Exponential Backoff, Rate Limit, 오류 처리
- 실습: CLI 챗봇, 스트리밍 출력, 구조화된 데이터 추출기, 실패하는 API 호출 처리
- 함께: 추출기의 평가 사례를 5개 정도 모읍니다.
- 마치면: SSE를 직접 해석하고, 재시도할 오류와 하지 않을 오류를 구분할 수 있습니다.

## Phase 03. Tool Calling

**질문**: 텍스트만 만드는 모델이 어떻게 파일을 읽고 계산을 하는가?

- 주제: Tool Definition과 Schema, Selection, Execution, Result, Multiple / Parallel Tool Calls, Argument Validation, Error Handling
- 실습: 현재 시간 조회, 계산, 실습 디렉터리 파일 조회, package.json 분석, Tool Registry
- 함께: 파일 도구의 경로 탈출(`../`, symlink)을 막습니다.
- 마치면: 모델이 실행을 **요청**하는 단계와 애플리케이션이 **실행**하는 단계를 코드에서 가리킬 수 있습니다.

## Phase 04. Agent Loop

**질문**: 언제까지, 무엇을 근거로 반복하는가?

- 주제: Agent와 Workflow의 차이, ReAct, Observation, Stop Condition, Max Steps, Token Budget, 무한 반복 방지, Agent State, Cancellation, 실패 복구
- 실습: Framework 없는 Agent Loop, 도구를 순차 호출하는 Agent, 프로젝트 분석 Agent, 실행 과정 기록
- 함께: Pi의 Agent Loop를 읽고 내 구현과 비교합니다. Capstone 통합을 시작합니다.
- 마치면: Loop가 멈추는 모든 경로를 나열하고, Workflow로 충분한 문제를 골라낼 수 있습니다.

## Phase 05. MCP

**질문**: 내 Tool Registry가 있는데 왜 프로토콜이 필요한가?

- 주제: 등장 배경, Tool Calling과의 관계, Host / Client / Server, JSON-RPC, 요청별 Capability와 `server/discover`, Tools, Resources, Prompts, stdio, Streamable HTTP
- 실습: 최소 MCP Server, MCP Client, Tool Registry 연결, Claude Code 또는 Codex와 연동
- 먼저 확인: 기준 명세는 2026-07-28판입니다. 이 판에는 `initialize` handshake가 없습니다. 연동할 도구가 지원하는 판을 확인하고, 2025-11-25판의 Lifecycle과 비교합니다.
- 마치면: stdio로 오가는 JSON-RPC 메시지를 직접 읽고, MCP가 필요 없는 경우를 말할 수 있습니다.

## Phase 06. Context Engineering

**질문**: 한정된 Context Window에 무엇을 넣고 무엇을 뺄 것인가?

- 주제: System Prompt 구성, Context Injection, Sliding Window, Summarization, Compaction, Progressive Disclosure, Skills의 동작 원리, AGENTS.md와 CLAUDE.md의 역할, Session Persistence와 Branching
- 실습: 대화 저장과 복원, 토큰 기반 context 관리, 압축 전후 비교, Markdown Skill Loader
- 함께: Pi의 context와 session 관리를 읽습니다.
- 마치면: 압축으로 잃은 정보를 확인하고, Skill 본문이 언제 context에 들어가는지 설명할 수 있습니다.

## Phase 07. Memory and RAG

**질문**: Context Window 밖의 정보를 언제, 어떻게 찾아오는가?

- 주제: Short-term / Long-term Memory, Semantic / Episodic Memory, Embedding, Cosine Similarity, Chunking, Retrieval, Reranking, RAG의 적용 기준
- 실습: 파일 기반 Memory, 로컬 문서 검색, 키워드 검색, Embedding 검색, 같은 데이터셋으로 결과 비교
- 도입 기준: 벡터 데이터베이스는 파일과 메모리 내 계산으로 부족하다는 측정 결과가 있을 때만 씁니다.
- 마치면: Memory와 RAG의 차이를 설명하고, 키워드 검색이 더 나은 사례를 데이터로 보일 수 있습니다.

## Phase 08. Agent Harness

**질문**: 모델을 믿을 수 없을 때 무엇이 시스템을 안전하게 만드는가?

- 주제: Harness의 책임, Agent Runtime, Lifecycle Hooks, Event-driven Architecture, Middleware, Plugin, Permission, Human-in-the-loop, Sandbox, Prompt Injection 대응, Provider 추상화, Model Routing
- 실습: Harness 설계, Hook, 실행 승인, 읽기 전용 모드, Provider 교체, Plugin System
- 함께: Pi의 event와 extension 구조를 읽습니다.
- 마치면: 권한 검사가 prompt가 아니라 코드에 있어야 하는 이유를 공격 사례로 설명할 수 있습니다.

## Phase 09. Evaluation and Observability

**질문**: 바꾼 것이 나아졌다는 것을 어떻게 아는가?

- 주제: Golden Dataset, Deterministic Evaluation, LLM-as-a-Judge와 편향, Task Success Rate, Tool Call Accuracy, Latency, Token Usage, Cost, Tracing, Regression Testing
- 실습: 평가셋 구성, 같은 작업 반복 실행, 모델별 성공률 비교, 비용과 응답 시간 비교, 프롬프트 변경 전후 회귀 테스트
- 비용: 반복 실행은 실제 과금이 필요합니다. 실행 전에 상한을 정합니다.
- 마치면: 실행 횟수와 편차를 포함해 결과를 말할 수 있습니다.

## Phase 10. Advanced Agent Architecture

**질문**: Agent를 나누면 늘어난 비용만큼 나아지는가?

- 주제: Multi-Agent, Sub-Agent, Supervisor, Delegation, Parallel Execution, Agent Communication, Durable Execution, Checkpoint, Idempotency, Retry, Crash Recovery
- 실습: 코드 분석 Agent와 리뷰 Agent 분리, 위임과 결과 통합, 단일 Agent와 비교, 중단된 작업 복구
- 마치면: Phase 09의 평가로 단일 Agent와 비교한 결과를 근거로 구조를 고를 수 있습니다.

## Phase 11. Open Source Deep Dive

**질문**: 같은 문제를 다른 사람들은 왜 다르게 풀었는가?

- 대상: Pi Coding Agent(주 분석 대상), OpenCode, Hermes Agent, OpenClaw
- 항목: 디렉터리 구조, 모듈 책임, Agent Loop, Tool Calling, Provider 추상화, Context, Session, Event Lifecycle, Extension, 오류 처리, 테스트 전략
- 기록: 저장소 URL, Commit SHA, 실제 파일 경로를 반드시 적습니다.
- 마치면: 내 구현과 다른 설계 세 가지를 골라 트레이드오프를 설명할 수 있습니다.

## Phase 12. Capstone Project

**질문**: 배운 것으로 매일 쓸 수 있는 도구를 만들 수 있는가?

- 필수: 대화형 CLI, Streaming, 파일 탐색과 읽기, 제한된 파일 수정, 명령어 실행 승인, Tool Calling, Agent Loop, Session 저장과 복원, Context 관리, Skills, MCP Client, Lifecycle Hooks, Token과 비용 추적, 기본 평가셋
- 선택: Multi-Agent, Model Routing, Web Dashboard, GitHub Integration, Durable Execution
- 마치면: 이 저장소를 내가 만든 Agent로 수정하고, 평가셋 결과와 한계를 함께 제시할 수 있습니다.
