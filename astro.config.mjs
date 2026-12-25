import { defineConfig } from 'astro/config';

export default defineConfig({
  // Where the site lives. Set these when publishing; on your own computer it is simply "/".
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
});
