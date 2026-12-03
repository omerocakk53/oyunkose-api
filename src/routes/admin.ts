import { Prisma } from "@prisma/client";
import { z } from "zod";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { prisma } from "../lib/prisma";
import { audit } from "../lib/audit";
import { serializeGame } from "../lib/serialize";

const idParams = z.object({ id: z.string().min(1) });
const keyParams = z.object({ key: z.string().min(1).max(80) });

const gameCreateBody = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(1).max(120),
  tagline: z.string().trim().max(160).optional(),
  description: z.string().trim().min(1),
  howToPlay: z.string().trim().min(1),
  tips: z.string().trim().optional(),
  embedPath: z.string().trim().min(1),
  icon: z.string().trim().max(60).optional(),
  difficulty: z.enum(["kolay", "orta", "zor"]).default("kolay"),
  orientation: z.enum(["landscape", "portrait"]).default("landscape"),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  categoryIds: z.array(z.string()).default([]),
});

const gameUpdateBody = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().trim().min(1).max(120).optional(),
  tagline: z.string().trim().max(160).nullable().optional(),
  description: z.string().trim().min(1).optional(),
  howToPlay: z.string().trim().min(1).optional(),
  tips: z.string().trim().nullable().optional(),
  embedPath: z.string().trim().min(1).optional(),
  icon: z.string().trim().max(60).nullable().optional(),
  difficulty: z.enum(["kolay", "orta", "zor"]).optional(),
  orientation: z.enum(["landscape", "portrait"]).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  categoryIds: z.array(z.string()).optional(),
});

const categoryBody = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(240).optional(),
  icon: z.string().trim().max(60).optional(),
  order: z.number().int().min(0).default(0),
});

const categoryUpdateBody = categoryBody.partial();

const seoBody = z.object({
  path: z.string().trim().min(1).max(240),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(320),
  ogImage: z.string().trim().max(240).nullable().optional(),
  noindex: z.boolean().default(false),
});

const redirectBody = z.object({
  from: z.string().trim().min(1).max(240),
  to: z.string().trim().min(1).max(240),
  statusCode: z.union([z.literal(301), z.literal(302)]).default(301),
});

const adBody = z.object({
  key: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(120),
  provider: z.enum(["ADSENSE", "H5", "HOUSE"]).default("ADSENSE"),
  slotId: z.string().trim().max(120).nullable().optional(),
  format: z.string().trim().max(40).default("display"),
  enabled: z.boolean().default(false),
  notes: z.string().trim().max(240).nullable().optional(),
});

const adUpdateBody = adBody.partial().omit({ key: true });

const settingBody = z.object({
  key: z.string().trim().min(1).max(80),
  value: z.string().max(4000),
});

