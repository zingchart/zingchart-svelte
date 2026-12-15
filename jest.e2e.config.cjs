// Real-browser tests: Puppeteer drives the real component and real zingchart.
// Run with `npm run test:e2e`.
module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/e2e/**/*.e2e.cjs'],
  transform: {},
  // Jest 27 doesn't understand package.json "exports" subpaths used by puppeteer
  moduleNameMapper: {
    '^puppeteer-core/internal/(.*)$': '<rootDir>/node_modules/puppeteer-core/lib/cjs/puppeteer/$1'
  },
  globalSetup: '<rootDir>/e2e/global-setup.cjs',
  testTimeout: 30000
};
