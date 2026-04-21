import Link from 'next/link'
import Image from 'next/image'

interface Post {
  slug: string
  title: string
  excerpt?: string | null
  coverImage?: string | null
  publishedAt?: string | Date | null
  readingMinutes?: number | null
  author?: { name?: string | null }
  tags?: { name: string }[]
}

export function PostCard({ post }: { post: Post }) {
  const date = post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''
  return (
    <Link href={`/posts/${post.slug}`} className="group flex flex-col gap-4 rounded-xl border border-border bg-card p-5 hover:border-foreground/20 transition-all duration-200">
      {post.coverImage && (
        <div className="aspect-[16/9] overflow-hidden rounded-lg">
          <Image src={post.coverImage} alt={post.title} width={600} height={337} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        </div>
      )}
      {post.tags?.[0] && (
        <span className="text-xs font-medium tracking-wide uppercase text-muted-foreground">{post.tags[0].name}</span>
      )}
      <h3 className="font-serif text-xl font-normal leading-snug group-hover:text-muted-foreground transition-colors">{post.title}</h3>
      {post.excerpt && <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{post.excerpt}</p>}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {post.author?.name && <span>{post.author.name}</span>}
        {post.author?.name && date && <span>·</span>}
        {date && <span>{date}</span>}
        {post.readingMinutes && <><span>·</span><span>{post.readingMinutes} min read</span></>}
      </div>
    </Link>
  )
}
