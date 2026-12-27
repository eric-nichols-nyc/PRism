import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173'

export default defineConfig({
  testDir: './tests',
  use: { baseURL },
  webServer: {
    // Allow an independent test server while the developer has Vite open.
    command: 'pnpm run dev --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
    url: baseURL,
  },
})
