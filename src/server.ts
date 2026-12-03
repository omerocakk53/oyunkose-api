import { buildApp } from "./app";
import { config } from "./config";
import { prisma } from "./lib/prisma";

async function main() {
  const app = await buildApp();

  const shutdown = async (signal: string) => {
    app.log.info(`${signal} alındı, sunucu kapatılıyor`);
    await app.close();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));

  try {
    await app.listen({ port: config.port, host: config.host });
    app.log.info(`OyunKöşe API hazır — http://localhost:${config.port}`);
    app.log.info(`Dokümantasyon — http://localhost:${config.port}/docs`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

void main();
