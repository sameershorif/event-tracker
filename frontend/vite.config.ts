import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import type { UserConfig as VitestUserConfig } from 'vitest'

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    globals: true, // use describe/it/expect without imports
    environment: 'jsdom', // browser-like env
    setupFiles: './src/test/setup.ts',
    coverage: {
      reporter: ['text', 'json', 'html', 'lcov', 'cobertura'],
    },
  } satisfies VitestUserConfig['test'],
})
