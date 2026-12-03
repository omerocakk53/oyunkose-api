import { Prisma } from "@prisma/client";
import { z } from "zod";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { prisma } from "../lib/prisma";
import { serializeGame } from "../lib/serialize";

const listQuery = z.object({
  q: z.string().trim().min(1).max(80).optional(),
  category: z.string().trim().min(1).max(80).optional(),
  sort: z.enum(["newest", "popular", "title"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
});

const slugParams = z.object({ slug: z.string().min(1).max(120) });

export const gameRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/games",
    {
      schema: {
        tags: ["Games"],
        summary: "Oyunları listele",
        querystring: listQuery,
      },
    },
    async (request) => {
      const { q, category, sort, page, limit } = request.query;
      const where: Prisma.GameWhereInput = { published: true };

      if (q) {
        where.OR = [
          { title: { contains: q } },
          { description: { contains: q } },
          { tagline: { contains: q } },
        ];
      }

      if (category) {
        where.categories = { some: { category: { slug: category } } };
      }

      const orderBy: Prisma.GameOrderByWithRelationInput =
        sort === "popular"
          ? { plays: "desc" }
          : sort === "title"
            ? { title: "asc" }
            : { createdAt: "desc" };

      const [total, items] = await Promise.all([
        prisma.game.count({ where }),
        prisma.game.findMany({
          where,
          orderBy,
          skip: (page - 1) * limit,
          take: limit,
          include: { categories: { include: { category: true } } },
        }),
      ]);

      return {
        items: items.map(serializeGame),
        total,
        page,
        limit,
        pages: Math.max(1, Math.ceil(total / limit)),
      };
    },
  );

  app.get(
    "/games/:slug",
    {
      schema: {
        tags: ["Games"],
        summary: "Tek oyun detayı",
        params: slugParams,
      },
    },
    async (request, reply) => {
      const game = await prisma.game.findFirst({
        where: { slug: request.params.slug, published: true },
        include: {
          categories: { include: { category: true } },
          scores: { orderBy: [{ value: "desc" }, { createdAt: "asc" }], take: 10 },
        },
      });

      if (!game) {
        return reply.code(404).send({ error: "NotFound", message: "Oyun bulunamadı" });
      }

      return {
        ...serializeGame(game),
        topScores: game.scores.map((score, index) => ({
          rank: index + 1,
          value: score.value,
          playerName: score.playerName,
          createdAt: score.createdAt,
        })),
      };
    },
  );

  app.post(
    "/games/:slug/play",
    {
      schema: {
        tags: ["Games"],
        summary: "Oynanma sayacını artır",
        params: slugParams,
      },
      config: { rateLimit: { max: 60, timeWindow: "1 minute" } },
    },
    async (request, reply) => {
      const game = await prisma.game.findUnique({ where: { slug: request.params.slug } });
      if (!game) {
        return reply.code(404).send({ error: "NotFound", message: "Oyun bulunamadı" });
      }

      const updated = await prisma.game.update({
        where: { id: game.id },
        data: { plays: { increment: 1 } },
        select: { slug: true, plays: true },
      });

      return { ok: true, ...updated };
    },
  );
};
