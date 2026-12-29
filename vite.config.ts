import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

const TEST_MODE = 'test'

// No build, e não no navegador: assim uma publicação sem a variável falha e o site anterior continua no ar.
function assertClientId(mode: string) {
  if (!loadEnv(mode, import.meta.dirname).VITE_MAAXIS_CLIENT_ID) {
    throw new Error('Defina VITE_MAAXIS_CLIENT_ID (veja .env.example).')
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  if (mode !== TEST_MODE) assertClientId(mode)

  return {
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
      env: { VITE_MAAXIS_CLIENT_ID: 'profyla-web' },
    },
  }
})
