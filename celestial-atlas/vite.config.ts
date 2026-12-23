/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { prerender } from './prerender.ts'

// https://vite.dev/config/
export default defineConfig({
  // prerender(): static home, privacy and terms pages with no app code (web builds only).
  plugins: [react(), prerender()],
  // Accounts read the public Supabase URL and publishable key at build time,
  // under either the app's VITE_ names or the website's NEXT_PUBLIC_ names on Vercel.
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  // Vercel preview builds run as a demo: no accounts and no payments, as on the old site.
  define: { __ATLAS_PREVIEW__: JSON.stringify(process.env.VERCEL_ENV === 'preview') },
  // The GeoNames city list (~2.4 MB) is its own lazily loaded chunk, used only by the birthplace search.
  // deck.html is BlueDeck, the administrators' Bluesky deck, served at /deck (web builds only).
  // pycalc is the Personal Year calculator for the static campaign pages (src/campaigns/calculator.ts),
  // built from the same engine/cycles.ts as the app; prerender.ts links it into those pages.
  build: {
    chunkSizeWarningLimit: 2600,
    rollupOptions: { input: { main: 'index.html', deck: 'deck.html', pycalc: 'src/campaigns/calculator.ts' } },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
})
