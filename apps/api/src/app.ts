import express, { type Express, type Request, type Response } from "express";
import cors from "cors";
import morgan from "morgan";

import { postsRouter } from "./routes/posts.js";
import { authorsRouter } from "./routes/authors.js";
import { tagsRouter } from "./routes/tags.js";
import { categoriesRouter } from "./routes/categories.js";
import { searchRouter } from "./routes/search.js";
import { feedRouter } from "./routes/feed.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp(): Express {
  const app = express();

  app.use(cors({ origin: process.env.WEB_ORIGIN ?? true, credentials: true }));
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

  app.get("/health", (_req: Request, res: Response) => {
    res.json({ ok: true, service: "infrablog-api", version: "1.0.0" });
  });

  // Versioned API surface per CLAUDE.md convention.
  app.use("/api/v1/posts", postsRouter);
  app.use("/api/v1/authors", authorsRouter);
  app.use("/api/v1/tags", tagsRouter);
  app.use("/api/v1/categories", categoriesRouter);
  app.use("/api/v1/search", searchRouter);
  // Feeds are served at root-level paths as required by the architecture spec.
  app.use("/", feedRouter);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: "Not Found" });
  });

  app.use(errorHandler);

  return app;
}
