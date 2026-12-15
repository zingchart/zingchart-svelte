// For a detailed explanation regarding each configuration property, visit:
// https://jestjs.io/docs/en/configuration.html

module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    "^.+\\.js$": [
      "babel-jest",
      { presets: [["@babel/preset-env", { targets: { node: "current" } }]] }
    ],
    "^.+\\.svelte$": "svelte-jester"
  },
  /* This is not working, does not fix problem when try to run tests.
   * Corresponding change attempted in package.json:

    "test": "NODE_OPTIONS=--experimental-vm-modules jest src",
   *
  transformIgnorePatterns: [
    "<rootDir>/node_modules/(?!(zingchart|zingchart-constants)/)"
  ],
   */
  transformIgnorePatterns: [
    '/node_modules/(?!zingchart-constants/)'
  ],
  moduleNameMapper: {
    '^zingchart/es6$': '<rootDir>/src/__mocks__/zingchart-es6.js'
  },
  moduleFileExtensions: [
    'js',
    'svelte'
  ],
  setupFilesAfterEnv: [
    '@testing-library/jest-dom/extend-expect'
  ]
};
