import Fastify, { type FastifyError } from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import jwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { config } from "./config";
import { registerRoutes } from "./routes";

export async function buildApp() {
  const app = Fastify({
    trustProxy: true,
    logger: config.isDev
      ? {
          transport: {
            target: "pino-pretty",
            options: { colorize: true, translateTime: "HH:MM:ss", ignore: "pid,hostname" },
          },
        }
      : true,
  }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  await app.register(cors, {
    origin: config.corsOrigin,
    credentials: true,
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  });

  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(rateLimit, { max: 120, timeWindow: "1 minute" });
  await app.register(jwt, { secret: config.jwtSecret });

  await app.register(swagger, {
    openapi: {
      info: {
        title: "OyunKöşe API",
        version: "0.1.0",
        description:
          "OyunKöşe oyun portalının REST API'si. Oyun kataloğu, skorlar, SEO, reklam yerleşimleri ve analitik uçları.",
      },
      servers: [{ url: `http://localhost:${config.port}`, description: "Yerel geliştirme" }],
      tags: [
        { name: "Games", description: "Oyun kataloğu" },
        { name: "Categories", description: "Kategoriler" },
        { name: "Scores", description: "Skorlar ve liderlik" },
        { name: "Ads", description: "Herkese açık reklam yerleşimleri" },
        { name: "Site", description: "SEO kayıtları ve site ayarları" },
        { name: "Auth", description: "Admin oturumu" },
        { name: "Admin", description: "Yönetim uçları" },
      ],
    },
    transform: jsonSchemaTransform,
  });

  await app.register(swaggerUi, {
    routePrefix: "/docs",
    uiConfig: { docExpansion: "list", deepLinking: true },
  });

  app.decorate("authenticate", async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch {
      await reply.code(401).send({
        error: "Unauthorized",
        message: "Geçerli bir oturum gerekli",
      });
    }
  });

  app.decorate("requireRole", (roles: string[]) => {
    return async (request, reply) => {
      try {
        await request.jwtVerify();
      } catch {
        await reply.code(401).send({
          error: "Unauthorized",
          message: "Geçerli bir oturum gerekli",
        });
        return;
      }
      if (!roles.includes(request.user.role)) {
        await reply.code(403).send({
          error: "Forbidden",
          message: "Bu işlem için yetkiniz yok",
        });
      }
    };
  });

  app.get("/health", async () => ({
    status: "ok",
    service: "oyunkose-api",
    version: "0.1.0",
    time: new Date().toISOString(),
  }));

  await app.register(registerRoutes, { prefix: "/api/v1" });

  app.setErrorHandler((error: FastifyError, request, reply) => {
    request.log.error(error);
    const status = error.statusCode ?? 500;
    if (error.validation) {
      return reply.code(400).send({
        error: "ValidationError",
        message: "Gönderilen veri geçersiz",
        details: error.validation,
      });
    }
    return reply.code(status).send({
      error: status >= 500 ? "InternalServerError" : error.name,
      message: status >= 500 ? "Beklenmeyen bir hata oluştu" : error.message,
    });
  });

  app.setNotFoundHandler((request, reply) =>
    reply.code(404).send({
      error: "NotFound",
      message: `${request.method} ${request.url} bulunamadı`,
    }),
  );

  return app;
}
