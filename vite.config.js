import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import winterRange from './tools/winterRange.js';

export default defineConfig({
  plugins: [react(), winterRange()],
  server: {
    fs: {
      // Custom deny lists replace Vite's defaults. Preserve those protections.
      deny: [
        '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**',
        '**/.vercel/**', '**/.private/**', '**/.codex/**', '**/backups/**',
        '*.{jks,ppk,zip,bak,log,fbx}', 'id_rsa', 'id_ed25519',
      ],
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three\.core\.js$/, priority: 2 },
            { name: 'three-renderer', test: /three\.module\.js$/ },
            { name: 'react', test: /node_modules[\\/]react(-dom|-router)?[\\/]/ },
          ],
        },
      },
    },
  },
});
