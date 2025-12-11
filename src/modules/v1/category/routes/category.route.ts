import { Router } from "express";
import { CategoryController } from "@/modules/v1/category/controllers/category.controller";

const router = Router();
const controller = new CategoryController();

// Test ping route
router.get("/ping", (req, res) => res.send("PONG"));

// CRUD routes
router.get("/", (req, res) => controller.getAll(req, res));
router.post("/", (req, res) => controller.create(req, res));
router.get("/:id", (req, res) => controller.getById(req, res));
router.put("/:id", (req, res) => controller.update(req, res));
router.delete("/:id", (req, res) => controller.delete(req, res));

export default router;
