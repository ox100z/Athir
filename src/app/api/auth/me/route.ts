import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedActor } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const actor = await getAuthenticatedActor(req);
  if (!actor) return NextResponse.json({ success: false, authenticated: false }, { status: 401 });
  return NextResponse.json({ success: true, authenticated: true, actor });
}
