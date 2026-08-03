import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  const source = req.nextUrl.searchParams.get('source') ?? 'pending';

  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  try {
    let data: Record<string, unknown>;

    if (source === 'clubs') {
      const doc = await db.collection('clubs').doc(id).get();
      if (!doc.exists) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      data = { id: doc.id, cluberaId: doc.id, ...doc.data()! };
    } else {
      const doc = await db.collection('pending_changes').doc(id).get();
      if (!doc.exists) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      const docData = doc.data()!;
      const pd = (docData.proposedData ?? {}) as Record<string, unknown>;
      data = {
        id: doc.id,
        cluberaId: docData.cluberaId ?? null,
        ...pd,
        pendingStatus: docData.status,
        confidence: docData.confidence,
        source: docData.source,
        createdAt: docData.createdAt,
      };
    }

    // Normalize: if flat players → nest into squads structure
    if (data.players && !data.squads) {
      const season = (data.currentSeason as string) ?? (data.season as string) ?? '2024-2025';
      data = {
        ...data,
        currentSeason: season,
        squads: {
          men: {
            season,
            coach: data.coach ?? null,
            players: data.players ?? [],
          },
          women: null,
          academies: {},
        },
      };
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('[club-passport GET]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
