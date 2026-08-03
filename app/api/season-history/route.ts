import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

export interface SeasonHistoryEntry {
  id: string;
  clubId: string;
  clubName?: string;
  season: string;
  competitionId?: string | null;
  competitionName?: string | null;
  assocName?: string | null;
  groupName?: string | null;
  finalPosition?: number | null;
  promoted: boolean;
  relegated: boolean;
  notes?: string | null;
  createdAt: string;
}

export async function GET(req: NextRequest) {
  const clubId = req.nextUrl.searchParams.get('clubId');
  if (!clubId) return NextResponse.json({ entries: [] });

  try {
    const snap = await db.collection('season_history')
      .where('clubId', '==', clubId)
      .orderBy('season', 'desc')
      .limit(50)
      .get();

    const entries: SeasonHistoryEntry[] = snap.docs.map((doc: FirebaseFirestore.QueryDocumentSnapshot) => {
      const d = doc.data();
      return {
        id: doc.id,
        clubId: d.clubId,
        clubName: d.clubName ?? null,
        season: d.season ?? '',
        competitionId: d.competitionId ?? null,
        competitionName: d.competitionName ?? null,
        assocName: d.assocName ?? null,
        groupName: d.groupName ?? null,
        finalPosition: d.finalPosition ?? null,
        promoted: d.promoted ?? false,
        relegated: d.relegated ?? false,
        notes: d.notes ?? null,
        createdAt: d.createdAt?.toDate?.()?.toISOString() ?? '',
      };
    });

    return NextResponse.json({ entries });
  } catch (err) {
    console.error('[season-history GET]', err);
    return NextResponse.json({ entries: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { clubId, clubName, season, competitionId, competitionName, assocName, groupName, finalPosition, promoted, relegated, notes } = body;

    if (!clubId || !season) {
      return NextResponse.json({ error: 'clubId and season are required' }, { status: 400 });
    }

    const ref = await db.collection('season_history').add({
      clubId,
      clubName: clubName ?? null,
      season,
      competitionId: competitionId ?? null,
      competitionName: competitionName ?? null,
      assocName: assocName ?? null,
      groupName: groupName ?? null,
      finalPosition: finalPosition != null ? Number(finalPosition) : null,
      promoted: promoted ?? false,
      relegated: relegated ?? false,
      notes: notes ?? null,
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ id: ref.id, ok: true });
  } catch (err) {
    console.error('[season-history POST]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  try {
    await db.collection('season_history').doc(id).delete();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[season-history DELETE]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
