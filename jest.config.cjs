module.exports = {
  rootDir: __dirname,
  testEnvironment: 'node',
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.base.json' }]
  },
  testMatch: ['<rootDir>/services/**/src/**/*.spec.ts'],
  modulePathIgnorePatterns: ['/dist/', '/node_modules/']
};
