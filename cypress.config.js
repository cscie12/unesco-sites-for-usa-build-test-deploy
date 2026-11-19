import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    // `npm run preview` serves the BUILT site (dist/) here.
    baseUrl: 'http://localhost:4321',
    supportFile: false,
    video: false,
  },
});
