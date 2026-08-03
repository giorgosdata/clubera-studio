import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function PATCH(req: NextRequest) {
  try {
    const { clubId, status } = await req.json();
    if (!clubId || !status) {
      return NextResponse.json({ error: 'Missing clubId or status' }, { status: 400 });
    }
    await db.collection('reference_clubs').doc(clubId).update({ verificationStatus: status });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('club-status error:', err);
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}
