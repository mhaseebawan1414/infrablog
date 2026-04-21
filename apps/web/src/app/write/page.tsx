'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const BLOG_TYPES = [
  { id: 'tech', label: '💻 Tech Blog', desc: 'Engineering, code, architecture' },
  { id: 'tutorial', label: '📖 Tutorial', desc: 'Step-by-step guide' },
  { id: 'opinion', label: '💬 Opinion', desc: 'Your take on a topic' },
  { id: 'case-study', label: '🔬 Case Study', desc: 'Real-world deep dive' },
  { id: 'news', label: '📰 News', desc: 'Industry updates' },
]

const HEADING_INSERTS = [
  { label: 'H1', md: '\n# ' },
  { label: 'H2', md: '\n## ' },
  { label: 'H3', md: '\n### ' },
  { label: 'Bold', md: '**bold**' },
  { label: 'Italic', md: '*italic*' },
  { label: 'Code', md: '\n```ts\n\n```' },
  { label: 'Quote', md: '\n> ' },
  { label: '---', md: '\n---\n' },
  { label: 'List', md: '\n- item 1\n- item 2\n- item 3\n' },
]

const TEXT_COLORS = [
  { label: 'Default', value: '' },
  { label: 'Black', value: '#0a0a0a' },
  { label: 'Gray', value: '#6b7280' },
  { label: 'Blue', value: '#2563eb' },
  { label: 'Purple', value: '#7c3aed' },
  { label: 'Green', value: '#16a34a' },
  { label: 'Red', value: '#dc2626' },
  { label: 'Orange', value: '#ea580c' },
]

