import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // vitest ships its own copy of Vite's types; the cast avoids a duplicate-type mismatch.
  plugins: [react() as never],
  // Porta fixa do Profyla (é o endereço de retorno cadastrado no login Maaxis: http://localhost:5175/auth/callback).
  server: { port: 5175, strictPort: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    css: false,
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
