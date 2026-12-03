import "dotenv/config";

export const config = {
  env: process.env.NODE_ENV ?? "development",
  host: process.env.HOST ?? "0.0.0.0",
  port: Number(process.env.PORT ?? 4000),
  corsOrigin: (process.env.CORS_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
  jwtSecret: process.env.JWT_SECRET ?? "dev-secret-change-me",
  adminEmail: process.env.ADMIN_EMAIL ?? "admin@oyunkose.local",
  adminPassword: process.env.ADMIN_PASSWORD ?? "oyunkose-dev",
  adminName: process.env.ADMIN_NAME ?? "OyunKöşe Admin",
  isDev: (process.env.NODE_ENV ?? "development") !== "production",
};
