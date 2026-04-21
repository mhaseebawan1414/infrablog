import { describe, it, expect } from 'vitest'

function shouldSearch(q: string) { return q.trim().length >= 2 }

describe('search guard', () => {
  it('allows query of 2+ chars', () => expect(shouldSearch('ab')).toBe(true))
  it('blocks single char', () => expect(shouldSearch('a')).toBe(false))
  it('blocks empty string', () => expect(shouldSearch('')).toBe(false))
})
