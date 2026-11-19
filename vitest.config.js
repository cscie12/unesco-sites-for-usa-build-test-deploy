// getViteConfig() reuses Astro's setup (including the Vue plugin),
// so Vitest understands .vue files the same way the build does.
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    environment: 'jsdom', // a fake browser DOM, so components can be mounted
    include: ['tests/**/*.test.js'],
  },
});
