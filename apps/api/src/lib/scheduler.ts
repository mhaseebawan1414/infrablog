import cron from 'node-cron'
import { prisma } from './prisma.js'
export function startScheduler() {
  cron.schedule('* * * * *', async () => {
    await prisma.post.updateMany({
      where: { status: 'SCHEDULED', scheduledAt: { lte: new Date() } },
      data: { status: 'PUBLISHED', publishedAt: new Date() },
    })
  })
}
