'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

interface Post {
  id: string; title: string; status: string; author: string
  createdAt: string; views: number; blogType: string
}

const STATUS_PILL: Record<string, string> = {
  PUBLISHED: 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300',
  DRAFT: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300',
  PENDING: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
}

export default function AdminPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [tab, setTab] = useState<'all' | 'published' | 'draft' | 'pending'>('all')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const res = await fetch('/api/posts')
    if (res.ok) setPosts(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function approve(id: string) {
    await fetch(`/api/posts/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'PUBLISHED' }) })
    load()
  }

  async function doDelete(id: string) {
    await fetch(`/api/posts/${id}`, { method: 'DELETE' })
    setDeleteId(null)
    load()
  }

  const filtered = tab === 'all' ? posts : posts.filter(p => p.status === tab.toUpperCase())
  const published = posts.filter(p => p.status === 'PUBLISHED').length
  const pending = posts.filter(p => p.status === 'PENDING').length
  const totalViews = posts.reduce((s, p) => s + p.views, 0)

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1200px] px-6 py-12">

        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="font-serif text-3xl font-normal">Admin Dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">Review, approve, and manage all blog posts</p>
          </div>
          <Link href="/write" className="px-4 py-2 bg-foreground text-background text-sm font-medium rounded-lg hover:opacity-90 transition-opacity">
            + New post
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total posts', value: posts.length, sub: 'all time' },
            { label: 'Published', value: published, sub: 'live' },
            { label: 'Pending review', value: pending, sub: 'awaiting' },
            { label: 'Total views', value: totalViews.toLocaleString(), sub: 'all posts' },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-border bg-card p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{s.label}</p>
              <p className="mt-2 font-serif text-3xl font-normal">{s.value}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{s.sub}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-1 mb-4 p-1 bg-muted rounded-lg w-fit">
          {(['all', 'published', 'draft', 'pending'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-1.5 text-sm rounded-md transition-colors capitalize ${tab === t ? 'bg-background shadow-sm font-medium' : 'text-muted-foreground hover:text-foreground'}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="divide-y divide-border">
            {loading && <p className="px-6 py-10 text-center text-sm text-muted-foreground">Loading...</p>}
            {!loading && filtered.length === 0 && (
              <p className="px-6 py-10 text-center text-sm text-muted-foreground">No posts in this category</p>
            )}
            {filtered.map(post => (
              <div key={post.id} className="flex items-center px-6 py-4 hover:bg-muted/30 transition-colors gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{post.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {post.author} · {new Date(post.createdAt).toLocaleDateString()} {post.blogType && `· ${post.blogType}`}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground hidden md:block">{post.views.toLocaleString()} views</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_PILL[post.status] ?? ''}`}>{post.status.toLowerCase()}</span>
                <div className="flex gap-2">
                  {post.status === 'PENDING' && (
                    <button onClick={() => approve(post.id)} className="px-2.5 py-1 text-xs rounded-md border border-green-300 text-green-700 hover:bg-green-50 dark:border-green-700 dark:text-green-300 dark:hover:bg-green-950 transition-colors">
                      Approve
                    </button>
                  )}
                  {deleteId === post.id ? (
                    <div className="flex gap-1">
                      <button onClick={() => doDelete(post.id)} className="px-2.5 py-1 text-xs rounded-md bg-red-500 text-white hover:bg-red-600 transition-colors">Confirm</button>
                      <button onClick={() => setDeleteId(null)} className="px-2.5 py-1 text-xs rounded-md border border-border hover:bg-muted transition-colors">Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => setDeleteId(post.id)} className="px-2.5 py-1 text-xs rounded-md border border-red-200 text-red-500 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950 transition-colors">
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-6">
          <div className="bg-card border border-border rounded-2xl p-7 max-w-sm w-full shadow-xl">
            <h2 className="font-serif text-xl font-normal">Delete this post?</h2>
            <p className="mt-2 text-sm text-muted-foreground">This action cannot be undone.</p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-border rounded-xl text-sm hover:bg-muted transition-colors">Cancel</button>
              <button onClick={() => doDelete(deleteId)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
