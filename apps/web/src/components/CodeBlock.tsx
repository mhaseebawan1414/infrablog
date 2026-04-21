'use client'
import React from 'react'
import { useEffect, useState } from 'react'

interface Props { code: string; lang?: string }

export function CodeBlock({ code, lang = 'typescript' }: Props) {
  const [html, setHtml] = useState('')
  useEffect(() => {
    import('../lib/shiki').then(m => m.getHighlighter()).then(h => {
      setHtml(h.codeToHtml(code, { lang, theme: 'github-dark' }))
    })
  }, [code, lang])
  if (!html) return (
    <pre className="p-4 bg-zinc-900 rounded-lg overflow-x-auto text-sm font-mono"><code>{code}</code></pre>
  )
  return <div dangerouslySetInnerHTML={{ __html: html }} className="shiki-wrapper" />
}

export function InlineCode({ children }: { children?: React.ReactNode }) {
  return <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">{children}</code>
}
