import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

export interface StandingRow {
  id: string;
  competitionId: string;
  groupName: string;
  season: string;
  clubId: string;
  clubName: string;
  clubLogo?: string | null;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  form?: string[];
  notes?: string | null;
}

export async function GET(req: NextRequest) {
  const competitionId = req.nextUrl.searchParams.get('competitionId');
  const groupName = req.nextUrl.searchParams.get('groupName');
  const season = req.nextUrl.searchParams.get('season');

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query: any = db.collection('standings');
    if (competitionId) query = query.where('competitionId', '==', competitionId);
    if (groupName) query = query.where('groupName', '==', groupName);
    if (season) query = query.where('season', '==', season);

    const snap = await query.orderBy('points', 'desc').orderBy('goalsFor', 'desc').limit(200).get();

    const rows: StandingRow[] = snap.docs.map((doc: FirebaseFirestore.QueryDocumentSnapshot) => {
      const d = doc.data();
      return {
        id: doc.id,
        competitionId: d.competitionId ?? '',
        groupName: d.groupName ?? 'Γενική',
        season: d.season ?? '—',
        clubId: d.clubId ?? '',
        clubName: d.clubName ?? '',
        clubLogo: d.clubLogo ?? null,
        played: d.played ?? 0,
        won: d.won ?? 0,
        drawn: d.drawn ?? 0,
        lost: d.lost ?? 0,
        goalsFor: d.goalsFor ?? 0,
        goalsAgainst: d.goalsAgainst ?? 0,
        points: d.points ?? 0,
        form: d.form ?? [],
        notes: d.notes ?? null,
      };
    });

    // Group by groupName for convenience
    const groups: Record<string, StandingRow[]> = {};
    for (const row of rows) {
      const g = row.groupName;
      if (!groups[g]) groups[g] = [];
      groups[g].push(row);
    }

    return NextResponse.json({ rows, groups });
  } catch (err) {
    console.error('[standings GET]', err);
    return NextResponse.json({ rows: [], groups: {} });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { competitionId, groupName, season, clubId, clubName } = body;
    if (!competitionId || !clubId || !clubName || !season) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Upsert by competitionId+groupName+clubId
    const existing = await db.collection('standings')
      .where('competitionId', '==', competitionId)
      .where('groupName', '==', groupName ?? 'Γενική')
      .where('clubId', '==', clubId)
      .where('season', '==', season)
      .limit(1).get();

    const data = {
      competitionId,
      groupName: groupName ?? 'Γενική',
      season,
      clubId,
      clubName,
      clubLogo: body.clubLogo ?? null,
      played: body.played ?? 0,
      won: body.won ?? 0,
      drawn: body.drawn ?? 0,
      lost: body.lost ?? 0,
      goalsFor: body.goalsFor ?? 0,
      goalsAgainst: body.goalsAgainst ?? 0,
      points: body.points ?? 0,
      form: body.form ?? [],
      notes: body.notes ?? null,
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (!existing.empty) {
      await existing.docs[0].ref.update(data);
      return NextResponse.json({ ok: true, id: existing.docs[0].id, updated: true });
    }

    const ref = await db.collection('standings').add({ ...data, createdAt: FieldValue.serverTimestamp() });
    return NextResponse.json({ ok: true, id: ref.id, created: true });
  } catch (err) {
    console.error('[standings POST]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    await db.collection('standings').doc(id).update({ ...updates, updatedAt: FieldValue.serverTimestamp() });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[standings PATCH]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    await db.collection('standings').doc(id).delete();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[standings DELETE]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
