import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { ClerkProvider, SignInButton, SignUpButton, Show, UserButton } from '@clerk/nextjs'
import { NavBar } from '@/components/NavBar'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'InfraBlog', template: '%s · InfraBlog' },
  description: 'A minimalist, high-end technical blogging platform.',
  openGraph: { siteName: 'InfraBlog', type: 'website' },
  twitter: { card: 'summary_large_image' },
}

const themeScript = `(function(){try{var s=localStorage.getItem('infrablog-theme');var d=s?s==='dark':window.matchMedia('(prefers-color-scheme:dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(_){}})();`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${inter.variable} ${mono.variable}`}>
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        </head>
        <body className="min-h-screen font-sans antialiased bg-background text-foreground">
          <NavBar />
          <main>{children}</main>
          <footer className="border-t border-border bg-card mt-16">
            <div className="mx-auto max-w-[1200px] px-6 py-12">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
                <div className="col-span-2 md:col-span-1">
                  <p className="font-serif text-xl font-normal">InfraBlog</p>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">A minimalist publishing platform for engineers and technical writers.</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Read</p>
                  <ul className="space-y-2 text-sm">
                    <li><a href="/blog" className="text-muted-foreground hover:text-foreground transition-colors">All posts</a></li>
                    <li><a href="/blog" className="text-muted-foreground hover:text-foreground transition-colors">Engineering</a></li>
                    <li><a href="/blog" className="text-muted-foreground hover:text-foreground transition-colors">Design</a></li>
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Write</p>
                  <ul className="space-y-2 text-sm">
                    <li><a href="/write" className="text-muted-foreground hover:text-foreground transition-colors">New post</a></li>
                    <li><a href="/admin" className="text-muted-foreground hover:text-foreground transition-colors">Dashboard</a></li>
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Platform</p>
                  <ul className="space-y-2 text-sm">
                    <li><a href="/rss.xml" className="text-muted-foreground hover:text-foreground transition-colors">RSS feed</a></li>
                    <li><a href="/atom.xml" className="text-muted-foreground hover:text-foreground transition-colors">Atom feed</a></li>
                  </ul>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-6 text-xs text-muted-foreground">
                <span>© {new Date().getFullYear()} InfraBlog. Built for writers.</span>
                <div className="flex gap-4">
                  <Show when="signed-out">
                    <SignInButton mode="modal">
                      <button className="hover:text-foreground transition-colors">Sign in</button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                      <button className="hover:text-foreground transition-colors">Sign up</button>
                    </SignUpButton>
                  </Show>
                  <Show when="signed-in">
                    <UserButton />
                  </Show>
                </div>
              </div>
            </div>
          </footer>
        </body>
      </html>
    </ClerkProvider>
  )
}
