'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const HEADING_SIZES = [
  { label: 'H1', tag: '# ', desc: 'Title' },
  { label: 'H2', tag: '## ', desc: 'Section' },
  { label: 'H3', tag: '### ', desc: 'Subsection' },
  { label: 'P', tag: '', desc: 'Paragraph' },
  { label: '```', tag: '```\n\n```', desc: 'Code block' },
  { label: '> ', tag: '> ', desc: 'Quote' },
]

export default function NewPostPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [tags, setTags] = useState('')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT')

  function insertHeading(tag: string) {
    const pos = content.length
    setContent(content + '\n' + tag)
  }

  async function handleSave(publishStatus: 'DRAFT' | 'PUBLISHED') {
    if (!title.trim()) { alert('Title is required'); return }
    setSaving(true)
    setStatus(publishStatus)
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, slug, content, excerpt, coverImage, status: publishStatus, tags: tags.split(',').map(t => t.trim()).filter(Boolean) }),
      })
      if (res.ok) router.push('/admin')
      else alert('Failed to save post')
    } catch {
      alert('Could not reach API')
    } finally { setSaving(false) }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[900px] px-6 py-10">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-8">
          <button onClick={() => router.back()} className="text-sm text-muted-foreground hover:text-foreground transition-colors">← Back</button>
          <div className="flex gap-2">
            <button onClick={() => handleSave('DRAFT')} disabled={saving}
              className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors disabled:opacity-50">
              Save draft
            </button>
            <button onClick={() => handleSave('PUBLISHED')} disabled={saving}
              className="px-4 py-2 text-sm bg-foreground text-background rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50">
              {saving ? 'Publishing…' : 'Publish'}
            </button>
          </div>
        </div>

        {/* Cover image */}
        <div className="mb-6">
          <label className="block text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">Cover image URL</label>
          <input value={coverImage} onChange={e => setCoverImage(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full px-4 py-2.5 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-foreground/20 placeholder:text-muted-foreground" />
          {coverImage && (
            <div className="mt-3 aspect-[16/9] max-h-48 overflow-hidden rounded-lg border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverImage} alt="Cover preview" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {/* Title */}
        <input value={title} onChange={e => setTitle(e.target.value)}
          placeholder="Post title…"
          className="w-full text-4xl font-serif font-normal bg-transparent border-none outline-none placeholder:text-muted-foreground/50 mb-4" />

        {/* Excerpt */}
        <input value={excerpt} onChange={e => setExcerpt(e.target.value)}
          placeholder="Short excerpt (shown in post cards)…"
          className="w-full text-base text-muted-foreground bg-transparent border-none outline-none placeholder:text-muted-foreground/40 mb-6 pb-6 border-b border-border" />

        {/* Heading toolbar */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {HEADING_SIZES.map(h => (
            <button key={h.label} onClick={() => insertHeading(h.tag)} title={h.desc}
              className="px-2.5 py-1 text-xs font-mono border border-border rounded hover:bg-muted transition-colors">
              {h.label}
            </button>
          ))}
          <span className="text-xs text-muted-foreground self-center ml-2">Markdown supported</span>
        </div>

        {/* Content */}
        <textarea value={content} onChange={e => setContent(e.target.value)}
          placeholder="Write your post in Markdown…&#10;&#10;## Introduction&#10;&#10;Your content here…"
          rows={24}
          className="w-full text-base leading-relaxed bg-transparent border border-border rounded-xl p-5 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-foreground/20 resize-none placeholder:text-muted-foreground/40" />

        {/* Tags */}
        <div className="mt-6">
          <label className="block text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">Tags (comma separated)</label>
          <input value={tags} onChange={e => setTags(e.target.value)}
            placeholder="engineering, design, typescript"
            className="w-full px-4 py-2.5 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-foreground/20 placeholder:text-muted-foreground" />
        </div>
      </div>
    </div>
  )
}
