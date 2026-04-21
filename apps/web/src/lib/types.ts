export type PostStatus = "DRAFT" | "PUBLISHED" | "SCHEDULED";

export interface AuthorSummary {
  id: string;
  name: string | null;
  image: string | null;
}

export interface TagRef {
  id: string;
  slug: string;
  name: string;
}

export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  status: PostStatus;
  publishedAt: string | null;
  scheduledAt: string | null;
  createdAt: string;
  updatedAt: string;
  readingMinutes: number | null;
  author: AuthorSummary;
  tags: TagRef[]; // TagRef has id, slug, name — PostCard reads .name directly
}

export interface Post extends PostSummary {
  content: string;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  includeInRss: boolean;
  categories: Array<{ id: string; slug: string; name: string }>;
  author: AuthorSummary & {
    profile?: {
      bio: string | null;
      website: string | null;
      twitter: string | null;
      github: string | null;
    } | null;
  };
}

export interface Paginated<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface Author {
  id: string;
  name: string | null;
  image: string | null;
  // email is not exposed by the public /authors/:id endpoint (PII).
  profile: {
    bio: string | null;
    website: string | null;
    twitter: string | null;
    github: string | null;
  } | null;
  posts: Array<{
    id: string;
    slug: string;
    title: string;
    excerpt: string | null;
    publishedAt: string | null;
    readingMinutes: number | null;
  }>;
}
