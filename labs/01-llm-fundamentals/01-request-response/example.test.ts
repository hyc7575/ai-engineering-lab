import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { expect, it } from 'vitest';
import { SCENARIOS } from './mock-server.ts';

const run = promisify(execFile);
const example = fileURLToPath(new URL('./example.ts', import.meta.url));

// 키 없이도 실행되고, 키가 있어도 mock 모드에서는 쓰지 않는지 함께 확인한다.
it.each(SCENARIOS)('example.ts가 API 키 없이 %s 시나리오를 실행한다', async (scenario) => {
  const { OPENAI_API_KEY: _key, LIVE_API: _live, ...env } = process.env;
  const { stdout } = await run(process.execPath, [example, scenario], { env });
  expect(stdout).toContain(`MODE: MOCK (${scenario})`);
  expect(stdout).toContain('POST http://127.0.0.1:');
  expect(stdout).toContain(scenario.startsWith('error-') ? '\n429 ' : '\n200 OK');
});

it('셸에 API 키가 있어도 mock 모드는 로컬 서버만 호출하고 키를 출력하지 않는다', async () => {
  const { LIVE_API: _live, ...env } = process.env;
  const { stdout } = await run(process.execPath, [example], {
    env: { ...env, OPENAI_API_KEY: 'sk-should-not-appear' },
  });
  expect(stdout).toContain('MODE: MOCK');
  expect(stdout).not.toContain('api.openai.com');
  expect(stdout).not.toContain('sk-should-not-appear');
});

it('live 모드에서 키가 없으면 호출 전에 종료한다', async () => {
  await expect(
    run(process.execPath, [example], {
      env: { ...process.env, OPENAI_API_KEY: '', LIVE_API: '1' },
    }),
  ).rejects.toMatchObject({ code: 1, stderr: expect.stringContaining('OPENAI_API_KEY') });
});
