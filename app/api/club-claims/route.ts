import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { firestore } from 'firebase-admin';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status'); // pending | approved | rejected

    let query = db.collection('club_claims').orderBy('createdAt', 'desc');
    if (statusFilter) {
      query = query.where('status', '==', statusFilter) as typeof query;
    }

    const snap = await query.limit(100).get();
    const claims = snap.docs.map((doc: firestore.QueryDocumentSnapshot) => {
      const d = doc.data();
      return {
        id: doc.id,
        clubId: d.clubId,
        clubName: d.clubName,
        userUid: d.userUid,
        userName: d.userName,
        userEmail: d.userEmail,
        role: d.role,
        message: d.message,
        status: d.status,
        createdAt: d.createdAt?.toDate?.()?.toISOString() ?? null,
        reviewedAt: d.reviewedAt?.toDate?.()?.toISOString() ?? null,
      };
    });

    return NextResponse.json({ claims });
  } catch (err) {
    console.error('[club-claims GET]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { clubId, clubName, userUid, userName, userEmail, role, message } = body;

    if (!clubId || !userUid) {
      return NextResponse.json({ error: 'Missing clubId or userUid' }, { status: 400 });
    }

    // Check for existing pending claim
    const existing = await db
      .collection('club_claims')
      .where('clubId', '==', clubId)
      .where('userUid', '==', userUid)
      .where('status', '==', 'pending')
      .limit(1)
      .get();

    if (!existing.empty) {
      return NextResponse.json({ error: 'Already pending' }, { status: 409 });
    }

    const ref = await db.collection('club_claims').add({
      clubId,
      clubName: clubName ?? null,
      userUid,
      userName: userName ?? null,
      userEmail: userEmail ?? null,
      role: role ?? 'admin',
      message: message ?? null,
      status: 'pending',
      createdAt: FieldValue.serverTimestamp(),
      reviewedAt: null,
    });

    return NextResponse.json({ ok: true, id: ref.id });
  } catch (err) {
    console.error('[club-claims POST]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
