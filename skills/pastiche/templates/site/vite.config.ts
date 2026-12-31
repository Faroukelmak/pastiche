import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// npm run build: a normal static site. npm run one: the same site in one HTML file, to look at it without a server.
export default defineConfig(({ mode }) => ({ plugins: [react(), tailwind(), ...(mode === 'one' ? [viteSingleFile()] : [])] }))
