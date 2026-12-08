import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: {
    __UXIGL_VERSION__: JSON.stringify('2.8.1'),
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/core/**/*.ts'],
    },
  },
});
