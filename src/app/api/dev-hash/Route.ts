import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  const pass = req.nextUrl.searchParams.get('pass') || 'Admin@2026!';
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pass, salt, 64).toString('hex');
  return NextResponse.json({ pass, passwordHash: `${salt}:${derived}` });
}
