// @ts-check
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Served at https://oriz.in/watch/order/ from the root of out/. The kit BaseLayout reads this for canonical URLs.
process.env.ORIZ_PATH_PREFIX ||= 'watch/order';

export default defineConfig({
  site: 'https://oriz.in',
  srcDir: './src',
  outDir: './out',
  output: 'static',
  integrations: [react()],
  trailingSlash: 'always',
  build: { format: 'directory', assets: 'watch/order/_astro' },
  vite: { plugins: [tailwindcss()], resolve: { alias: { '~': new URL('./src', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') } } },
});


