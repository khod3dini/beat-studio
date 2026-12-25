import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = env.VITE_BASE_PATH || '/';
  return {
    base,
    build: {
      outDir: 'dist',
      sourcemap: false,
      target: 'es2022',
      assetsInlineLimit: 4096,
    },
    server: {
      port: 5173,
      strictPort: false,
    },
    test: {
      environment: 'node',
      include: ['tests/**/*.test.js'],
    },
  };
});
