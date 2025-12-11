import { Router } from "express";
import { AuthController } from "@/modules/v1/auth/controllers/auth.controller";
import { authMiddleware } from "@/shared/middlewares/auth.middleware";

const router = Router();
const controller = new AuthController();

// Test ping route
router.get("/ping", (req, res) => res.send("PONG"));

// Auth routes
router.post("/login", (req, res) => controller.login(req, res));
router.post("/logout", authMiddleware, (req, res) => controller.logout(req, res));
router.get("/me", authMiddleware, (req, res) => controller.me(req, res));

export default router;
