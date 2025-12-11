import { DefaultServer } from "@/core/db";
import { users } from "@/core/db/schema/user.schema";
import { desc, eq, sql } from "drizzle-orm";
import { CreateUserDTO, UpdateUserDTO } from "@/modules/v1/user/domains/user.types";

export class UserRepository {
  // bisa optional, default pakai db biasa
  private getExecutor(tx?: any) {
    return tx || DefaultServer();
  }

  async findAll(page: number = 1, perPage: number = 10, tx?: any) {
    const db = await this.getExecutor(tx);
    const offset = (page - 1) * perPage;

    const items = await db.select().from(users).orderBy(desc(users.created_at)).limit(perPage).offset(offset);
    const totalResult = await db.select({ count: sql`count(*)` }).from(users);
    const total = Number(totalResult[0]?.count ?? 0);

    return { items, total };
  }

  // find by name, email, and status
  async isExist(name: string, email: string, status: "active" | "inactive" | "banned", tx?: any): Promise<boolean> {
    const db = await this.getExecutor(tx);
    const query = await db
      .select()
      .from(users)
      .where(
        eq(users.name, name),
        eq(users.email, email),
        eq(users.status, status)
      )
      .limit(1);

    return query.length > 0;
  }

  async findById(id: string, tx?: any) {
    const db = await this.getExecutor(tx);
    const result = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return result[0] ?? null;
  }

  async create(payload: CreateUserDTO, tx?: any) {
    const db = await this.getExecutor(tx);
    await db.insert(users).values(payload);
    return payload;
  }

  async update(id: string, payload: UpdateUserDTO, tx?: any) {
    const db = await this.getExecutor(tx);
    await db
      .update(users)
      .set(payload)
      .where(eq(users.id, id));
    return payload;
  }

  async delete(id: string, tx?: any) {
    const db = await this.getExecutor(tx);
    return db.delete(users).where(eq(users.id, id));
  }
}
