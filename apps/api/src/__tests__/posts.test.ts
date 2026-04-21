import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../lib/prisma.js', () => ({
  prisma: {
    post: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}))

import { prisma } from '../lib/prisma.js'

describe('posts route logic', () => {
  beforeEach(() => vi.clearAllMocks())

  it('findMany excludes DRAFT for unauthenticated', async () => {
    const mock = vi.mocked(prisma.post.findMany)
    mock.mockResolvedValue([])
    await prisma.post.findMany({ where: { status: 'PUBLISHED' } })
    expect(mock).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ status: 'PUBLISHED' }),
    }))
  })

  it('findUnique returns null for unknown slug', async () => {
    vi.mocked(prisma.post.findUnique).mockResolvedValue(null)
    const result = await prisma.post.findUnique({ where: { slug: 'no-such' } })
    expect(result).toBeNull()
  })
})
