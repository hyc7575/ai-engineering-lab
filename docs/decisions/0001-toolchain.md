# 0001. 도구 구성

- 날짜: 2027-01-01
- 상태: 채택

도구 목록은 학습자가 정했습니다. 이 문서는 버전과 설정을 고른 이유를 적습니다.

## 설치한 버전

| 도구 | 버전 | 처음 쓰는 시점 |
|---|---|---|
| Node.js | 24 LTS (검증: 24.22.0) | 지금 |
| pnpm | 12.31.0 | 지금 |
| TypeScript | 7.1.2 | 지금 |
| Biome | 2.6.12 | 지금 |
| Vitest | 5.1.2 | 지금 |
| openai | 7.83.0 | Phase 01 Lesson 04 |
| zod | 4.6.7 | Phase 02 Structured Output |

`openai`와 `zod`는 아직 필요하지 않습니다. 초기 구성에서 호환성을 확인하려고 미리 설치했습니다.

## TypeScript를 Node.js로 바로 실행

- 문제: `.ts` 예제를 빌드 없이 실행해야 합니다.
- 대안: `tsx`는 enum 같은 문법까지 지원하지만 의존성이 하나 늘어납니다. `tsc` 빌드는 실습마다 한 단계를 더합니다.
- 얻는 것: `node example.ts`로 끝납니다. Node.js는 24.12부터 이 기능을 stable로 분류합니다.
- 비용: 타입 검사를 하지 않으므로 `pnpm typecheck`가 따로 필요합니다. enum과 parameter property를 쓸 수 없고, import에 `.ts` 확장자를 적어야 합니다. `erasableSyntaxOnly`가 이 제약을 편집기에서 알려 줍니다.

## Node.js 24

24와 26이 모두 LTS입니다. 이 컴퓨터에 24.22.0이 이미 있어 24를 골랐습니다. Node.js 23은 Vitest 5의 지원 범위에 없습니다.

## 테스트를 두 묶음으로 분리

- 문제: 풀지 않은 과제는 실패해야 하지만, 프로젝트 검증까지 실패하면 환경 문제와 구분할 수 없습니다.
- 대안: `it.skip`이나 `it.todo`는 과제마다 켜고 꺼야 하고, 켜는 것을 잊으면 통과한 것처럼 보입니다.
- 얻는 것: Vitest `projects`로 `core`와 `exercises`를 나눠 명령만으로 구분합니다.
- 비용: 과제 테스트 파일 이름이 `exercise.test.ts`여야 합니다. 과제가 깨져도 `pnpm check`는 알려 주지 않습니다.

## fetch를 바꿔치기하지 않고 로컬 HTTP 서버를 사용

- 문제: 키 없이 실습하면서도 HTTP 요청과 응답을 실제로 봐야 합니다.
- 대안: `vi.fn()`으로 `fetch`를 바꾸면 간단하지만 header나 body를 잘못 보내도 드러나지 않습니다. MSW는 기능이 많지만 지금은 route 하나만 필요합니다.
- 얻는 것: Mock과 실제 호출의 차이가 `baseUrl`과 키뿐입니다.
- 비용: Mock 서버가 실제 API의 모든 검증을 재현하지는 않습니다. Mock에서 성공해도 실제 호출이 성공한다는 보장은 없습니다.

## Biome 검사에서 Markdown 제외

Biome 2.6은 Markdown 표의 정렬까지 검사합니다. `notes.md`와 `PROGRESS.md`는 학습 중에 자주 고치는 메모라서, 표 정렬 때문에 `pnpm check`가 실패하지 않도록 뺐습니다. 대신 문서 서식은 자동으로 맞춰지지 않습니다.

## Responses API

OpenAI 문서는 새 텍스트 생성 앱에 Chat Completions보다 Responses API를 권장합니다([출처](https://developers.openai.com/api/docs/guides/text), 2027-01-01 확인). 응답이 타입이 있는 item의 배열이라 Phase 03의 도구 호출로도 자연스럽게 이어집니다. 대신 구조가 OpenAI에 고유하므로, Provider 추상화는 Phase 08에서 다룹니다.
