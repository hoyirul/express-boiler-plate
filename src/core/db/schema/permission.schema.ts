import { sql } from "drizzle-orm";
import { mysqlTable, bigint, varchar, timestamp } from "drizzle-orm/mysql-core";

export const permissions = mysqlTable("permissions", {
  id: bigint("id", { mode: "number" }).primaryKey().autoincrement(),
  name: varchar("name", { length: 100 }).notNull(),
  guard_name: varchar("guard_name", { length: 100 }).default("web"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").onUpdateNow(),
});

