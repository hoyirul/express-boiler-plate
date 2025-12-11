import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { rateLimiter } from "@/shared/middlewares/rate-limiter.middleware";

import authRoutes from "@/modules/v1/auth/routes/auth.route";
import userRoutes from "@/modules/v1/user/routes/user.route";
import categoryRoutes from "@/modules/v1/category/routes/category.route";

const app = express();

// middlewares
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// rate limiter
app.use(rateLimiter);

// test route
app.get("/", (req, res) => res.json({ message: "API Ready 🚀" }));

const v1 = "/api/v1";

// route modules
app.use(`${v1}/auth`, authRoutes);
app.use(`${v1}/users`, userRoutes);
app.use(`${v1}/categories`, categoryRoutes);

export default app;

