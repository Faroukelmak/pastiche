import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// one self-contained index.html, written to docs/ at the root of the repository
export default defineConfig({ plugins: [react(), tailwind(), viteSingleFile()], build: { outDir: '../../docs', emptyOutDir: true } })
