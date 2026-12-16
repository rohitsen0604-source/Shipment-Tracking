import { createApp } from "./app";
import { env, validateRuntimeEnv } from "./config/env";
import { disconnectPrisma } from "./config/prisma";

validateRuntimeEnv();
const app = createApp();

const server = app.listen(env.port, () => {
  console.log(
    `[Server] Courier Tracking API listening on http://localhost:${env.port} (${env.nodeEnv})`
  );
});

const shutdown = async (signal: string): Promise<void> => {
  console.log(`[Server] Received ${signal}. Shutting down gracefully...`);

  server.close(async () => {
    try {
      await disconnectPrisma();
      console.log("[Server] Closed HTTP server and Prisma connections.");
      process.exit(0);
    } catch (error) {
      console.error("[Server] Error during shutdown:", error);
      process.exit(1);
    }
  });
};

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
