import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  if (!code) return NextResponse.json({ text: '' });
  const doc = await db.collection('country_notes').doc(code.toUpperCase()).get();
  return NextResponse.json({ text: doc.exists ? (doc.data()?.text ?? '') : '' });
}

export async function POST(req: NextRequest) {
  const { code, text } = await req.json();
  if (!code) return NextResponse.json({ error: 'Missing code' }, { status: 400 });
  await db.collection('country_notes').doc(String(code).toUpperCase()).set({
    text: String(text ?? ''),
    updatedAt: new Date(),
  });
  return NextResponse.json({ ok: true });
}
