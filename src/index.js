import express from "express";
import cors from "cors";

import databaseManager from "./database/database.manager.js";
import healthRoutes from "./health/health.routes.js";
import authRoutes from "./auth/auth.routes.js";
import userRoutes from "./user/user.routes.js";


try {
  const app = express();
  await databaseManager.connect();

  app.use(express.json());
  app.use(cors());
  app.use("/health", healthRoutes);
  app.use("/auth", authRoutes);
  app.use("/users", userRoutes);


  const server = app.listen(process.env.HTTP_PORT, () => {
    console.log(`Server is running on http://localhost:${process.env.HTTP_PORT}`);
  });


  let isShuttingDown = false;
  const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    try {
      console.log(`[Server] ${signal} recibido, iniciando cierre limpio...`);
      server.close();
      await databaseManager.disconnect();
      console.log("[Server] Cierre completado");
      process.exit(0);
    } catch (error) {
      console.error("[Server] Error durante el cierre:", error.message);
      process.exit(1);
    }
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

} catch (error) {
  console.error('[Server] No se pudo iniciar la aplicación:', error.message)
  process.exit(1)
}
