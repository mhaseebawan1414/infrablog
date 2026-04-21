'use client'
import { useState, useEffect } from 'react'

const ADMIN_PASSWORD = 'mhaseeb2005'
const STORAGE_KEY = 'infrablog_admin_auth'

export function AdminGate({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState(false)
  const [pw, setPw] = useState('')
  const [error, setError] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (stored === 'true') setAuthed(true)
    setChecking(false)
  }, [])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (pw === ADMIN_PASSWORD) {
      sessionStorage.setItem(STORAGE_KEY, 'true')
      setAuthed(true)
      setError(false)
    } else {
      setError(true)
      setPw('')
    }
  }

  if (checking) return null

  if (!authed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-muted border border-border mb-4">
              <span className="text-2xl">🔐</span>
            </div>
            <h1 className="font-serif text-3xl font-normal">Admin access</h1>
            <p className="mt-2 text-sm text-muted-foreground">Enter your admin password to continue</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password"
              value={pw}
              onChange={e => { setPw(e.target.value); setError(false) }}
              placeholder="Password"
              autoFocus
              className={`w-full px-4 py-3 text-sm rounded-xl border bg-card focus:outline-none focus:ring-2 focus:ring-foreground/20 placeholder:text-muted-foreground ${error ? 'border-red-400 ring-1 ring-red-400' : 'border-border'}`}
            />
            {error && <p className="text-xs text-red-500">Incorrect password. Try again.</p>}
            <button type="submit" className="w-full py-3 bg-foreground text-background text-sm font-medium rounded-xl hover:opacity-90 transition-opacity">
              Enter dashboard
            </button>
          </form>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
