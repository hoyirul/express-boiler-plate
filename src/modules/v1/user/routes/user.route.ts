import { Router } from "express";
import { UserController } from "@/modules/v1/user/controllers/user.controller";
import { authMiddleware } from "@/shared/middlewares/auth.middleware";
import { can } from "@/shared/middlewares/rbac.middleware";

const router = Router();
const controller = new UserController();

// Test ping route
router.get("/ping", (req, res) => res.send("PONG"));

// CRUD routes
router.get("/", authMiddleware, can("view:users"), (req, res) => controller.getAll(req, res));
router.post("/", authMiddleware, can("create:user"), (req, res) => controller.create(req, res));
router.get("/:id", authMiddleware, can("view:user"), (req, res) => controller.getById(req, res));
router.put("/:id", authMiddleware, can("update:user"), (req, res) => controller.update(req, res));
router.delete("/:id", authMiddleware, can("delete:user"), (req, res) => controller.delete(req, res));
export default router;
