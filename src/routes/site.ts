import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { prisma } from "../lib/prisma";

const publicSettingKeys = [
  "site_name",
  "site_url",
  "contact_email",
  "analytics_ga4_id",
  "adsense_client_id",
  "h5_enabled",
  "maintenance",
];

export const siteRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/seo",
    {
      schema: {
        tags: ["Site"],
        summary: "SEO kayıtları ve yönlendirmeler",
      },
    },
    async () => {
      const [pages, redirects] = await Promise.all([
        prisma.pageSeo.findMany({ orderBy: { path: "asc" } }),
        prisma.redirect.findMany({ orderBy: { createdAt: "desc" } }),
      ]);

      return {
        pages: pages.map((page) => ({
          path: page.path,
          title: page.title,
          description: page.description,
          ogImage: page.ogImage,
          noindex: page.noindex,
        })),
        redirects: redirects.map((redirect) => ({
          from: redirect.from,
          to: redirect.to,
          statusCode: redirect.statusCode,
        })),
      };
    },
  );

  app.get(
    "/settings",
    {
      schema: {
        tags: ["Site"],
        summary: "Herkese açık site ayarları",
      },
    },
    async () => {
      const items = await prisma.siteSetting.findMany({
        where: { key: { in: publicSettingKeys } },
        orderBy: { key: "asc" },
      });

      return {
        items: items.map((setting) => ({
          key: setting.key,
          value: setting.value,
        })),
      };
    },
  );
};
