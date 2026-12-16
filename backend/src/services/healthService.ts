import { env } from "../config/env";
import { prisma } from "../config/prisma";

export type DatabaseHealthStatus = "connected" | "disconnected" | "not_configured";

export interface HealthCheckResponse {
  status: "ok";
  service: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
  database: DatabaseHealthStatus;
}

export const getHealthStatus = async (): Promise<HealthCheckResponse> => {
  let database: DatabaseHealthStatus = "not_configured";

  if (env.databaseUrl) {
    try {
      await prisma.$queryRawUnsafe("SELECT 1");
      database = "connected";
    } catch {
      database = "disconnected";
    }
  }

  return {
    status: "ok",
    service: "courier-tracking-api",
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database,
  };
};
