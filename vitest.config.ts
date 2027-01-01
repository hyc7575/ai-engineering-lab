import { defineConfig } from 'vitest/config';

// core: 프로젝트 자체가 정상인지 검증한다. 과제를 풀지 않아도 항상 통과해야 한다.
// exercises: 학습자의 구현을 검증한다. 과제를 풀기 전에는 실패하는 것이 정상이다.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'core',
          include: ['**/*.test.ts'],
          exclude: ['**/node_modules/**', '**/exercise.test.ts'],
        },
      },
      {
        test: {
          name: 'exercises',
          include: ['labs/**/exercise.test.ts'],
        },
      },
    ],
  },
});
