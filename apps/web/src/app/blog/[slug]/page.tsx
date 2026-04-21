import Link from 'next/link'
import { notFound } from 'next/navigation'

interface Post {
  id: string; slug: string; title: string; content: string; excerpt: string
  coverImage: string; videoUrl: string; photos: string[]; blogType: string
  tags: string[]; author: string; createdAt: string; views: number
  headingColor: string; bodyColor: string
}

async function getAll(): Promise<Post[]> {
  try {
    const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
    const res = await fetch(`${base}/api/posts?status=PUBLISHED`, { cache: 'no-store' })
    if (res.ok) return res.json()
  } catch { /* fallthrough */ }
  return []
}

function getYouTubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|v=|\/embed\/)([A-Za-z0-9_-]{11})/)
  return m?.[1] ?? null
}

function renderContent(content: string) {
  return content
    .replace(/^### (.+)$/gm, '<h3 class="font-serif text-2xl mt-8 mb-3">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="font-serif text-3xl mt-10 mb-4">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="font-serif text-4xl mt-12 mb-5">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-border pl-4 italic text-muted-foreground my-4">$1</blockquote>')
    .replace(/^- (.+)$/gm, '<li class="ml-5 list-disc">$1</li>')
    .replace(/^---$/gm, '<hr class="border-border my-8" />')
    .replace(/\n\n/g, '</p><p class="mt-4">')
}

export default async function PostPage({ params }: { params: { slug: string } }) {
  const all = await getAll()
  const post = all.find(p => p.slug === params.slug)
  if (!post) notFound()

  const others = all.filter(p => p.slug !== params.slug)
  const recommendations = others.sort(() => Math.random() - 0.5).slice(0, 3)
  const ytId = post.videoUrl ? getYouTubeId(post.videoUrl) : null

  return (
    <div className="min-h-screen bg-background">
      {post.coverImage && (
        <div className="w-full h-72 md:h-96 bg-muted overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="mx-auto max-w-[680px] px-6 py-12">
        <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground transition-colors">← Back to blog</Link>

        <div className="mt-6">
          {post.blogType && <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{post.blogType}</span>}
          <h1 className="font-serif text-4xl font-normal mt-2 leading-tight" style={post.headingColor ? { color: post.headingColor } : {}}>
            {post.title}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {post.author} · {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
          {post.tags.length > 0 && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {post.tags.map(t => <span key={t} className="px-2.5 py-0.5 rounded-full bg-muted text-xs text-muted-foreground">{t}</span>)}
            </div>
          )}
        </div>

        {post.excerpt && <p className="mt-6 text-lg text-muted-foreground leading-relaxed border-l-4 border-border pl-4">{post.excerpt}</p>}

        <div
          className="mt-8 leading-relaxed text-base"
          style={post.bodyColor ? { color: post.bodyColor } : {}}
          dangerouslySetInnerHTML={{ __html: `<p class="mt-4">${renderContent(post.content)}</p>` }}
        />

        {post.videoUrl && (
          <div className="mt-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Video</p>
            {ytId ? (
              <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
                <iframe
                  className="absolute inset-0 w-full h-full rounded-xl"
                  src={`https://www.youtube.com/embed/${ytId}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <video src={post.videoUrl} controls className="w-full rounded-xl" />
            )}
          </div>
        )}

        {post.photos.filter(Boolean).length > 0 && (
          <div className="mt-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Photos</p>
            <div className="grid grid-cols-2 gap-3">
              {post.photos.filter(Boolean).map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={src} alt="" className="w-full rounded-xl object-cover aspect-video" />
              ))}
            </div>
          </div>
        )}
      </div>

      {recommendations.length > 0 && (
        <div className="border-t border-border mt-12">
          <div className="mx-auto max-w-[1200px] px-6 py-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-6">You might also like</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map(p => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="group block rounded-xl border border-border bg-card overflow-hidden hover:shadow-md transition-shadow">
                  {p.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.coverImage} alt={p.title} className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-40 bg-muted" />
                  )}
                  <div className="p-4">
                    <h3 className="font-serif text-lg font-normal group-hover:opacity-80 transition-opacity line-clamp-2">{p.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{p.author}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
