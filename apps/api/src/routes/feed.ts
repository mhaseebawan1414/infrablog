import { Router, type Request, type Response, type NextFunction } from "express";
import { prisma } from "../lib/prisma.js";

export const feedRouter = Router();

const escape = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

feedRouter.get("/rss.xml", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const siteUrl = process.env.SITE_URL ?? "https://infrablog.local";
    const posts = await prisma.post.findMany({
      where: { status: "PUBLISHED", includeInRss: true },
      orderBy: { publishedAt: "desc" },
      take: 50,
      include: { author: { select: { name: true } } },
    });

    const items = posts
      .map((p) => {
        const link = `${siteUrl}/posts/${p.slug}`;
        const pubDate = (p.publishedAt ?? p.createdAt).toUTCString();
        return `    <item>
      <title>${escape(p.title)}</title>
      <link>${escape(link)}</link>
      <guid>${escape(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <author>${escape(p.author.name ?? "InfraBlog")}</author>
      <description>${escape(p.excerpt ?? "")}</description>
    </item>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>InfraBlog</title>
    <link>${escape(siteUrl)}</link>
    <description>Technical writing from the InfraBlog community.</description>
    <language>en-us</language>
${items}
  </channel>
</rss>`;

    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

feedRouter.get("/atom.xml", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const posts = await prisma.post.findMany({
      where: { status: "PUBLISHED", includeInRss: true },
      include: { author: { include: { profile: true } } },
      orderBy: { publishedAt: "desc" },
      take: 20,
    });
    const siteUrl = process.env.SITE_URL ?? "https://infrablog.dev";
    const entries = posts
      .map(
        (p) => `  <entry>
    <title>${escape(p.title)}</title>
    <link href="${siteUrl}/posts/${p.slug}"/>
    <id>${siteUrl}/posts/${p.slug}</id>
    <updated>${(p.publishedAt ?? p.createdAt).toISOString()}</updated>
    <summary>${escape(p.excerpt ?? "")}</summary>
  </entry>`
      )
      .join("\n");
    const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>InfraBlog</title>
  <link href="${siteUrl}"/>
  <link rel="self" href="${siteUrl}/atom.xml"/>
  <updated>${new Date().toISOString()}</updated>
  <id>${siteUrl}/</id>
${entries}
</feed>`;
    res.setHeader("Content-Type", "application/atom+xml");
    res.send(xml);
  } catch (err) {
    next(err);
  }
});
