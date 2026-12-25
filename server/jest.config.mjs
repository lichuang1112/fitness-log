import os from 'node:os';
import path from 'node:path';

// Set before any worker imports src/config.ts (workers inherit the parent's environment).
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough';
process.env.DATABASE_FILE = path.join(os.tmpdir(), `fitness-log-jest-${process.pid}.db`);
process.env.AUTH_RATE_MAX = '100000';

/**
 * Tests run against real Express + real SQLite; `better-sqlite3` is mapped to the Jest-only
 * node:sqlite shim so a native rebuild is not required on machines without a C++ toolchain
 * (see src/__tests__/betterSqliteShim.ts). Run with `npm test` (passes --experimental-vm-modules).
 */
/** @type {import('jest').Config} */
export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  extensionsToTreatAsEsm: ['.ts'],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
    '^better-sqlite3$': '<rootDir>/src/__tests__/betterSqliteShim.ts',
  },
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        useESM: true,
        tsconfig: {
          module: 'NodeNext',
          moduleResolution: 'NodeNext',
          isolatedModules: true,
        },
      },
    ],
  },
};
