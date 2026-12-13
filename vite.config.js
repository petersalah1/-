import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Keep build assets relative so a static preview can live in a subfolder.
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] });
