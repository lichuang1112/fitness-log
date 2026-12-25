/**
 * Jest-only stand-in for better-sqlite3, backed by Node's built-in node:sqlite.
 *
 * better-sqlite3 needs a native binding (prebuilt download or a C++ toolchain). On machines
 * that have neither, the API tests still run against real SQLite and the real schema by
 * mapping `better-sqlite3` to this class in jest.config.cjs. Production code is untouched.
 */
import { DatabaseSync, type SQLInputValue, type StatementSync } from 'node:sqlite';

type Bound = Record<string, SQLInputValue> | SQLInputValue[];
type Row = Record<string, unknown>;
type RunResult = { changes: number | bigint; lastInsertRowid: number | bigint };

class Statement {
  private readonly statement: StatementSync;

  constructor(statement: StatementSync) {
    this.statement = statement;
  }

  get(params?: Bound): Row | undefined {
    if (params === undefined) return this.statement.get() as Row | undefined;
    if (Array.isArray(params)) return this.statement.get(...params) as Row | undefined;
    return this.statement.get(params) as Row | undefined;
  }

  all(params?: Bound): Row[] {
    if (params === undefined) return this.statement.all() as Row[];
    if (Array.isArray(params)) return this.statement.all(...params) as Row[];
    return this.statement.all(params) as Row[];
  }

  run(params?: Bound): RunResult {
    if (params === undefined) return this.statement.run() as RunResult;
    if (Array.isArray(params)) return this.statement.run(...params) as RunResult;
    return this.statement.run(params) as RunResult;
  }
}

export default class Database {
  private readonly db: DatabaseSync;

  constructor(filename: string) {
    this.db = new DatabaseSync(filename);
  }

  exec(sql: string): void {
    this.db.exec(sql);
  }

  prepare(sql: string): Statement {
    return new Statement(this.db.prepare(sql));
  }

  close(): void {
    this.db.close();
  }
}
