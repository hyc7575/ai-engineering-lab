// LLM API 호출은 평범한 HTTP POST다. 요청과 응답의 원본을 그대로 출력한다.
//
//   Mock: pnpm example labs/01-llm-fundamentals/01-request-response/example.ts [scenario]
//   실제: pnpm live    labs/01-llm-fundamentals/01-request-response/example.ts  (과금됨)
//
// 두 모드의 차이는 baseUrl과 apiKey뿐이다.
import { SCENARIOS, startMockServer } from './mock-server.ts';
import type { ResponsesRequest } from './types.ts';

// LIVE_API는 `pnpm live`만 설정한다. 셸에 API 키가 있어도 실수로 과금되지 않는다.
const isLive = process.env.LIVE_API === '1';

const scenarioArg = process.argv[2] ?? 'completed';
const scenario = SCENARIOS.find((name) => name === scenarioArg);
if (!scenario) {
  console.error(`알 수 없는 scenario: ${scenarioArg}\n사용 가능: ${SCENARIOS.join(', ')}`);
  process.exit(1);
}

const mock = isLive ? undefined : await startMockServer(scenario);
const baseUrl = mock?.baseUrl ?? 'https://api.openai.com/v1';
const apiKey = isLive ? process.env.OPENAI_API_KEY : 'mock-key';
if (!apiKey) {
  console.error('.env에 OPENAI_API_KEY가 없습니다.');
  process.exit(1);
}

const body: ResponsesRequest = {
  model: 'gpt-6-luna',
  input: 'LLM이 무엇인지 한 문장으로 설명해줘.',
  max_output_tokens: 300, // 출력 비용의 상한
  reasoning: { effort: 'none' },
  store: false, // 생략하면 true이며 응답이 서버에 저장된다
};

console.log(`=== MODE: ${isLive ? 'LIVE (과금됨)' : `MOCK (${scenario})`} ===`);
console.log('\n--- HTTP Request ---');
console.log(`POST ${baseUrl}/responses`);
console.log('Content-Type: application/json');
console.log('Authorization: Bearer ****');
console.log(`\n${JSON.stringify(body, null, 2)}`);

try {
  const response = await fetch(`${baseUrl}/responses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  console.log('\n--- HTTP Response ---');
  console.log(`${response.status} ${response.statusText}`);
  console.log(`\n${JSON.stringify(await response.json(), null, 2)}`);
} finally {
  await mock?.close();
}
