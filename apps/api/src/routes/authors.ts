import { Router, type Request, type Response, type NextFunction } from "express";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middleware/errorHandler.js";

export const authorsRouter = Router();

authorsRouter.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const authors = await prisma.user.findMany({
      where: { role: { in: ["AUTHOR", "ADMIN"] } },
      select: {
        id: true,
        name: true,
        image: true,
        profile: true,
        _count: { select: { posts: { where: { status: "PUBLISHED" } } } },
      },
      orderBy: { createdAt: "asc" },
    });
    res.json({ data: authors });
  } catch (err) {
    next(err);
  }
});

authorsRouter.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const author = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        image: true,
        // email is omitted from the public response — it is PII (security fix).
        profile: true,
        posts: {
          where: { status: "PUBLISHED" },
          orderBy: { publishedAt: "desc" },
          select: {
            id: true,
            slug: true,
            title: true,
            excerpt: true,
            publishedAt: true,
            readingMinutes: true,
          },
        },
      },
    });
    if (!author) throw new HttpError(404, "Author not found");
    res.json({ data: author });
  } catch (err) {
    next(err);
  }
});
