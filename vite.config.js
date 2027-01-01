import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const DEFAULT_NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1';

const readUrl = (value) => {
  try {
    return new URL((value || '').trim() || DEFAULT_NVIDIA_BASE_URL);
  } catch {
    return new URL(DEFAULT_NVIDIA_BASE_URL);
  }
};

// Same-origin relay for the Chill Concierge. The browser never sees the API key:
// Vite injects it while proxying to NVIDIA. Server-only env names (no VITE_ prefix)
// are read via loadEnv('', ...) and are never exposed to the client bundle.
const conciergeProxy = (env) => {
  const base = readUrl(env.NVIDIA_BASE_URL);
  const basePath = base.pathname.replace(/\/+$/, '');
  const apiKey = (env.NVIDIA_API_KEY || '').trim();

  return {
    '/api/concierge': {
      target: base.origin,
      changeOrigin: true,
      rewrite: () => `${basePath}/chat/completions`,
      configure: (proxy) => {
        proxy.on('proxyReq', (proxyReq) => {
          if (apiKey) proxyReq.setHeader('Authorization', `Bearer ${apiKey}`);
        });
      },
    },
  };
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxy = conciergeProxy(env);

  return {
    plugins: [react()],
    publicDir: mode === 'production' ? false : 'public',
    server: {
      host: true,
      port: 5173,
      proxy,
    },
    preview: {
      host: true,
      port: 4173,
      proxy,
    },
    test: {
      environment: 'node',
      include: ['tests/**/*.test.{js,jsx,ts}'],
    },
    build: {
      target: 'es2020',
      chunkSizeWarningLimit: 1600,
      rollupOptions: {
        output: {
          manualChunks: {
            three: ['three', '@react-three/fiber', '@react-three/drei'],
            motion: ['framer-motion'],
            router: ['react-router-dom'],
            supabase: ['@supabase/supabase-js'],
          },
        },
      },
    },
  };
});
