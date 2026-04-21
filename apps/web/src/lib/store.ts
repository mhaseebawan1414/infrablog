export type PostStatus = 'DRAFT' | 'PENDING' | 'PUBLISHED'

export interface Post {
  id: string
  slug: string
  title: string
  content: string
  excerpt: string
  coverImage: string
  videoUrl: string
  photos: string[]
  status: PostStatus
  blogType: string
  tags: string[]
  headingColor: string
  bodyColor: string
  author: string
  createdAt: string
  views: number
}

// Module-level singleton — persists for the lifetime of the Next.js server process
const posts = new Map<string, Post>()
export { posts }