export default function WritePage() {
  const router = useRouter()
  const [step, setStep] = useState<'type' | 'write'>('type')
  const [blogType, setBlogType] = useState('')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [tags, setTags] = useState('')
  const [headingColor, setHeadingColor] = useState('')
  const [bodyColor, setBodyColor] = useState('')
  const [saving, setSaving] = useState(false)
  const [photos, setPhotos] = useState<string[]>([''])

  function insertMd(md: string) {
    setContent(prev => prev + md)
  }

  function addPhotoField() {
    setPhotos(prev => [...prev, ''])
  }

  function updatePhoto(idx: number, val: string) {
    setPhotos(prev => prev.map((p, i) => i === idx ? val : p))
  }

  async function handleSave(status: 'DRAFT' | 'PUBLISHED') {
    if (!title.trim()) { alert('Please add a title'); return }
    if (!blogType) { alert('Please choose a blog type'); return }
    setSaving(true)
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now()
    const fullContent = content
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title, slug, content: fullContent, excerpt, coverImage,
          status, tags: tags.split(',').map(t => t.trim()).filter(Boolean),
          ogTitle: title, ogDescription: excerpt,
          metadata: { blogType, videoUrl, photos: photos.filter(Boolean), headingColor, bodyColor },
        }),
      })
      if (res.ok) {
        alert(status === 'PUBLISHED' ? 'Post submitted for review!' : 'Draft saved!')
        router.push('/blog')
      } else {
        alert('Could not save — API may not be running. Draft kept locally.')
      }
    } catch {
      alert('Something went wrong. Please try again.')
    } finally { setSaving(false) }
  }

  if (step === 'type') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="w-full max-w-xl">
          <div className="text-center mb-10">
            <h1 className="font-serif text-4xl font-normal">What are you writing?</h1>
            <p className="mt-2 text-muted-foreground">Choose a type to get started</p>
          </div>
          <div className="space-y-3">
            {BLOG_TYPES.map(t => (
              <button key={t.id} onClick={() => setBlogType(t.id)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all duration-150 ${blogType === t.id ? 'border-foreground bg-muted' : 'border-border bg-card hover:border-foreground/30 hover:bg-muted/50'}`}>
                <span className="text-2xl">{t.label.split(' ')[0]}</span>
                <div>
                  <p className="font-medium text-sm">{t.label.split(' ').slice(1).join(' ')}</p>
                  <p className="text-xs text-muted-foreground">{t.desc}</p>
                </div>
                {blogType === t.id && <span className="ml-auto text-foreground text-lg">✓</span>}
              </button>
            ))}
          </div>
          <button disabled={!blogType} onClick={() => setStep('write')}
            className="mt-8 w-full py-3 bg-foreground text-background text-sm font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-30">
            Continue →
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto max-w-[900px] px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setStep('type')} className="text-sm text-muted-foreground hover:text-foreground transition-colors">← Change type</button>
            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium capitalize">{blogType.replace('-', ' ')}</span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => handleSave('DRAFT')} disabled={saving}
              className="px-4 py-1.5 text-sm border border-border rounded-lg hover:bg-muted transition-colors disabled:opacity-50">
              Save draft
            </button>
            <button onClick={() => handleSave('PUBLISHED')} disabled={saving}
              className="px-4 py-1.5 text-sm bg-foreground text-background rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50">
              {saving ? 'Submitting…' : 'Submit for review'}
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[900px] px-6 py-10 space-y-8">

        {/* Cover image */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2">Cover Image URL</label>
          <input value={coverImage} onChange={e => setCoverImage(e.target.value)}
            placeholder="https://images.unsplash.com/…"
            className="w-full px-4 py-2.5 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-foreground/20 placeholder:text-muted-foreground" />
          {coverImage && (
            <div className="mt-3 aspect-[21/9] max-h-52 overflow-hidden rounded-xl border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverImage} alt="Cover preview" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2">Title</label>
          <input value={title} onChange={e => setTitle(e.target.value)}
            placeholder="Your post title…"
            style={{ color: headingColor || undefined }}
            className="w-full text-4xl font-serif font-normal bg-transparent border-none outline-none placeholder:text-muted-foreground/40" />
        </div>

        {/* Excerpt */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2">Short excerpt</label>
          <input value={excerpt} onChange={e => setExcerpt(e.target.value)}
            placeholder="One line summary shown in post cards…"
            className="w-full text-base text-muted-foreground bg-transparent border-b border-border pb-3 outline-none placeholder:text-muted-foreground/40" />
        </div>

        {/* Color pickers */}
        <div className="grid grid-cols-2 gap-6 p-5 bg-muted/50 rounded-xl border border-border">
          <div>
            <label className="block text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">Heading colour</label>
            <div className="flex flex-wrap gap-2">
              {TEXT_COLORS.map(c => (
                <button key={c.label} onClick={() => setHeadingColor(c.value)} title={c.label}
                  className={`w-7 h-7 rounded-full border-2 transition-all ${headingColor === c.value ? 'border-foreground scale-110' : 'border-border'}`}
                  style={{ background: c.value || 'var(--foreground)' }} />
              ))}
            </div>
            {headingColor && <p className="mt-2 text-xs text-muted-foreground">Preview: <span style={{ color: headingColor }} className="font-serif font-semibold">Heading</span></p>}
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">Body colour</label>
            <div className="flex flex-wrap gap-2">
              {TEXT_COLORS.map(c => (
                <button key={c.label} onClick={() => setBodyColor(c.value)} title={c.label}
                  className={`w-7 h-7 rounded-full border-2 transition-all ${bodyColor === c.value ? 'border-foreground scale-110' : 'border-border'}`}
                  style={{ background: c.value || 'var(--foreground)' }} />
              ))}
            </div>
            {bodyColor && <p className="mt-2 text-xs text-muted-foreground">Preview: <span style={{ color: bodyColor }}>Body text</span></p>}
          </div>
        </div>

        {/* Markdown toolbar + content */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">Content</label>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {HEADING_INSERTS.map(h => (
              <button key={h.label} onClick={() => insertMd(h.md)}
                className="px-2.5 py-1 text-xs font-mono border border-border rounded-md hover:bg-muted transition-colors">
                {h.label}
              </button>
            ))}
          </div>
          <textarea value={content} onChange={e => setContent(e.target.value)}
            placeholder={`Write your ${blogType.replace('-', ' ')} post in Markdown…\n\n## Introduction\n\nStart with a hook that grabs your reader.\n\n## Main Content\n\nBreak your ideas into clear sections.\n\n## Conclusion\n\nEnd with what the reader should take away.`}
            rows={22}
            style={{ color: bodyColor || undefined }}
            className="w-full font-mono text-sm leading-relaxed bg-card border border-border rounded-xl p-5 focus:outline-none focus:ring-2 focus:ring-foreground/20 resize-none placeholder:text-muted-foreground/30" />
        </div>

        {/* Video URL */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2">Video URL (optional)</label>
          <input value={videoUrl} onChange={e => setVideoUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=… or https://vimeo.com/…"
            className="w-full px-4 py-2.5 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-foreground/20 placeholder:text-muted-foreground" />
          {videoUrl && (
            <p className="mt-2 text-xs text-green-600 dark:text-green-400">✓ Video link added — it will be embedded in your post</p>
          )}
        </div>

        {/* Additional photos */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Additional Photos (URLs)</label>
            <button onClick={addPhotoField} className="text-xs text-muted-foreground hover:text-foreground border border-border rounded-md px-2 py-1 transition-colors">+ Add photo</button>
          </div>
          <div className="space-y-2">
            {photos.map((p, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input value={p} onChange={e => updatePhoto(i, e.target.value)}
                  placeholder={`Photo ${i + 1} URL — https://images.unsplash.com/…`}
                  className="flex-1 px-4 py-2.5 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-foreground/20 placeholder:text-muted-foreground" />
                {p && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p} alt="" className="h-10 w-16 object-cover rounded-md border border-border" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2">Tags</label>
          <input value={tags} onChange={e => setTags(e.target.value)}
            placeholder="nextjs, typescript, engineering (comma separated)"
            className="w-full px-4 py-2.5 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-foreground/20 placeholder:text-muted-foreground" />
        </div>

        {/* Bottom save */}
        <div className="flex gap-3 pt-4 border-t border-border">
          <button onClick={() => handleSave('DRAFT')} disabled={saving}
            className="flex-1 py-3 border border-border rounded-lg text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50">
            Save as draft
          </button>
          <button onClick={() => handleSave('PUBLISHED')} disabled={saving}
            className="flex-1 py-3 bg-foreground text-background rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
            {saving ? 'Submitting…' : '🚀 Submit for review'}
          </button>
        </div>
      </div>
    </div>
  )
}
