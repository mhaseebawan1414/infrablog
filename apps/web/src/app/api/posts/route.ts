import { NextRequest, NextResponse } from 'next/server'
import { posts, Post } from '@/lib/store'

export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get('status')
  const all = Array.from(posts.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
  return NextResponse.json(status ? all.filter(p => p.status === status) : all)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const id = crypto.randomUUID()
    const post: Post = {
      id,
      slug: body.slug ?? id,
      title: body.title ?? 'Untitled',
      content: body.content ?? '',
      excerpt: body.excerpt ?? '',
      coverImage: body.coverImage ?? '',
      videoUrl: body.metadata?.videoUrl ?? '',
      photos: body.metadata?.photos ?? [],
      status: 'PENDING',
      blogType: body.metadata?.blogType ?? '',
      tags: body.tags ?? [],
      headingColor: body.metadata?.headingColor ?? '',
      bodyColor: body.metadata?.bodyColor ?? '',
      author: body.author ?? 'Anonymous',
      createdAt: new Date().toISOString(),
      views: 0,
    }
    posts.set(id, post)
    return NextResponse.json(post, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
