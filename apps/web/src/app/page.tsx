import Link from 'next/link'
import Image from 'next/image'

const FEATURES = [
  {
    title: 'MDX-powered writing',
    desc: 'Write in Markdown, embed React components, add syntax-highlighted code blocks automatically.',
    img: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&q=80',
  },
  {
    title: 'Beautiful by default',
    desc: 'Typography-first layout. Serif headings, generous whitespace, dark/light mode — looks great without any configuration.',
    img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&q=80',
  },
  {
    title: 'Built for engineers',
    desc: 'Code blocks with syntax highlighting, video embeds, image uploads, and a distraction-free editor.',
    img: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80',
  },
  {
    title: 'Your audience, your rules',
    desc: 'Publish instantly or schedule for later. Admin dashboard to review, approve, or remove any post.',
    img: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=600&q=80',
  },
]

const STATS = [
  { value: '100%', label: 'Open publishing' },
  { value: 'MDX', label: 'Content format' },
  { value: '∞', label: 'Posts allowed' },
  { value: 'Free', label: 'Always' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-background to-muted/30">
        <div className="mx-auto max-w-[1200px] px-6 py-24 md:py-40">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground mb-8">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
              Now open — start writing for free
            </div>
            <h1 className="font-serif text-5xl md:text-7xl font-normal leading-[1.05] text-foreground">
              The blog platform<br />
              <em className="not-italic text-muted-foreground">built for builders.</em>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl">
              InfraBlog gives engineers, founders, and technical writers a beautiful, fast, and distraction-free place to share what they know. No setup. No fuss.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href="/blog" className="px-6 py-3 bg-foreground text-background text-sm font-medium rounded-lg hover:opacity-90 transition-opacity">
                Browse all posts
              </Link>
              <Link href="/write" className="px-6 py-3 border border-border text-sm font-medium rounded-lg hover:bg-muted transition-colors">
                Start writing →
              </Link>
            </div>
          </div>
        </div>
        {/* floating image */}
        <div className="absolute right-0 top-0 h-full w-1/3 hidden lg:block overflow-hidden opacity-30">
          <Image src="https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80" alt="" fill className="object-cover" />
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-[1200px] px-6 py-8 grid grid-cols-2 md:grid-cols-4 divide-x divide-border">
          {STATS.map(s => (
            <div key={s.label} className="px-6 py-4 first:pl-0 last:pr-0 text-center">
              <p className="font-serif text-3xl font-normal">{s.value}</p>
              <p className="mt-1 text-xs text-muted-foreground uppercase tracking-wide">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-[1200px] px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="font-serif text-4xl font-normal">Everything you need to write well</h2>
          <p className="mt-3 text-muted-foreground max-w-lg mx-auto">A publishing platform that gets out of your way and lets your words do the work.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {FEATURES.map(f => (
            <div key={f.title} className="group rounded-2xl border border-border bg-card overflow-hidden hover:border-foreground/20 transition-all duration-300">
              <div className="aspect-[16/7] overflow-hidden">
                <Image src={f.img} alt={f.title} width={600} height={262} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-7">
                <h3 className="font-serif text-xl font-normal">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <h2 className="font-serif text-4xl font-normal text-center mb-14">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create an account', desc: 'Sign up free with your email. No credit card needed.' },
              { step: '02', title: 'Write your post', desc: 'Use our editor — choose your blog type, add a video, pick heading colours, and write in Markdown.' },
              { step: '03', title: 'Publish & share', desc: 'Hit publish. Your post appears on the blog instantly for everyone to read and share.' },
            ].map(item => (
              <div key={item.step} className="text-center">
                <span className="inline-block font-mono text-5xl font-light text-border">{item.step}</span>
                <h3 className="mt-3 font-serif text-xl font-normal">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="bg-foreground text-background">
        <div className="mx-auto max-w-[1200px] px-6 py-20 text-center">
          <h2 className="font-serif text-4xl md:text-5xl font-normal">Ready to write?</h2>
          <p className="mt-4 text-background/60 max-w-md mx-auto">Join the community of technical writers sharing what they know.</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link href="/write" className="px-8 py-3.5 bg-background text-foreground text-sm font-medium rounded-lg hover:opacity-90 transition-opacity">
              Write your first post
            </Link>
            <Link href="/blog" className="px-8 py-3.5 text-background/70 hover:text-background text-sm transition-colors">
              Read the blog →
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}
