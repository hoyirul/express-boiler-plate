import { DefaultServer } from "@/core/db";
import { roles } from "@/core/db/schema/role.schema";
import { permissions } from "@/core/db/schema/permission.schema";
import { role_has_permissions } from "@/core/db/schema/role-has-permissions.schema";
import { model_has_roles } from "@/core/db/schema/model-has-roles.schema";
import { model_has_permissions } from "@/core/db/schema/model-has-permissions.schema";
import { eq } from "drizzle-orm";

export class RbacService {
  private getExecutor(tx?: any) {
    return tx || DefaultServer();
  }

  async createRole(name: string, guard = "api", tx?: any) {
    const db = await this.getExecutor(tx);
    const [existing] = await db.select().from(roles).where({ name });
    if (existing) return existing.id;

    const [roleId] = await db.insert(roles).values({ name, guard_name: guard }).$returningId({ id: roles.id });
    return roleId.id;
  }

  async createPermission(name: string, guard = "api", tx?: any) {
    const db = await this.getExecutor(tx);
    const [existing] = await db.select().from(permissions).where({ name });
    if (existing) return existing.id;

    const [permId] = await db.insert(permissions).values({ name, guard_name: guard }).$returningId({ id: permissions.id });
    return permId.id;
  }

  async assignRole(userId: string | number, roleId: number, tx?: any) {
    const db = await this.getExecutor(tx);
    await db.insert(model_has_roles).values({
      model_type: "User",
      model_id: userId,
      role_id: roleId,
    }).onConflictDoNothing();
  }

  async assignPermissionToRole(roleId: number, permissionId: number, tx?: any) {
    const db = await this.getExecutor(tx);
    await db.insert(role_has_permissions).values({
      role_id: roleId,
      permission_id: permissionId,
    }).onConflictDoNothing();
  }

  async assignPermissionToUser(userId: string | number, permissionId: number, tx?: any) {
    const db = await this.getExecutor(tx);
    await db.insert(model_has_permissions).values({
      model_type: "User",
      model_id: userId,
      permission_id: permissionId,
    }).onConflictDoNothing();
  }

  async hasPermission(userId: string, permissionName: string, tx?: any) {
    if (!userId) return false; // user belum login

    const db = await this.getExecutor(tx);

    // Ambil semua roles user + join nama role
    const userRoles = await db.select({
      role_id: model_has_roles.role_id,
      role_name: roles.name,
    })
    .from(model_has_roles)
    .innerJoin(roles, eq(model_has_roles.role_id, roles.id))
    .where(eq(model_has_roles.model_type, "User"))
    .where(eq(model_has_roles.model_id, String(userId)));

    // Kalau ada superadmin, bypass semua permission
    if (userRoles.some((r: { role_name: string; }) => r.role_name === "superadmin")) return true;

    // Ambil permission
    const [perm] = await db.select().from(permissions).where({ name: permissionName });
    if (!perm) return false;

    // Cek direct permission
    const direct = await db.select().from(model_has_permissions)
      .where(eq(model_has_permissions.model_type, "User"))
      .where(eq(model_has_permissions.model_id, String(userId)))
      .where(eq(model_has_permissions.permission_id, perm.id));
    if (direct.length) return true;

    // Cek via role
    const viaRole = await db.select()
      .from(model_has_roles)
      .innerJoin(role_has_permissions, eq(model_has_roles.role_id, role_has_permissions.role_id))
      .where(eq(model_has_roles.model_type, "User"))
      .where(eq(model_has_roles.model_id, String(userId)))
      .where(eq(role_has_permissions.permission_id, perm.id));

    return viaRole.length > 0;
  }
}
