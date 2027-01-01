import { execFileSync } from 'node:child_process';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '..');

describe('인증 정보 보호', () => {
  it.each(['.env', '.env.local', 'labs/01-llm-fundamentals/.env'])(
    '%s를 Git이 무시한다',
    (path) => {
      // 무시 대상이 아니면 종료 코드 1로 throw한다.
      expect(() => execFileSync('git', ['check-ignore', '-q', path], { cwd: root })).not.toThrow();
    },
  );

  it('.env.example에는 값이 없다', () => {
    const lines = readFileSync(join(root, '.env.example'), 'utf8').split('\n');
    const assignments = lines.filter((line) => line && !line.startsWith('#'));
    expect(assignments.every((line) => line.endsWith('='))).toBe(true);
  });
});

describe('실습 구성', () => {
  const lessons = globSync('labs/**/exercise.ts', { cwd: root }).map((file) => dirname(file));

  it.each(lessons)('%s에 필수 파일이 있다', (lesson) => {
    for (const file of ['README.md', 'example.ts', 'exercise.test.ts', 'notes.md']) {
      expect(existsSync(join(root, lesson, file)), file).toBe(true);
    }
  });
});
