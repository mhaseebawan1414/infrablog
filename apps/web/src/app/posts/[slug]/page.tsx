import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import Link from "next/link";
import { getPost } from "@/lib/api";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return { title: "Post not found" };

  return {
    title: post.ogTitle ?? post.title,
    description: post.ogDescription ?? post.excerpt ?? undefined,
    openGraph: {
      title: post.ogTitle ?? post.title,
      description: post.ogDescription ?? post.excerpt ?? undefined,
      type: "article",
      publishedTime: post.publishedAt ?? undefined,
      authors: post.author.name ? [post.author.name] : undefined,
      images: post.ogImage ? [post.ogImage] : post.coverImage ? [post.coverImage] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.ogTitle ?? post.title,
      description: post.ogDescription ?? post.excerpt ?? undefined,
      images: post.ogImage ? [post.ogImage] : undefined,
    },
  };
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
});

export default async function PostPage({ params }: PageProps): Promise<JSX.Element> {
  const post = await getPost(params.slug);
  if (!post || post.status !== "PUBLISHED") notFound();

  const published = post.publishedAt ? new Date(post.publishedAt) : null;

  return (
    <article className="mx-auto max-w-article py-8">
      <header className="mb-10">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          {published && (
            <time dateTime={published.toISOString()}>
              {dateFormatter.format(published)}
            </time>
          )}
          {post.readingMinutes ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{post.readingMinutes} min read</span>
            </>
          ) : null}
        </div>

        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          {post.title}
        </h1>

        {post.excerpt ? (
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
        ) : null}

        {post.author ? (
          <div className="mt-6 flex items-center gap-3">
            {post.author.image ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={post.author.image}
                alt={post.author.name ?? "Author"}
                className="h-8 w-8 rounded-full border border-border"
              />
            ) : null}
            <Link
              href={`/authors/${post.author.id}`}
              className="text-sm font-medium transition-opacity duration-150 ease-out-smooth hover:opacity-70"
            >
              {post.author.name ?? "Anonymous"}
            </Link>
          </div>
        ) : null}
      </header>

      <MDXRemote source={post.content} />

      {post.tags.length > 0 ? (
        <div className="mt-12 flex flex-wrap gap-2 border-t border-border pt-6">
          {post.tags.map((tag) => (
            <span
              key={tag.id}
              className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted-foreground"
            >
              {tag.name}
            </span>
          ))}
        </div>
      ) : null}
    </article>
  );
}
