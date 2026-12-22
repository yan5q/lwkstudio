import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
  
/** The fonts every page uses above the fold, fetched together with the CSS so the text settles once. */
const preloadFonts: Plugin = {
  name: "preload-fonts",
  transformIndexHtml: {
    order: "post",
    handler: (_html, { bundle }) =>
      Object.keys(bundle ?? {})
        .filter((f) => /(unbounded|funnel-sans)-latin(-ext)?-wght-normal-.*\.woff2$/.test(f))
        .map((f) => ({
          tag: "link",
          attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: "", href: `/${f}` },
          injectTo: "head" as const,
        })),
  },
}

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), preloadFonts],
  base: '/',
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // No source maps in production: keeps the original source out of the public bundle
    sourcemap: false,
    // Optimize chunk splitting for better caching
    copyPublicDir: !isSsrBuild,
    rollupOptions: isSsrBuild ? {} : {
      output: {
        manualChunks: {
          // Split vendor chunks for better caching
          'react-vendor': ['react', 'react-dom'],
          'router': ['react-router-dom'],
          // GSAP and its plugins (hero entrance, process scroll). framer-motion is left to
          // Rollup: only the lazy quote forms use it, so it stays off the home page.
          'gsap': ['gsap', 'gsap/ScrollTrigger', 'gsap/SplitText', '@gsap/react'],
          'ui': ['lucide-react', 'clsx', 'tailwind-merge', 'class-variance-authority'],
        },
      },
    },
    // Reduce chunk size warnings threshold
    chunkSizeWarningLimit: 500,
    // Use esbuild for minification (faster and built-in)
    minify: 'esbuild',
    // Target modern browsers for smaller bundles
    target: 'es2020',
  },
  // the build-time render (src/entry-server.tsx) bundles everything into one Node script
  ssr: isSsrBuild ? { noExternal: true } : {},
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'framer-motion', 'gsap'],
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
        secure: false,
      },
    },
  },
}))
