import bcrypt from "bcryptjs";
import { z } from "zod";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { prisma } from "../lib/prisma";
import { audit } from "../lib/audit";

const loginBody = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(200),
});

const refreshBody = z.object({
  refreshToken: z.string().min(10),
});

const publicUser = (user: {
  id: string;
  email: string;
  name: string;
  role: string;
  lastLoginAt: Date | null;
}) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  lastLoginAt: user.lastLoginAt,
});

export const authRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/auth/login",
    {
      schema: {
        tags: ["Auth"],
        summary: "Admin girişi",
        body: loginBody,
      },
      config: { rateLimit: { max: 5, timeWindow: "1 minute" } },
    },
    async (request, reply) => {
      const { email, password } = request.body;
      const user = await prisma.adminUser.findUnique({
        where: { email: email.toLowerCase() },
      });

      if (!user) {
        return reply.code(401).send({
          error: "Unauthorized",
          message: "E-posta veya şifre hatalı",
        });
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return reply.code(401).send({
          error: "Unauthorized",
          message: "E-posta veya şifre hatalı",
        });
      }

      await prisma.adminUser.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      const payload = { sub: user.id, email: user.email, role: user.role };
      const accessToken = app.jwt.sign(
        { ...payload, type: "access" },
        { expiresIn: "15m" },
      );
      const refreshToken = app.jwt.sign(
        { ...payload, type: "refresh" },
        { expiresIn: "30d" },
      );

      await audit(user.id, "login", "AdminUser", user.id, { email: user.email });

      return {
        accessToken,
        refreshToken,
        user: publicUser({ ...user, lastLoginAt: new Date() }),
      };
    },
  );

  app.post(
    "/auth/refresh",
    {
      schema: {
        tags: ["Auth"],
        summary: "Access token yenile",
        body: refreshBody,
      },
    },
    async (request, reply) => {
      try {
        const decoded = app.jwt.verify<{
          sub: string;
          email: string;
          role: string;
          type: string;
        }>(request.body.refreshToken);

        if (decoded.type !== "refresh") {
          return reply.code(401).send({
            error: "Unauthorized",
            message: "Geçersiz token türü",
          });
        }

        const user = await prisma.adminUser.findUnique({ where: { id: decoded.sub } });
        if (!user) {
          return reply.code(401).send({
            error: "Unauthorized",
            message: "Kullanıcı bulunamadı",
          });
        }

        const accessToken = app.jwt.sign(
          { sub: user.id, email: user.email, role: user.role, type: "access" },
          { expiresIn: "15m" },
        );

        return { accessToken };
      } catch {
        return reply.code(401).send({
          error: "Unauthorized",
          message: "Refresh token geçersiz veya süresi dolmuş",
        });
      }
    },
  );

  app.get(
    "/auth/me",
    {
      schema: { tags: ["Auth"], summary: "Oturum bilgisi" },
      preHandler: app.authenticate,
    },
    async (request, reply) => {
      const user = await prisma.adminUser.findUnique({
        where: { id: request.user.sub },
      });
      if (!user) {
        return reply.code(401).send({ error: "Unauthorized", message: "Kullanıcı bulunamadı" });
      }
      return { user: publicUser(user) };
    },
  );
};
