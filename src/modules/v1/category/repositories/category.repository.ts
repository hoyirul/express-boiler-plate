import { DefaultServer } from "@/core/db";
import { categories } from "@/core/db/schema/category.schema";
import { desc, eq, sql } from "drizzle-orm";
import { CreateCategoryDTO, UpdateCategoryDTO } from "@/modules/v1/category/domains/category.types";

export class CategoryRepository {
  // bisa optional, default pakai db biasa
  private getExecutor(tx?: any) {
    return tx || DefaultServer();
  }

  async findAll(page: number = 1, perPage: number = 10, tx?: any) {
    const db = await this.getExecutor(tx);
    const offset = (page - 1) * perPage;

    const items = await db
      .select()
      .from(categories)
      .orderBy(desc(categories.created_at))
      .offset(offset)
      .limit(perPage);

    const totalResult = await db.select({ count: sql`count(*)` }).from(categories);
    const total = Number(totalResult[0]?.count ?? 0);

    return { items, total };
  }

  // find by name, email, and status
  async isExist(name: string, tx?: any): Promise<boolean> {
    const db = await this.getExecutor(tx);
    const query = await db
      .select()
      .from(categories)
      .where(
        eq(categories.name, name),
      )
      .limit(1);

    return query.length > 0;
  }

  async findById(id: number, tx?: any) {
    const db = await this.getExecutor(tx);
    const result = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1);

    return result[0] ?? null;
  }

  async create(payload: CreateCategoryDTO, tx?: any) {
    const db = await this.getExecutor(tx);
    await db.insert(categories).values(payload);
    return payload;
  }

  async update(id: number, payload: UpdateCategoryDTO, tx?: any) {
    const db = await this.getExecutor(tx);
    await db
      .update(categories)
      .set(payload)
      .where(eq(categories.id, id));
    return payload;
  }

  async delete(id: number, tx?: any) {
    const db = await this.getExecutor(tx);
    return db.delete(categories).where(eq(categories.id, id));
  }
}
