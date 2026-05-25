import { Pool, type PoolClient } from "pg";
import type { ServerConnection } from "./config";
import { buildConnectionString } from "./config";

export class DatabasePool {
  private pools: Map<string, Pool> = new Map();

  getPool(conn: ServerConnection): Pool {
    const key = conn.id;
    if (!this.pools.has(key)) {
      const pool = new Pool({
        connectionString: buildConnectionString(conn),
        max: 5,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      });
      this.pools.set(key, pool);
    }
    return this.pools.get(key)!;
  }

  async query(conn: ServerConnection, text: string, params?: unknown[]) {
    const pool = this.getPool(conn);
    try {
      const result = await pool.query(text, params);
      return result;
    } catch (error) {
      console.error(`Query error on ${conn.name}:`, error);
      throw error;
    }
  }

  async getClient(conn: ServerConnection): Promise<PoolClient> {
    const pool = this.getPool(conn);
    return pool.connect();
  }

  async testConnection(conn: ServerConnection): Promise<{ ok: boolean; error?: string }> {
    try {
      const pool = this.getPool(conn);
      await pool.query("SELECT 1");
      return { ok: true };
    } catch (error) {
      return { ok: false, error: String(error) };
    }
  }

  async close(conn: ServerConnection): Promise<void> {
    const pool = this.pools.get(conn.id);
    if (pool) {
      await pool.end();
      this.pools.delete(conn.id);
    }
  }

  async closeAll(): Promise<void> {
    for (const [, pool] of this.pools) {
      await pool.end();
    }
    this.pools.clear();
  }
}

// Singleton instance
export const dbPool = new DatabasePool();
