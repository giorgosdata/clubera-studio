import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { status } = body as { status: 'approved' | 'rejected' };

    if (status !== 'approved' && status !== 'rejected') {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const docRef = db.collection('club_claims').doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const data = snap.data()!;

    await docRef.update({
      status,
      reviewedAt: FieldValue.serverTimestamp(),
    });

    // If approved: set adminUid on the club document
    if (status === 'approved' && data.clubId && data.userUid) {
      await db.collection('clubs').doc(data.clubId).update({
        adminUid: data.userUid,
      });

      // Update the user's document with clubId
      await db.collection('users').doc(data.userUid).update({
        clubId: data.clubId,
      });
    }

    // Audit log
    await db.collection('audit_log').add({
      action: `claim_${status}`,
      entityType: 'club_claim',
      entityId: id,
      entityName: data.clubName ?? null,
      timestamp: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true, id, status });
  } catch (err) {
    console.error('[club-claims PATCH]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
