import { Injectable } from '@angular/core';
import Database from '@tauri-apps/plugin-sql';

const DB_URL = 'sqlite:charactersheet.db';

@Injectable({
  providedIn: 'root',
})
export class DbConnectionService {
  private db: Database | null = null;
  private loadingPromise: Promise<Database> | null = null;

  async getConnection(): Promise<Database> {
    if (this.db) {
      return this.db;
    }

    if (!this.loadingPromise) {
      this.loadingPromise = Database.load(DB_URL)
        .then((instance) => {
          this.db = instance;
          return instance;
        })
        .catch((err) => {
          this.loadingPromise = null;
          throw err;
        });
    }

    return this.loadingPromise;
  }
}