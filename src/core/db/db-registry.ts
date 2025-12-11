import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { env } from "@/core/config/env";

const globalForDb = globalThis as unknown as {
  conn: any | undefined;
  db: any | undefined;
};

export const getConnection = async () => {
  if (!globalForDb.conn) {
    globalForDb.conn = mysql.createConnection({
      host: env.DB_HOST,
      port: Number(env.DB_PORT),
      user: env.DB_USER,
      password: env.DB_PASS,
      database: env.DB_NAME,
    });
  }
  return globalForDb.conn;
};

// For multiple imports in dev environment
export const DefaultServer = async () => {
  if (!globalForDb.db) {
    const conn = await getConnection();
    globalForDb.db = drizzle(conn);
  }
  return globalForDb.db;
};
