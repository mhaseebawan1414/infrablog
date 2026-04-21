import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

export const searchRouter = Router();

// Accept any non-empty string; the handler short-circuits for < 2 chars (AC-4.6).
const searchQuerySchema = z.object({
  q: z.string().min(1).max(200),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

searchRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, limit } = searchQuerySchema.parse(req.query);

    // AC-4.6: fewer than 2 characters → empty result, no DB query.
    if (q.length < 2) {
      res.json({ data: [], query: q, meta: { total: 0 } });
      return;
    }
    const results = await prisma.post.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { excerpt: { contains: q, mode: "insensitive" } },
          { content: { contains: q, mode: "insensitive" } },
        ],
      },
      orderBy: { publishedAt: "desc" },
      take: limit,
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        publishedAt: true,
        readingMinutes: true,
        author: { select: { id: true, name: true } },
      },
    });
    res.json({ data: results, query: q });
  } catch (err) {
    next(err);
  }
});
