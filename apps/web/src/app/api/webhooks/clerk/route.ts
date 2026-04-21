import { headers } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const body = await req.json()
  // Minimal webhook handler — just acknowledge for now
  // Full sync would use svix to verify then upsert user in DB
  return NextResponse.json({ received: true })
}
