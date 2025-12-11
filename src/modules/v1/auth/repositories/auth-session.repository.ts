import { DefaultServer } from "@/core/db";
import { user_sessions } from "@/core/db/schema/user-session.schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

export class AuthSessionRepository {
  private getExecutor(tx?: any) {
    return tx || DefaultServer();
  }

  async createSession(userId: string, token: string, expiredAt: Date, tx?: any) {
    const db = await this.getExecutor(tx);

    const refreshToken = randomUUID(); // atau bikin JWT
    const refreshExpiredAt = new Date(expiredAt.getTime() + 1000 * 60 * 60 * 24 * 7); // +7 hari

    await db
      .insert(user_sessions)
      .values({
        user_id: userId,
        token,
        refresh_token: refreshToken,
        expired_at: expiredAt,
        refresh_expired_at: refreshExpiredAt,
      })
      .$returningId();

    return { user_id: userId, token, expired_at: expiredAt, refresh_token: refreshToken, refresh_expired_at: refreshExpiredAt };
  }

  async deleteSession(token: string, tx?: any) {
    const db = await this.getExecutor(tx);

    return db.delete(user_sessions).where(eq(user_sessions.token, token));
  }

  async findByToken(token: string, tx?: any) {
    const db = await this.getExecutor(tx);

    const result = await db
      .select()
      .from(user_sessions)
      .where(eq(user_sessions.token, token))
      .limit(1);

    return result[0] ?? null;
  }
}
