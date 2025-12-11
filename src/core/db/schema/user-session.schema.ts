import { mysqlTable, serial, varchar, mysqlEnum, timestamp } from "drizzle-orm/mysql-core";

export const StatusEnum =  mysqlEnum('status', ['active', 'inactive', 'banned']);

export const user_sessions = mysqlTable("user_sessions", {
  id: serial("id").primaryKey(),
  user_id: varchar("user_id", { length: 36 }).notNull(),
  token: varchar("token", { length: 512 }).notNull(), // access token
  refresh_token: varchar("refresh_token", { length: 512 }).notNull(),
  expired_at: timestamp("expired_at").notNull(),
  refresh_expired_at: timestamp("refresh_expired_at").notNull(),
  created_at: timestamp("created_at").notNull().defaultNow(),
  updated_at: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
}, (table) => ({
  fk_user: {
    foreignKey: table.user_id,
    references: "users.id",
  },
}));
