import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
import dotenv from 'dotenv';

dotenv.config({
  path: `env/.env.${process.env.ENV ?? 'recette'}`,
});
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* 4 tests en même temps sur la CI */
  workers: process.env.CI ? 4 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: process.env.URL,
    // pas d'animations pendant les tests (la neige de Noël ralentit WebKit sur la CI)
    contextOptions: { reducedMotion: 'reduce' },

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    // lancé une seule fois avant les navigateurs : remet en stock les produits achetés par les tests
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },

    // tests API : pas besoin de navigateur, on les lance une seule fois
    {
      name: 'api',
      testMatch: /api\/.*\.spec\.ts/,
    },

    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: [/api\//, /adminproduct\.spec\.ts/, /admintheme\.spec\.ts/],
      dependencies: ['setup'],
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testIgnore: [/api\//, /adminproduct\.spec\.ts/, /admintheme\.spec\.ts/],
      dependencies: ['setup'],
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      testIgnore: [/api\//, /adminproduct\.spec\.ts/, /admintheme\.spec\.ts/],
      dependencies: ['setup'],
    },

    // lancé en dernier : ces tests mettent un produit en ligne quelques secondes,
    // et les autres tests attendent 139 produits dans la boutique
    // (le test du thème est ici aussi : il change le décor du site pour tout le monde)
    {
      name: 'admin-produit',
      use: { ...devices['Desktop Chrome'] },
      testMatch: [/adminproduct\.spec\.ts/, /admintheme\.spec\.ts/],
      // un test après l'autre : ils utilisent le même produit
      fullyParallel: false,
      dependencies: ['api', 'chromium', 'firefox', 'webkit'],
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
