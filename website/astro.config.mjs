import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://teedeeedge.com',
  vite: { define: { __TEEDEE_LAUNCH_INDEXING__: JSON.stringify(process.env.CONTEXT === "production" && process.env.TEEDEE_PUBLIC_INDEX === "1") } },
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  publicDir: './.public',
  outDir: process.env.TEEDEE_COMPATIBILITY === '1' ? './dist-compat' : './dist',
  compressHTML: false,
  devToolbar: { enabled: false },
});
