import { Prisma } from "@prisma/client";
import { z } from "zod";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { prisma } from "../lib/prisma";

const leaderboardQuery = z.object({
  game: z.string().trim().min(1).max(120).optional(),
  period: z.enum(["all", "week", "month"]).default("all"),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const scoreBody = z.object({
  gameSlug: z.string().trim().min(1).max(120),
  value: z.number().int().min(0).max(1_000_000_000),
  playerName: z.string().trim().min(1).max(24).optional(),
  sessionId: z.string().trim().min(6).max(64).optional(),
  country: z.string().trim().length(2).optional(),
  meta: z.record(z.unknown()).optional(),
});

export const scoreRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/leaderboard",
    {
      schema: {
        tags: ["Scores"],
        summary: "Liderlik tablosu",
        querystring: leaderboardQuery,
      },
    },
    async (request) => {
      const { game, period, limit } = request.query;
      const where: Prisma.ScoreWhereInput = { game: { published: true } };

      if (game) {
        where.game = { slug: game, published: true };
      }

      if (period !== "all") {
        const since = new Date();
        if (period === "week") since.setDate(since.getDate() - 7);
        if (period === "month") since.setMonth(since.getMonth() - 1);
        where.createdAt = { gte: since };
      }

      const scores = await prisma.score.findMany({
        where,
        orderBy: [{ value: "desc" }, { createdAt: "asc" }],
        take: limit,
        include: { game: { select: { slug: true, title: true } } },
      });

      return {
        period,
        items: scores.map((score, index) => ({
          rank: index + 1,
          id: score.id,
          value: score.value,
          playerName: score.playerName,
          country: score.country,
          createdAt: score.createdAt,
          game: score.game,
        })),
      };
    },
  );

  app.post(
    "/scores",
    {
      schema: {
        tags: ["Scores"],
        summary: "Skor gönder",
        body: scoreBody,
      },
      config: { rateLimit: { max: 30, timeWindow: "1 minute" } },
    },
    async (request, reply) => {
      const { gameSlug, value, playerName, sessionId, country, meta } = request.body;

      const game = await prisma.game.findFirst({
        where: { slug: gameSlug, published: true },
        select: { id: true, slug: true },
      });

      if (!game) {
        return reply.code(404).send({ error: "NotFound", message: "Oyun bulunamadı" });
      }

      const score = await prisma.score.create({
        data: {
          gameId: game.id,
          value,
          playerName: playerName ?? null,
          sessionId: sessionId ?? null,
          country: country?.toUpperCase() ?? null,
          meta: meta ? JSON.stringify(meta) : null,
        },
        select: { id: true, value: true, createdAt: true },
      });

      const betterCount = await prisma.score.count({
        where: { gameId: game.id, value: { gt: value } },
      });

      return reply.code(201).send({
        ok: true,
        id: score.id,
        gameSlug: game.slug,
        value: score.value,
        rank: betterCount + 1,
        createdAt: score.createdAt,
      });
    },
  );
};
