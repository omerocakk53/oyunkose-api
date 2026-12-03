import type { FastifyInstance } from "fastify";
import { adminRoutes } from "./admin";
import { adRoutes } from "./ads";
import { authRoutes } from "./auth";
import { categoryRoutes } from "./categories";
import { gameRoutes } from "./games";
import { scoreRoutes } from "./scores";
import { siteRoutes } from "./site";

export async function registerRoutes(app: FastifyInstance) {
  await app.register(adRoutes);
  await app.register(gameRoutes);
  await app.register(categoryRoutes);
  await app.register(scoreRoutes);
  await app.register(siteRoutes);
  await app.register(authRoutes);
  await app.register(adminRoutes);
}
