/**
 * Shared UI primitives for InfraBlog.
 * Kept intentionally small in v1 — each app owns most of its components locally.
 */
import type { HTMLAttributes, ReactNode } from "react";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  width?: "article" | "shell";
}

/**
 * Utility class-name joiner. Trivial but widely useful; kept here to avoid a
 * clsx dependency for this small need.
 */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export const MAX_WIDTHS = {
  article: "680px",
  shell: "1200px",
} as const;

export type PostStatus = "DRAFT" | "PUBLISHED" | "SCHEDULED";

export interface SummaryPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  status: PostStatus;
  publishedAt: string | null;
  readingMinutes: number | null;
  author: {
    id: string;
    name: string | null;
    image: string | null;
  };
  tags: Array<{ id: string; slug: string; name: string }>;
}
