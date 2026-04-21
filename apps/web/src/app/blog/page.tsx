import Link from 'next/link'

interface Post {
  id: string; slug: string; title: string; excerpt: string
  coverImage: string; blogType: string; tags: string[]
  author: string; createdAt: string; views: number
}

async function getPosts(): Promise<Post[]> {
  try {
    const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
    const res = await fetch(`${base}/api/posts?status=PUBLISHED`, { cache: 'no-store' })
    if (res.ok) return res.json()
  } catch { /* fallthrough to empty */ }
  return []
}

export default async function BlogPage() {
  const posts = await getPosts()
  const [featured, ...rest] = posts

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1200px] px-6 py-16">
        <div className="mb-12">
          <h1 className="font-serif text-4xl font-normal">Blog</h1>
          <p className="mt-2 text-muted-foreground">Thoughts, tutorials, and case studies from the community.</p>
        </div>

        {posts.length === 0 && (
          <div className="text-center py-24 text-muted-foreground">
            <p className="text-lg">No published posts yet.</p>
            <p className="mt-2 text-sm">Be the first — <Link href="/write" className="underline hover:text-foreground">write something</Link>.</p>
          </div>
        )}

        {featured && (
          <Link href={`/blog/${featured.slug}`} className="group block mb-12 rounded-2xl border border-border bg-card overflow-hidden hover:shadow-md transition-shadow">
            {featured.coverImage && (
              <div className="w-full h-64 bg-muted overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={featured.coverImage} alt={featured.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
            )}
            <div className="p-8">
              {featured.blogType && <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{featured.blogType}</span>}
              <h2 className="font-serif text-3xl font-normal mt-2 group-hover:opacity-80 transition-opacity">{featured.title}</h2>
              {featured.excerpt && <p className="mt-3 text-muted-foreground leading-relaxed line-clamp-2">{featured.excerpt}</p>}
              <p className="mt-4 text-xs text-muted-foreground">{featured.author} · {new Date(featured.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
            </div>
          </Link>
        )}

        {rest.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rest.map(post => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="group block rounded-xl border border-border bg-card overflow-hidden hover:shadow-md transition-shadow">
                {post.coverImage ? (
                  <div className="w-full h-44 bg-muted overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                ) : (
                  <div className="w-full h-44 bg-muted flex items-center justify-center text-muted-foreground text-xs">No cover</div>
                )}
                <div className="p-5">
                  {post.blogType && <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{post.blogType}</span>}
                  <h3 className="font-serif text-xl font-normal mt-1 group-hover:opacity-80 transition-opacity line-clamp-2">{post.title}</h3>
                  {post.excerpt && <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>}
                  <p className="mt-3 text-xs text-muted-foreground">{post.author} · {new Date(post.createdAt).toLocaleDateString()}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
