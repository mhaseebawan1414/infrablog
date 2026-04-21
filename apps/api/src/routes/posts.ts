import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middleware/errorHandler.js";
import { requireAuth } from "../middleware/auth.js";

export const postsRouter = Router();

const slugify = (input: string): string =>
  input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const estimateReadingMinutes = (markdown: string): number => {
  const words = markdown.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 225));
};

const createPostSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).optional(),
  content: z.string().min(1),
  excerpt: z.string().max(500).optional(),
  coverImage: z.string().url().optional(),
  authorId: z.string().min(1),
  tagIds: z.array(z.string()).optional(),
  categoryIds: z.array(z.string()).optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().url().optional(),
  includeInRss: z.boolean().optional(),
});

const updatePostSchema = createPostSchema.partial().extend({
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED"]).optional(),
});

const scheduleSchema = z.object({
  scheduledAt: z.string().datetime(),
});

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED"]).optional(),
  tag: z.string().optional(),
  authorId: z.string().optional(),
});

// GET /api/v1/posts
postsRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = listQuerySchema.parse(req.query);
    // Only authenticated callers may filter by non-published statuses.
    const authHeader = req.header("authorization");
    const isAuthenticated =
      authHeader?.startsWith("Bearer ") &&
      authHeader.slice(7) === process.env.ADMIN_API_KEY;
    const statusFilter =
      q.status && isAuthenticated ? q.status : ("PUBLISHED" as const);
    const where = {
      status: statusFilter,
      ...(q.authorId ? { authorId: q.authorId } : {}),
      ...(q.tag
        ? { tags: { some: { tag: { slug: q.tag } } } }
        : {}),
    };

    const [total, posts] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        skip: (q.page - 1) * q.limit,
        take: q.limit,
        include: {
          author: { select: { id: true, name: true, image: true } },
          tags: { include: { tag: true } },
        },
      }),
    ]);

    res.json({
      data: posts.map((p) => ({
        ...p,
        tags: p.tags.map((t) => t.tag),
      })),
      pagination: {
        page: q.page,
        limit: q.limit,
        total,
        totalPages: Math.ceil(total / q.limit),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/posts/:slug
// Returns 404 for drafts/scheduled posts when the caller is unauthenticated (AC-6.2).
postsRouter.get("/:slug", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;
    const post = await prisma.post.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            profile: { select: { bio: true, website: true, twitter: true, github: true } },
          },
        },
        tags: { include: { tag: true } },
        categories: { include: { category: true } },
      },
    });
    // Never reveal that a non-published slug exists to unauthenticated callers.
    const authHeader = req.header("authorization");
    const isAuthenticated =
      authHeader?.startsWith("Bearer ") &&
      authHeader.slice(7) === process.env.ADMIN_API_KEY;
    if (!post || (post.status !== "PUBLISHED" && !isAuthenticated)) {
      throw new HttpError(404, "Post not found");
    }
    res.json({
      data: {
        ...post,
        tags: post.tags.map((t) => t.tag),
        categories: post.categories.map((c) => c.category),
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/posts
postsRouter.post("/", requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = createPostSchema.parse(req.body);
    const slug = body.slug ? slugify(body.slug) : slugify(body.title);
    const readingMinutes = estimateReadingMinutes(body.content);

    const created = await prisma.post.create({
      data: {
        title: body.title,
        slug,
        content: body.content,
        excerpt: body.excerpt,
        coverImage: body.coverImage,
        authorId: body.authorId,
        ogTitle: body.ogTitle,
        ogDescription: body.ogDescription,
        ogImage: body.ogImage,
        includeInRss: body.includeInRss ?? true,
        readingMinutes,
        tags: body.tagIds
          ? { create: body.tagIds.map((tagId) => ({ tagId })) }
          : undefined,
        categories: body.categoryIds
          ? { create: body.categoryIds.map((categoryId) => ({ categoryId })) }
          : undefined,
      },
    });
    res.status(201).json({ data: created });
  } catch (err) {
    if ((err as { code?: string }).code === 'P2002') {
      res.status(409).json({ error: 'Slug already exists' }); return;
    }
    next(err);
  }
});

// PATCH /api/v1/posts/:id
postsRouter.patch(
  "/:id",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const body = updatePostSchema.parse(req.body);
      const updated = await prisma.post.update({
        where: { id },
        data: {
          title: body.title,
          slug: body.slug ? slugify(body.slug) : undefined,
          content: body.content,
          excerpt: body.excerpt,
          coverImage: body.coverImage,
          status: body.status,
          ogTitle: body.ogTitle,
          ogDescription: body.ogDescription,
          ogImage: body.ogImage,
          includeInRss: body.includeInRss,
          readingMinutes: body.content ? estimateReadingMinutes(body.content) : undefined,
        },
      });
      res.json({ data: updated });
    } catch (err) {
      if ((err as { code?: string }).code === 'P2002') {
        res.status(409).json({ error: 'Slug already exists' }); return;
      }
      next(err);
    }
  },
);

// DELETE /api/v1/posts/:id
postsRouter.delete(
  "/:id",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      await prisma.post.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/v1/posts/:id/publish
postsRouter.post(
  "/:id/publish",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const updated = await prisma.post.update({
        where: { id },
        data: {
          status: "PUBLISHED",
          publishedAt: new Date(),
          scheduledAt: null,
        },
      });
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/v1/posts/:id/schedule
postsRouter.post(
  "/:id/schedule",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { scheduledAt } = scheduleSchema.parse(req.body);
      const when = new Date(scheduledAt);
      if (when.getTime() <= Date.now()) {
        // AC-6.4: past scheduledAt must return 422 Unprocessable Entity.
        throw new HttpError(422, "scheduledAt must be in the future");
      }
      const oneYearFromNow = Date.now() + 365 * 24 * 60 * 60 * 1000;
      if (when.getTime() > oneYearFromNow) {
        // EC-7: reject scheduling more than 1 year in the future.
        throw new HttpError(422, "scheduledAt cannot be more than 1 year in the future");
      }
      const updated = await prisma.post.update({
        where: { id },
        data: {
          status: "SCHEDULED",
          scheduledAt: when,
          schedule: {
            upsert: {
              create: { scheduledAt: when, processed: false },
              update: { scheduledAt: when, processed: false },
            },
          },
        },
      });
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  },
);
