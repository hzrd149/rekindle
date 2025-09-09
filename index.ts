import { serve } from "bun";
import path from "path";

import homeRoutes from "./pages/index";
import signinRoutes from "./pages/signin";
import settingsRoutes from "./pages/settings";
import articlesRoutes from "./pages/articles";

const server = serve({
  hostname: process.env.HOST || process.env.HOSTNAME || "127.0.0.1",
  port: process.env.PORT ? parseInt(process.env.PORT) : 8080,
  routes: {
    ...homeRoutes,
    ...signinRoutes,
    ...settingsRoutes,
    ...articlesRoutes,

    "/errors.js": Bun.file("public/errors.js"),
    "/polyfill.js": Bun.file("public/polyfill.js"),
    "/datastar.js": Bun.file("public/datastar.js"),

    "/error": {
      POST: async (req) => {
        try {
          const errorData = (await req.json()) as {
            timestamp: string;
            type: string;
            message: string;
            errorName: string;
            source: string;
            line: number;
            column: number;
            url: string;
            userAgent: string;
            stack: string;
          };

          // Format and log the error in a readable way
          console.error("\n" + "=".repeat(80));
          console.error("CLIENT ERROR REPORT");
          console.error("=".repeat(80));
          console.error(
            `Time: ${errorData.timestamp || new Date().toISOString()}`,
          );
          console.error(`Type: ${errorData.type || "unknown"}`);
          console.error(`Message: ${errorData.message || "No message"}`);

          if (errorData.errorName) {
            console.error(`Error Name: ${errorData.errorName}`);
          }

          if (errorData.source) {
            console.error(`Source: ${errorData.source}`);
          }

          if (errorData.line && errorData.column) {
            console.error(
              `Location: Line ${errorData.line}, Column ${errorData.column}`,
            );
          }

          if (errorData.url) {
            console.error(`Page URL: ${errorData.url}`);
          }

          if (errorData.userAgent) {
            console.error(`User Agent: ${errorData.userAgent}`);
          }

          if (errorData.stack) {
            console.error(`Stack Trace:`);
            console.error(errorData.stack);
          }

          console.error("=".repeat(80) + "\n");

          // You can add additional processing here:
          // - Save to database
          // - Send to error tracking service
          // - Send notifications for critical errors
          // - Filter out known issues

          return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        } catch (error) {
          console.error("Error processing client error report:", error);
          return new Response(
            JSON.stringify({
              success: false,
              error: "Failed to process error report",
            }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            },
          );
        }
      },
    },
  },
});

console.log(`Server is running on port ${server.hostname}:${server.port}`);

// Graceful shutdown handling
let isShuttingDown = false;
async function gracefulShutdown(signal: string) {
  if (isShuttingDown) {
    console.log("Force shutdown...");
    process.exit(1);
  }

  isShuttingDown = true;
  console.log(`\nReceived ${signal}, shutting down gracefully...`);

  try {
    console.log("Closing HTTP server...");
    await server.stop();
    process.exit(0);
  } catch (error) {
    console.error("Error during graceful shutdown:", error);
    process.exit(1);
  }
}

// Handle process signals
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error);
});
process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
});
