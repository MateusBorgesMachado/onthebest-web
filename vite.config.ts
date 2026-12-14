import { copyFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Nome do repositório no GitHub Pages. Troque se o repo tiver outro nome.
const pagesBase = '/onthebest-web/'

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'
  const fileEnv = loadEnv(mode, process.cwd(), 'VITE_')
  const supabaseUrl = process.env.VITE_SUPABASE_URL || fileEnv.VITE_SUPABASE_URL
  const supabaseKey =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY || fileEnv.VITE_SUPABASE_PUBLISHABLE_KEY

  if (pages && (!supabaseUrl || !supabaseKey)) {
    throw new Error(
      'Defina VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY para o build do GitHub Pages.',
    )
  }

  return {
    base: pages ? pagesBase : '/',
    plugins: [
      react(),
      {
        name: 'github-pages-spa-fallback',
        apply: 'build',
        closeBundle() {
          if (!pages) return
          const dist = resolve('dist')
          copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'))
          writeFileSync(resolve(dist, '.nojekyll'), '')
        },
      },
    ],
  }
})
