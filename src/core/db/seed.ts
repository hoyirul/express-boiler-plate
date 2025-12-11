import { DefaultServer } from "@/core/db"; // import koneksi Drizzle kamu
import { users } from "@/core/db/schema/user.schema";
import { roles } from "@/core/db/schema/role.schema";
import { permissions } from "@/core/db/schema/permission.schema";
import { role_has_permissions } from "@/core/db/schema/role-has-permissions.schema";
import { model_has_roles } from "@/core/db/schema/model-has-roles.schema";
import { model_has_permissions } from "@/core/db/schema/model-has-permissions.schema";
import bcrypt from "bcryptjs";
// UUID
import { v4 as uuidv4 } from "uuid";

async function seed() {
  const db = await DefaultServer(); // PENTING: panggil fungsi dulu

  try {
    console.log("Seeding Roles...");
    const [superadminRoleId, userRoleId] = await db.insert(roles).values([
      { name: "superadmin", guard_name: "api" },
      { name: "user", guard_name: "api" },
    ]).$returningId({ id: roles.id });

    console.log("Seeding Permissions...");
    const [viewUserPermissionId, createUserPermissionId, editUserPermissionId] = await db.insert(permissions).values([
      { name: "view:user", guard_name: "api" },
      { name: "create:user", guard_name: "api" },
      { name: "edit:user", guard_name: "api" },
    ]).$returningId({ id: permissions.id });

    console.log("Seeding Role-Permissions...");
    await db.insert(role_has_permissions).values([
      { role_id: superadminRoleId.id, permission_id: viewUserPermissionId.id },
      { role_id: superadminRoleId.id, permission_id: createUserPermissionId.id },
      { role_id: superadminRoleId.id, permission_id: editUserPermissionId.id },
    ]);

    console.log("Seeding Users...");
    const superadminID = uuidv4();
    const normalUserID = uuidv4();
    const [superAdminUserId, normalUserId] = await db.insert(users).values([
      {
        id: superadminID,
        name: "Super Admin",
        email: "superadmin@mail.com",
        password: await bcrypt.hash("password", 10),
        status: "active",
      },
      {
        id: normalUserID,
        name: "Normal User",
        email: "user@mail.com",
        password: await bcrypt.hash("password", 10),
        status: "active",
      },
    ]).$returningId({ id: users.id });

    console.log("Seeding Model-Roles...");
    await db.insert(model_has_roles).values([
      { role_id: superadminRoleId.id, model_type: "User", model_id: superadminID },
      { role_id: userRoleId.id, model_type: "User", model_id: normalUserID },
    ]);

    console.log("Seeding Model-Permissions...");
    await db.insert(model_has_permissions).values([
      { permission_id: createUserPermissionId.id, model_type: "User", model_id: superadminID },
    ]);

    console.log("✅ Seeding finished!");
  } catch (error) {
    console.error("Seeding failed:", error);
  }
}

seed().then(() => process.exit(0));