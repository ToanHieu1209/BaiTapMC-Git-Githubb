import { execFileSync } from "node:child_process";
import { Logger } from "@nestjs/common";

const logger = new Logger("DatabaseMigration");

export function runMigrations(): void {
  logger.log("Applying database migrations...");

  try {
    execFileSync(
      process.execPath,
      [require.resolve("prisma/build/index.js"), "migrate", "deploy"],
      {
        cwd: process.cwd(),
        env: process.env,
        stdio: "inherit",
      },
    );
    logger.log("Database migrations applied");
  } catch (error) {
    logger.error(
      "Database migration failed",
      error instanceof Error ? error.stack : error,
    );
    throw error;
  }
}