export const adminRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook("preHandler", app.authenticate);

  app.get(
    "/admin/overview",
    { schema: { tags: ["Admin"], summary: "Panel genel bakış" } },
    async () => {
      const [totalGames, publishedGames, totalCategories, totalScores, totalUsers, topGames, recentScores] =
        await Promise.all([
          prisma.game.count(),
          prisma.game.count({ where: { published: true } }),
          prisma.category.count(),
          prisma.score.count(),
          prisma.adminUser.count(),
          prisma.game.findMany({
            orderBy: { plays: "desc" },
            take: 5,
            select: { slug: true, title: true, plays: true },
          }),
          prisma.score.findMany({
            orderBy: { createdAt: "desc" },
            take: 8,
            include: { game: { select: { title: true, slug: true } } },
          }),
        ]);

      return {
        counts: {
          totalGames,
          publishedGames,
          totalCategories,
          totalScores,
          totalUsers,
        },
        topGames,
        recentScores: recentScores.map((score) => ({
          id: score.id,
          value: score.value,
          playerName: score.playerName,
          createdAt: score.createdAt,
          game: score.game,
        })),
        system: {
          uptimeSeconds: Math.round(process.uptime()),
          memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
          node: process.version,
        },
      };
    },
  );

  app.get(
    "/admin/games",
    {
      schema: {
        tags: ["Admin"],
        summary: "Tüm oyunlar (taslak dahil)",
        querystring: z.object({
          q: z.string().trim().max(80).optional(),
          status: z.enum(["all", "published", "draft"]).default("all"),
          limit: z.coerce.number().int().min(1).max(200).default(100),
        }),
      },
    },
    async (request) => {
      const { q, status, limit } = request.query;
      const where: Prisma.GameWhereInput = {};
      if (q) where.OR = [{ title: { contains: q } }, { slug: { contains: q } }];
      if (status === "published") where.published = true;
      if (status === "draft") where.published = false;

      const games = await prisma.game.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        take: limit,
        include: { categories: { include: { category: true } } },
      });

      return { items: games.map(serializeGame) };
    },
  );

  app.get(
    "/admin/games/:id",
    {
      schema: { tags: ["Admin"], summary: "Tek oyun", params: idParams },
    },
    async (request, reply) => {
      const game = await prisma.game.findUnique({
        where: { id: request.params.id },
        include: { categories: { include: { category: true } } },
      });
      if (!game) {
        return reply.code(404).send({ error: "NotFound", message: "Oyun bulunamadı" });
      }
      return { game: serializeGame(game) };
    },
  );

  app.post(
    "/admin/games",
    {
      schema: { tags: ["Admin"], summary: "Oyun oluştur", body: gameCreateBody },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request, reply) => {
      const { categoryIds, ...fields } = request.body;

      const exists = await prisma.game.findUnique({ where: { slug: fields.slug } });
      if (exists) {
        return reply.code(409).send({ error: "Conflict", message: "Bu slug zaten kullanılıyor" });
      }

      const game = await prisma.game.create({
        data: {
          ...fields,
          categories: {
            create: categoryIds.map((categoryId) => ({
              category: { connect: { id: categoryId } },
            })),
          },
        },
        include: { categories: { include: { category: true } } },
      });

      await audit(request.user.sub, "create", "Game", game.id, { slug: game.slug });
      return reply.code(201).send({ ok: true, game: serializeGame(game) });
    },
  );

  app.patch(
    "/admin/games/:id",
    {
      schema: { tags: ["Admin"], summary: "Oyun güncelle", params: idParams, body: gameUpdateBody },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request, reply) => {
      const { categoryIds, ...fields } = request.body;

      const existing = await prisma.game.findUnique({ where: { id: request.params.id } });
      if (!existing) {
        return reply.code(404).send({ error: "NotFound", message: "Oyun bulunamadı" });
      }

      if (fields.slug && fields.slug !== existing.slug) {
        const clash = await prisma.game.findUnique({ where: { slug: fields.slug } });
        if (clash) {
          return reply.code(409).send({ error: "Conflict", message: "Bu slug zaten kullanılıyor" });
        }
      }

      const data: Prisma.GameUpdateInput = { ...fields };
      if (categoryIds) {
        data.categories = {
          deleteMany: {},
          create: categoryIds.map((categoryId) => ({
            category: { connect: { id: categoryId } },
          })),
        };
      }

      const game = await prisma.game.update({
        where: { id: request.params.id },
        data,
        include: { categories: { include: { category: true } } },
      });

      await audit(request.user.sub, "update", "Game", game.id, { slug: game.slug });
      return { ok: true, game: serializeGame(game) };
    },
  );

  app.delete(
    "/admin/games/:id",
    {
      schema: { tags: ["Admin"], summary: "Oyun sil", params: idParams },
      preHandler: app.requireRole(["OWNER"]),
    },
    async (request, reply) => {
      const game = await prisma.game.findUnique({ where: { id: request.params.id } });
      if (!game) {
        return reply.code(404).send({ error: "NotFound", message: "Oyun bulunamadı" });
      }
      await prisma.game.delete({ where: { id: game.id } });
      await audit(request.user.sub, "delete", "Game", game.id, { slug: game.slug });
      return { ok: true };
    },
  );

  app.get(
    "/admin/categories",
    { schema: { tags: ["Admin"], summary: "Tüm kategoriler" } },
    async () => {
      const categories = await prisma.category.findMany({
        orderBy: { order: "asc" },
        include: { _count: { select: { games: true } } },
      });
      return {
        items: categories.map((category) => ({
          ...category,
          gameCount: category._count.games,
          _count: undefined,
        })),
      };
    },
  );

  app.post(
    "/admin/categories",
    {
      schema: { tags: ["Admin"], summary: "Kategori oluştur", body: categoryBody },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request, reply) => {
      const exists = await prisma.category.findUnique({ where: { slug: request.body.slug } });
      if (exists) {
        return reply.code(409).send({ error: "Conflict", message: "Bu slug zaten kullanılıyor" });
      }
      const category = await prisma.category.create({ data: request.body });
      await audit(request.user.sub, "create", "Category", category.id, { slug: category.slug });
      return reply.code(201).send({ ok: true, category });
    },
  );

  app.patch(
    "/admin/categories/:id",
    {
      schema: {
        tags: ["Admin"],
        summary: "Kategori güncelle",
        params: idParams,
        body: categoryUpdateBody,
      },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request, reply) => {
      const existing = await prisma.category.findUnique({ where: { id: request.params.id } });
      if (!existing) {
        return reply.code(404).send({ error: "NotFound", message: "Kategori bulunamadı" });
      }
      const category = await prisma.category.update({
        where: { id: existing.id },
        data: request.body,
      });
      await audit(request.user.sub, "update", "Category", category.id, { slug: category.slug });
      return { ok: true, category };
    },
  );

  app.delete(
    "/admin/categories/:id",
    {
      schema: { tags: ["Admin"], summary: "Kategori sil", params: idParams },
      preHandler: app.requireRole(["OWNER"]),
    },
    async (request, reply) => {
      const existing = await prisma.category.findUnique({ where: { id: request.params.id } });
      if (!existing) {
        return reply.code(404).send({ error: "NotFound", message: "Kategori bulunamadı" });
      }
      await prisma.category.delete({ where: { id: existing.id } });
      await audit(request.user.sub, "delete", "Category", existing.id, { slug: existing.slug });
      return { ok: true };
    },
  );

  app.get(
    "/admin/scores",
    {
      schema: {
        tags: ["Admin"],
        summary: "Skorları listele",
        querystring: z.object({
          game: z.string().trim().max(120).optional(),
          limit: z.coerce.number().int().min(1).max(200).default(50),
        }),
      },
    },
    async (request) => {
      const { game, limit } = request.query;
      const where: Prisma.ScoreWhereInput = game ? { game: { slug: game } } : {};
      const scores = await prisma.score.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: limit,
        include: { game: { select: { title: true, slug: true } } },
      });
      return { items: scores };
    },
  );

  app.delete(
    "/admin/scores/:id",
    {
      schema: { tags: ["Admin"], summary: "Skor sil", params: idParams },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request, reply) => {
      const score = await prisma.score.findUnique({ where: { id: request.params.id } });
      if (!score) {
        return reply.code(404).send({ error: "NotFound", message: "Skor bulunamadı" });
      }
      await prisma.score.delete({ where: { id: score.id } });
      await audit(request.user.sub, "delete", "Score", score.id, { value: score.value });
      return { ok: true };
    },
  );

  app.get(
    "/admin/seo",
    { schema: { tags: ["Admin"], summary: "SEO sayfaları" } },
    async () => {
      const [pages, redirects] = await Promise.all([
        prisma.pageSeo.findMany({ orderBy: { path: "asc" } }),
        prisma.redirect.findMany({ orderBy: { createdAt: "desc" } }),
      ]);
      return { pages, redirects };
    },
  );

  app.put(
    "/admin/seo",
    {
      schema: { tags: ["Admin"], summary: "SEO sayfası kaydet", body: seoBody },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request) => {
      const { path, ...data } = request.body;
      const page = await prisma.pageSeo.upsert({
        where: { path },
        create: { path, ...data },
        update: data,
      });
      await audit(request.user.sub, "upsert", "PageSeo", page.id, { path });
      return { ok: true, page };
    },
  );

  app.delete(
    "/admin/seo/:id",
    {
      schema: { tags: ["Admin"], summary: "SEO sayfası sil", params: idParams },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request) => {
      await prisma.pageSeo.delete({ where: { id: request.params.id } }).catch(() => null);
      return { ok: true };
    },
  );

  app.post(
    "/admin/redirects",
    {
      schema: { tags: ["Admin"], summary: "Redirect oluştur", body: redirectBody },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request, reply) => {
      const redirect = await prisma.redirect.upsert({
        where: { from: request.body.from },
        create: request.body,
        update: request.body,
      });
      return reply.code(201).send({ ok: true, redirect });
    },
  );

  app.delete(
    "/admin/redirects/:id",
    {
      schema: { tags: ["Admin"], summary: "Redirect sil", params: idParams },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request) => {
      await prisma.redirect.delete({ where: { id: request.params.id } }).catch(() => null);
      return { ok: true };
    },
  );

  app.get(
    "/admin/ads",
    { schema: { tags: ["Admin"], summary: "Reklam yerleşimleri" } },
    async () => {
      const items = await prisma.adPlacement.findMany({ orderBy: { key: "asc" } });
      return { items };
    },
  );

  app.put(
    "/admin/ads/:key",
    {
      schema: {
        tags: ["Admin"],
        summary: "Reklam yerleşimi kaydet",
        params: keyParams,
        body: adUpdateBody,
      },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request, reply) => {
      const { key } = request.params;
      const existing = await prisma.adPlacement.findUnique({ where: { key } });
      if (!existing) {
        return reply.code(404).send({
          error: "NotFound",
          message: "Yerleşim bulunamadı. Önce oluşturun.",
        });
      }
      const ad = await prisma.adPlacement.update({
        where: { key },
        data: request.body,
      });
      await audit(request.user.sub, "update", "AdPlacement", ad.id, { key });
      return { ok: true, ad };
    },
  );

  app.post(
    "/admin/ads",
    {
      schema: { tags: ["Admin"], summary: "Reklam yerleşimi oluştur", body: adBody },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request, reply) => {
      const ad = await prisma.adPlacement.upsert({
        where: { key: request.body.key },
        create: request.body,
        update: request.body,
      });
      await audit(request.user.sub, "upsert", "AdPlacement", ad.id, { key: ad.key });
      return reply.code(201).send({ ok: true, ad });
    },
  );

  app.get(
    "/admin/settings",
    { schema: { tags: ["Admin"], summary: "Site ayarları" } },
    async () => {
      const items = await prisma.siteSetting.findMany({ orderBy: { key: "asc" } });
      return { items };
    },
  );

  app.put(
    "/admin/settings",
    {
      schema: { tags: ["Admin"], summary: "Ayar kaydet", body: settingBody },
      preHandler: app.requireRole(["OWNER", "EDITOR"]),
    },
    async (request) => {
      const setting = await prisma.siteSetting.upsert({
        where: { key: request.body.key },
        create: request.body,
        update: { value: request.body.value },
      });
      return { ok: true, setting };
    },
  );

  app.get(
    "/admin/traffic",
    {
      schema: {
        tags: ["Admin"],
        summary: "Trafik ve oyun istatistikleri",
        querystring: z.object({
          days: z.coerce.number().int().min(7).max(90).default(30),
        }),
      },
    },
    async (request) => {
      const days = request.query.days;
      const since = new Date();
      since.setUTCHours(0, 0, 0, 0);
      since.setUTCDate(since.getUTCDate() - (days - 1));
      const sinceKey = since.toISOString().slice(0, 10);

      const [daily, gameStats] = await Promise.all([
        prisma.dailyStat.findMany({
          where: { date: { gte: sinceKey } },
          orderBy: { date: "asc" },
        }),
        prisma.gameDailyStat.findMany({
          where: { date: { gte: sinceKey } },
          include: { game: { select: { slug: true, title: true } } },
        }),
      ]);

      const aggregate = new Map<
        string,
        { slug: string; title: string; plays: number; durationSum: number; samples: number }
      >();

      for (const stat of gameStats) {
        const current = aggregate.get(stat.gameId) ?? {
          slug: stat.game.slug,
          title: stat.game.title,
          plays: 0,
          durationSum: 0,
          samples: 0,
        };
        current.plays += stat.plays;
        current.durationSum += stat.avgDuration * stat.plays;
        current.samples += stat.plays;
        aggregate.set(stat.gameId, current);
      }

      const topGames = Array.from(aggregate.values())
        .map((item) => ({
          slug: item.slug,
          title: item.title,
          plays: item.plays,
          avgDuration: item.samples > 0 ? Math.round(item.durationSum / item.samples) : 0,
        }))
        .sort((a, b) => b.plays - a.plays)
        .slice(0, 10);

      const totals = daily.reduce(
        (acc, item) => ({
          pageviews: acc.pageviews + item.pageviews,
          users: acc.users + item.users,
          sessions: acc.sessions + item.sessions,
          adImpressions: acc.adImpressions + item.adImpressions,
          adClicks: acc.adClicks + item.adClicks,
          revenue: acc.revenue + item.revenue,
        }),
        { pageviews: 0, users: 0, sessions: 0, adImpressions: 0, adClicks: 0, revenue: 0 },
      );

      return { days, daily, topGames, totals };
    },
  );

  app.get(
    "/admin/audit",
    {
      schema: {
        tags: ["Admin"],
        summary: "Denetim kaydı",
        querystring: z.object({
          limit: z.coerce.number().int().min(1).max(200).default(50),
        }),
      },
    },
    async (request) => {
      const items = await prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: request.query.limit,
        include: {
          actor: { select: { name: true, email: true } },
        },
      });
      return { items };
    },
  );
};
