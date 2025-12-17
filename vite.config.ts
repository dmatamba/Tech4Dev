import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Fix: Cast process to any to avoid "Property 'cwd' does not exist on type 'Process'" TS error.
  const env = loadEnv(mode, (process as any).cwd(), '');
  return {
    plugins: [react()],
    define: {
      // Cela permet de remplacer process.env.API_KEY par la vraie valeur lors du build
      'process.env.API_KEY': JSON.stringify(env.API_KEY)
    }
  };
});