import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { prisma } from "../lib/prisma";

export const adRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/ads",
    {
      schema: {
        tags: ["Ads"],
        summary: "Aktif reklam yerleşimleri",
      },
    },
    async () => {
      const items = await prisma.adPlacement.findMany({
        where: { enabled: true },
        orderBy: { key: "asc" },
        select: {
          key: true,
          label: true,
          provider: true,
          slotId: true,
          format: true,
        },
      });

      return { items };
    },
  );
};
