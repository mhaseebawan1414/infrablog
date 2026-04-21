import type { Author, Paginated, Post, PostSummary } from "./types.js";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.API_URL ??
  "http://localhost:4000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    // In Next.js server components, revalidate published lists every minute.
    next: { revalidate: 60, ...(init as { next?: { revalidate: number } })?.next },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`API ${res.status} ${path}: ${body}`);
  }

  return (await res.json()) as T;
}

export interface ListPostsParams {
  page?: number;
  limit?: number;
  status?: "DRAFT" | "PUBLISHED" | "SCHEDULED";
  tag?: string;
  authorId?: string;
}

export async function listPosts(
  params: ListPostsParams = {},
): Promise<Paginated<PostSummary>> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.status) query.set("status", params.status);
  if (params.tag) query.set("tag", params.tag);
  if (params.authorId) query.set("authorId", params.authorId);
  const qs = query.toString();
  return request<Paginated<PostSummary>>(`/api/v1/posts${qs ? `?${qs}` : ""}`);
}

export async function getPost(slug: string): Promise<Post | null> {
  try {
    const { data } = await request<{ data: Post }>(`/api/v1/posts/${slug}`);
    return data;
  } catch {
    return null;
  }
}

export async function getAuthor(id: string): Promise<Author | null> {
  try {
    const { data } = await request<{ data: Author }>(`/api/v1/authors/${id}`);
    return data;
  } catch {
    return null;
  }
}

export async function searchPosts(q: string): Promise<PostSummary[]> {
  const { data } = await request<{ data: PostSummary[] }>(
    `/api/v1/search?q=${encodeURIComponent(q)}`,
  );
  return data;
}
