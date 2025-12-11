import { DefaultServer } from "@/core/db";
import { users } from "@/core/db/schema/user.schema";
import { eq } from "drizzle-orm";

export class AuthRepository {
  // bisa optional, default pakai db biasa
  private getExecutor(tx?: any) {
    return tx || DefaultServer();
  }

  // login
  async findByEmail(email: string, tx?: any) {
    const db = await this.getExecutor(tx);
    // findFirst
    const result = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return result[0] ?? null;
  }

  // Me
  async findById(id: string, tx?: any) {
    const db = await this.getExecutor(tx);
    const result = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return result[0] ?? null;
  }
}
