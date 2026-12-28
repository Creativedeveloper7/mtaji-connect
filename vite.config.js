import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: ['index.html', 'admin/index.html'] } },
  test: { environment: 'jsdom', include: ['tests/**/*.test.{js,jsx}'] },
});
