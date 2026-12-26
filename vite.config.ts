import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const isSingleFile = process.env.SINGLEFILE === 'true';

export default defineConfig({
  base: isSingleFile ? './' : '/motion-ui-studio/',
  plugins: isSingleFile ? [react(), viteSingleFile()] : [react()],
  build: {
    target: 'es2020',
    assetsInlineLimit: isSingleFile ? 100000000 : 4096,
  },
});
