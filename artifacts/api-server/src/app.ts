import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { fileURLToPath } from "node:url";
import path from "node:path";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Production: serve the built Vite frontend ─────────────────────────────
// In production, the Vite build output is copied to public/ (sibling to dist/).
// Express serves static assets first, then API routes, then SPA fallback.
if (process.env.NODE_ENV === "production") {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const publicDir = path.resolve(__dirname, "..", "public");

  // Static assets (JS bundles, CSS, images)
  app.use(express.static(publicDir));

  // API routes (must come before SPA fallback)
  app.use("/api", router);

  // SPA fallback: any unmatched route serves index.html so React Router works
  app.get("*", (_req, res) => {
    res.sendFile(path.join(publicDir, "index.html"));
  });
} else {
  // Development: only API routes; Vite dev server handles the frontend
  app.use("/api", router);
}

export default app;
