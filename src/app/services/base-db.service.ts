import { inject } from '@angular/core';
import type { QueryResult } from '@tauri-apps/plugin-sql';
import { DbConnectionService } from './db-connection.service';

export abstract class BaseDbService<T extends object> {
  protected readonly dbConnection = inject(DbConnectionService);
  protected abstract readonly tableName: string;

  protected async query<R = T>(sql: string, params: unknown[] = []): Promise<R[]> {
    const db = await this.dbConnection.getConnection();
    return db.select<R[]>(sql, params);
  }

  protected async queryOne<R = T>(sql: string, params: unknown[] = []): Promise<R | null> {
    const rows = await this.query<R>(sql, params);
    return rows[0] ?? null;
  }

  protected async execute(sql: string, params: unknown[] = []): Promise<QueryResult> {
    const db = await this.dbConnection.getConnection();
    return db.execute(sql, params);
  }

  async findAll(): Promise<T[]> {
    return this.query<T>(`SELECT * FROM ${this.tableName}`);
  }

  async findById(id: number | string): Promise<T | null> {
    return this.queryOne<T>(`SELECT * FROM ${this.tableName} WHERE id = $1`, [id]);
  }

  async deleteById(id: number | string): Promise<QueryResult> {
    return this.execute(`DELETE FROM ${this.tableName} WHERE id = $1`, [id]);
  }
}