import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

export interface OfficialSource {
  id: string;
  name: string;
  url: string;
  country: string;
  countryCode: string;
  association?: string | null;
  competition?: string | null;
  season?: string | null;
  federation?: string | null;
  type: 'official' | 'semi-official' | 'news' | 'other';
  reliability: number;
  status: 'active' | 'inactive' | 'error';
  lastCrawled?: string | null;
  lastCrawlStatus?: string | null;
  lastClubsFound?: number | null;
  crawlFrequency: 'daily' | 'weekly' | 'monthly';
  notes?: string | null;
  createdAt: string;
}

// GET ?mode=sources → official sources list
// GET (default) → clubs with their discovery sources (legacy)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('mode');
  const countryCode = searchParams.get('countryCode');

  if (mode === 'sources') {
    try {
      let q = db.collection('sources').orderBy('createdAt', 'desc') as FirebaseFirestore.Query;
      if (countryCode) q = q.where('countryCode', '==', countryCode);
      const snap = await q.limit(200).get();
      const sources: OfficialSource[] = snap.docs.map((doc: FirebaseFirestore.QueryDocumentSnapshot) => {
        const d = doc.data();
        return {
          id: doc.id,
          name: d.name ?? '',
          url: d.url ?? '',
          country: d.country ?? '',
          countryCode: d.countryCode ?? '',
          association: d.association ?? null,
          competition: d.competition ?? null,
          season: d.season ?? null,
          federation: d.federation ?? null,
          type: d.type ?? 'official',
          reliability: d.reliability ?? 80,
          status: d.status ?? 'active',
          lastCrawled: d.lastCrawled?.toDate?.()?.toISOString() ?? null,
          lastCrawlStatus: d.lastCrawlStatus ?? null,
          lastClubsFound: d.lastClubsFound ?? null,
          crawlFrequency: d.crawlFrequency ?? 'weekly',
          notes: d.notes ?? null,
          createdAt: d.createdAt?.toDate?.()?.toISOString() ?? '',
        };
      });
      return NextResponse.json({ sources, total: sources.length });
    } catch (err) {
      console.error('[source-registry GET sources]', err);
      return NextResponse.json({ sources: [], total: 0 });
    }
  }

  // Legacy: clubs with discovery sources
  try {
    let query = db.collection('clubs').orderBy('createdAt', 'desc') as FirebaseFirestore.Query;
    if (countryCode) query = query.where('countryCode', '==', countryCode);

    const snap = await query.limit(200).get();
    const entries = snap.docs.map((doc: FirebaseFirestore.QueryDocumentSnapshot) => {
      const d = doc.data();
      return {
        id: doc.id,
        name: d.name ?? null,
        countryCode: d.countryCode ?? null,
        country: d.country ?? null,
        assocName: d.assocName ?? null,
        competitionName: d.competitionName ?? null,
        verificationStatus: d.verificationStatus ?? 'unverified',
        discoveryConfidence: d.discoveryConfidence ?? null,
        discoverySources: d.discoverySources ?? [],
        apiFootballId: d.apiFootballId ?? null,
        createdAt: d.createdAt?.toDate?.()?.toISOString() ?? null,
      };
    });

    const sourceCounts: Record<string, number> = {};
    for (const e of entries) {
      for (const src of (e.discoverySources as string[])) {
        sourceCounts[src] = (sourceCounts[src] ?? 0) + 1;
      }
    }
    return NextResponse.json({ entries, sourceCounts, total: entries.length });
  } catch (err) {
    console.error('[source-registry GET]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, url, country, countryCode, association, competition, season, federation, type, reliability, status, crawlFrequency, notes } = body;

    if (!name || !url || !country || !countryCode) {
      return NextResponse.json({ error: 'name, url, country, countryCode are required' }, { status: 400 });
    }

    const ref = await db.collection('sources').add({
      name,
      url,
      country,
      countryCode,
      association: association ?? null,
      competition: competition ?? null,
      season: season ?? null,
      federation: federation ?? null,
      type: type ?? 'official',
      reliability: reliability ?? 80,
      status: status ?? 'active',
      crawlFrequency: crawlFrequency ?? 'weekly',
      notes: notes ?? null,
      lastCrawled: null,
      lastCrawlStatus: null,
      lastClubsFound: null,
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ id: ref.id, ok: true });
  } catch (err) {
    console.error('[source-registry POST]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

    const allowed = ['name', 'url', 'association', 'competition', 'season', 'type', 'reliability', 'status', 'crawlFrequency', 'notes'];
    const patch: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
    for (const k of allowed) {
      if (k in updates) patch[k] = updates[k];
    }

    await db.collection('sources').doc(id).update(patch);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[source-registry PATCH]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  try {
    await db.collection('sources').doc(id).delete();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[source-registry DELETE]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
