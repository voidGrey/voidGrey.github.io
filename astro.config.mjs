import { defineConfig } from 'astro/config';
import { person } from './src/data/content.js';

export default defineConfig({
  site: person.site,
  i18n: { defaultLocale: 'tr', locales: ['tr', 'en'] },
});
