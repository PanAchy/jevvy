declare module "bun:sqlite" {
  export class Database {
    constructor(filename: string)
    exec(sql: string): void
    prepare(sql: string): {
      all(...values: readonly (string | number | null)[]): unknown[]
      run(...values: readonly (string | number | null)[]): unknown
      finalize(): void
    }
    close(): void
  }
}
