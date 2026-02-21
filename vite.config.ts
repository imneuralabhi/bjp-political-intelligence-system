import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const n8nTarget = env.VITE_N8N_WEBHOOK_URL ?? '';

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    optimizeDeps: {
      include: ['xlsx'],
    },
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    server: {
      proxy: n8nTarget
        ? {
          '/n8n-webhook': {
            target: n8nTarget,
            changeOrigin: true,
            rewrite: () => '',
            secure: true,
          },
        }
        : undefined,
    },
  };
});

