import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { firestore } from 'firebase-admin';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '50'), 200);

    const snap = await db
      .collection('audit_log')
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get();

    const entries = snap.docs.map((doc: firestore.QueryDocumentSnapshot) => {
      const d = doc.data();
      return {
        id: doc.id,
        action: d.action,
        entityType: d.entityType,
        entityId: d.entityId,
        entityName: d.entityName,
        reviewNotes: d.reviewNotes,
        timestamp: d.timestamp?.toDate?.()?.toISOString() ?? null,
      };
    });

    return NextResponse.json({ entries });
  } catch (err) {
    console.error('[audit-log GET]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
