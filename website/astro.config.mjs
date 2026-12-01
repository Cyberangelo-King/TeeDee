import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://teedeeedge.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  publicDir: './.public',
  outDir: process.env.TEEDEE_COMPATIBILITY === '1' ? './dist-compat' : './dist',
  compressHTML: false,
  devToolbar: { enabled: false },
});
