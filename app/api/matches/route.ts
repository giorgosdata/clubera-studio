import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { firestore } from 'firebase-admin';

export interface Match {
  id: string;
  homeClubId: string;
  homeClubName: string;
  homeClubLogo?: string | null;
  awayClubId: string;
  awayClubName: string;
  awayClubLogo?: string | null;
  homeScore: number;
  awayScore: number;
  status: 'upcoming' | 'live' | 'halftime' | 'finished';
  minute?: string | null;
  scheduledAt: string;
  league: string;
  competitionId?: string | null;
  venue?: string | null;
  createdAt: string;
}

const toIso = (val: unknown): string => {
  if (!val) return new Date().toISOString();
  if (typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return String(val);
};

const docToMatch = (doc: firestore.QueryDocumentSnapshot | firestore.DocumentSnapshot): Match => {
  const d = doc.data() ?? {};
  return {
    id: doc.id,
    homeClubId: d.homeClubId ?? '',
    homeClubName: d.homeClubName ?? '',
    homeClubLogo: d.homeClubLogo ?? null,
    awayClubId: d.awayClubId ?? '',
    awayClubName: d.awayClubName ?? '',
    awayClubLogo: d.awayClubLogo ?? null,
    homeScore: d.homeScore ?? 0,
    awayScore: d.awayScore ?? 0,
    status: d.status ?? 'upcoming',
    minute: d.minute ?? null,
    scheduledAt: toIso(d.scheduledAt),
    league: d.league ?? '',
    competitionId: d.competitionId ?? null,
    venue: d.venue ?? null,
    createdAt: toIso(d.createdAt),
  };
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const clubId = searchParams.get('clubId');
    const competitionId = searchParams.get('competitionId');
    const status = searchParams.get('status');
    const limitN = Math.min(parseInt(searchParams.get('limit') ?? '100'), 200);

    let query: firestore.Query = db.collection('matches').orderBy('scheduledAt', 'desc');

    if (clubId) {
      // Firestore can't do OR queries easily — fetch both home+away, merge client-side
      const [homeSnap, awaySnap] = await Promise.all([
        db.collection('matches').where('homeClubId', '==', clubId).orderBy('scheduledAt', 'desc').limit(limitN).get(),
        db.collection('matches').where('awayClubId', '==', clubId).orderBy('scheduledAt', 'desc').limit(limitN).get(),
      ]);
      const seen = new Set<string>();
      const items: Match[] = [];
      for (const doc of [...homeSnap.docs, ...awaySnap.docs]) {
        if (!seen.has(doc.id)) { seen.add(doc.id); items.push(docToMatch(doc)); }
      }
      items.sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt));
      return NextResponse.json({ items: items.slice(0, limitN) });
    }

    if (competitionId) query = db.collection('matches').where('competitionId', '==', competitionId).orderBy('scheduledAt', 'desc');
    if (status) query = db.collection('matches').where('status', '==', status).orderBy('scheduledAt', 'desc');

    const snap = await query.limit(limitN).get();
    return NextResponse.json({ items: snap.docs.map(docToMatch) });
  } catch (err) {
    console.error('[matches GET]', err);
    return NextResponse.json({ items: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { homeClubId, homeClubName, awayClubId, awayClubName, scheduledAt, league, competitionId, venue } = body;

    if (!homeClubId || !homeClubName || !awayClubId || !awayClubName || !scheduledAt || !league) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const ref = await db.collection('matches').add({
      homeClubId,
      homeClubName,
      homeClubLogo: body.homeClubLogo ?? null,
      awayClubId,
      awayClubName,
      awayClubLogo: body.awayClubLogo ?? null,
      homeScore: 0,
      awayScore: 0,
      status: 'upcoming',
      scheduledAt: new Date(scheduledAt),
      league,
      competitionId: competitionId ?? null,
      venue: venue ?? null,
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true, id: ref.id });
  } catch (err) {
    console.error('[matches POST]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, homeScore, awayScore, status, minute } = body;
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

    const updates: Record<string, unknown> = {};
    if (homeScore !== undefined) updates.homeScore = homeScore;
    if (awayScore !== undefined) updates.awayScore = awayScore;
    if (status) updates.status = status;
    if (minute !== undefined) updates.minute = minute;

    await db.collection('matches').doc(id).update(updates);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[matches PATCH]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    await db.collection('matches').doc(id).delete();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[matches DELETE]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
