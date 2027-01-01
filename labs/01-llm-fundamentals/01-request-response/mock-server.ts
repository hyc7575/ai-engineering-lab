import { readFile } from 'node:fs/promises';
import { createServer, type IncomingHttpHeaders } from 'node:http';
import type { AddressInfo } from 'node:net';
import { text } from 'node:stream/consumers';

export const SCENARIOS = [
  'completed',
  'reasoning-first',
  'incomplete',
  'error-rate-limit',
  'error-quota',
] as const;
export type Scenario = (typeof SCENARIOS)[number];

export type RecordedRequest = {
  method: string | undefined;
  path: string | undefined;
  headers: IncomingHttpHeaders;
  body: unknown;
};

const FIXTURES = new URL('../../../fixtures/openai/responses/', import.meta.url);

async function loadFixture(name: string): Promise<{ status: number; body: unknown }> {
  return JSON.parse(await readFile(new URL(`${name}.json`, FIXTURES), 'utf8'));
}

/**
 * OpenAI API 대신 응답하는 로컬 HTTP 서버. 모델은 없고, 정해진 fixture를 돌려준다.
 * fetch를 가짜로 바꾸지 않고 서버를 띄우므로 HTTP 요청과 응답이 실제로 오간다.
 */
export async function startMockServer(scenario: Scenario) {
  const requests: RecordedRequest[] = [];
  const fixture = await loadFixture(scenario);
  const unauthorized = await loadFixture('error-unauthorized');

  const server = createServer(async (req, res) => {
    const reply = (status: number, body: unknown) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    const badRequest = (status: number, message: string) =>
      reply(status, {
        error: { message, type: 'invalid_request_error', param: null, code: null },
      });

    const raw = await text(req);
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      body = undefined;
    }
    requests.push({ method: req.method, path: req.url, headers: req.headers, body });

    if (req.method !== 'POST' || req.url !== '/v1/responses') {
      return badRequest(404, `Mock server: no route for ${req.method} ${req.url}`);
    }
    if (!/^Bearer \S+$/.test(req.headers.authorization ?? '')) {
      return reply(unauthorized.status, unauthorized.body);
    }
    if (!req.headers['content-type']?.startsWith('application/json')) {
      return badRequest(400, 'Mock server: Content-Type must be application/json');
    }
    if (typeof body !== 'object' || body === null || !('model' in body) || !('input' in body)) {
      return badRequest(400, 'Mock server: JSON body must contain model and input');
    }
    reply(fixture.status, fixture.body);
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address() as AddressInfo;

  return {
    baseUrl: `http://127.0.0.1:${port}/v1`,
    requests,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
        server.closeAllConnections();
      }),
  };
}
