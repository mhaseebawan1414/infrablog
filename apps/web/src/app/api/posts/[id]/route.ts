import { NextRequest, NextResponse } from 'next/server'
import { posts } from '@/lib/store'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const post = posts.get(params.id)
  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const body = await req.json()
  const updated = { ...post, ...body }
  posts.set(params.id, updated)
  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!posts.has(params.id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  posts.delete(params.id)
  return NextResponse.json({ ok: true })
}
