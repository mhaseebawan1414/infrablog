import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getAuthor } from "@/lib/api";

interface PageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const author = await getAuthor(params.id);
  if (!author) return { title: "Author not found" };
  return {
    title: author.name ?? "Author",
    description: author.profile?.bio ?? undefined,
  };
}

const formatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export default async function AuthorPage({ params }: PageProps): Promise<JSX.Element> {
  const author = await getAuthor(params.id);
  if (!author) notFound();

  return (
    <div className="mx-auto max-w-article py-8">
      <header className="mb-12 flex flex-col items-start gap-4">
        {author.image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={author.image}
            alt={author.name ?? "Author"}
            className="h-16 w-16 rounded-full border border-border"
          />
        ) : null}
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            {author.name ?? "Anonymous"}
          </h1>
          {author.profile?.bio ? (
            <p className="mt-2 max-w-lg text-muted-foreground">
              {author.profile.bio}
            </p>
          ) : null}
          <div className="mt-3 flex gap-4 text-sm text-muted-foreground">
            {author.profile?.website ? (
              <a
                href={author.profile.website}
                target="_blank"
                rel="noreferrer"
                className="transition-colors duration-150 ease-out-smooth hover:text-foreground"
              >
                Website
              </a>
            ) : null}
            {author.profile?.twitter ? (
              <a
                href={`https://twitter.com/${author.profile.twitter}`}
                target="_blank"
                rel="noreferrer"
                className="transition-colors duration-150 ease-out-smooth hover:text-foreground"
              >
                Twitter
              </a>
            ) : null}
            {author.profile?.github ? (
              <a
                href={`https://github.com/${author.profile.github}`}
                target="_blank"
                rel="noreferrer"
                className="transition-colors duration-150 ease-out-smooth hover:text-foreground"
              >
                GitHub
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <section className="border-t border-border pt-6">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Posts
        </h2>
        {author.posts.length === 0 ? (
          <p className="text-muted-foreground">No posts yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {author.posts.map((p) => (
              <li key={p.id} className="py-5">
                <Link
                  href={`/posts/${p.slug}`}
                  className="group block transition-opacity duration-150 ease-out-smooth"
                >
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {p.publishedAt ? (
                      <time dateTime={p.publishedAt}>
                        {formatter.format(new Date(p.publishedAt))}
                      </time>
                    ) : null}
                    {p.readingMinutes ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{p.readingMinutes} min read</span>
                      </>
                    ) : null}
                  </div>
                  <h3 className="mt-1 text-xl font-medium tracking-tight group-hover:opacity-70">
                    {p.title}
                  </h3>
                  {p.excerpt ? (
                    <p className="mt-1 text-sm text-muted-foreground">{p.excerpt}</p>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
