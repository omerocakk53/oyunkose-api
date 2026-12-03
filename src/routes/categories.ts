import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { prisma } from "../lib/prisma";

export const categoryRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/categories",
    {
      schema: {
        tags: ["Categories"],
        summary: "Kategorileri listele",
      },
    },
    async () => {
      const categories = await prisma.category.findMany({
        orderBy: { order: "asc" },
        include: { _count: { select: { games: true } } },
      });

      return {
        items: categories.map((category) => ({
          id: category.id,
          slug: category.slug,
          name: category.name,
          description: category.description,
          icon: category.icon,
          order: category.order,
          gameCount: category._count.games,
        })),
      };
    },
  );
};
