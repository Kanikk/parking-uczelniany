import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/index.ts', 'src/**/infrastructure/**'],
      reporter: ['text', 'html'],
      // NFR-14: co najmniej 70% pokrycia logiki biznesowej; poniżej progu CI jest czerwone
      thresholds: { lines: 70, branches: 70, functions: 70, statements: 70 },
    },
  },
});
