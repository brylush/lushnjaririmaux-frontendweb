import type { Config } from 'jest';

export default {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testEnvironment: 'node',
  // start een MySQL-container met Testcontainers en voert de migraties uit (cursus H8)
  globalSetup: './test/jest.global-setup.ts',
  globalTeardown: './test/jest.global-teardown.ts',
  testRegex: '.e2e-spec.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  // seed.ts is een los script, geen deel van de API
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.spec.ts',
    '!src/drizzle/seed.ts',
    '!src/main.ts',
  ],
  coverageDirectory: './coverage',
} satisfies Config;
