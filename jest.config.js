// Jest runs in native ESM mode (required by svelte-jester); see the "test" script.
export default {
  testEnvironment: 'jsdom',
  testEnvironmentOptions: { customExportConditions: ['browser'] },
  extensionsToTreatAsEsm: ['.svelte'],
  transform: {
    '^.+\\.svelte(\\.js)?$': '<rootDir>/svelte-transformer.js'
  },
  transformIgnorePatterns: ['/node_modules/(?!@testing-library/svelte)'],
  moduleNameMapper: {
    '^zingchart/es6$': '<rootDir>/src/__mocks__/zingchart-es6.js'
  },
  moduleFileExtensions: ['js', 'svelte'],
  setupFilesAfterEnv: ['@testing-library/jest-dom']
};
