import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

// Vercel Cron: runs every Monday at 03:00 UTC
// Configure in vercel.json: { "crons": [{ "path": "/api/cron/crawl", "schedule": "0 3 * * 1" }] }
export async function GET(req: NextRequest) {
  // Vercel cron requests include Authorization header with CRON_SECRET
  const authHeader = req.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://clubera-studio.vercel.app';
  const results: Array<{ source: string; status: string; clubsFound?: number }> = [];

  try {
    // Load active sources from Firestore
    const sourcesSnap = await db.collection('sources')
      .where('status', '==', 'active')
      .limit(10)
      .get();

    if (sourcesSnap.empty) {
      return NextResponse.json({ ok: true, message: 'No active sources to crawl', results: [] });
    }

    for (const sourceDoc of sourcesSnap.docs) {
      const s = sourceDoc.data();
      if (!s.country || !s.association || !s.competition) continue;

      try {
        const discoverPayload = {
          country: s.country,
          countryCode: s.countryCode ?? '',
          federation: s.federation ?? '',
          association: s.association,
          competition: s.competition,
          season: s.season ?? '2024-25',
          sourceUrl: s.url ?? null,
        };

        const res = await fetch(`${baseUrl}/api/discover`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(discoverPayload),
        });

        const clubsFound = res.ok ? ((await res.json())?.clubs?.length ?? 0) : 0;
        const status = res.ok ? 'ok' : `error:${res.status}`;

        await sourceDoc.ref.update({
          lastCrawled: FieldValue.serverTimestamp(),
          lastCrawlStatus: status,
          lastClubsFound: clubsFound,
        });

        results.push({ source: s.name ?? sourceDoc.id, status, clubsFound });
      } catch (err) {
        results.push({ source: s.name ?? sourceDoc.id, status: 'exception' });
        console.error('[cron crawl] source error', sourceDoc.id, err);
      }
    }

    // Log cron run
    await db.collection('cron_log').add({
      type: 'crawl',
      sourcesProcessed: results.length,
      results,
      runAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true, sourcesProcessed: results.length, results });
  } catch (err) {
    console.error('[cron crawl]', err);
    return NextResponse.json({ error: 'Cron failed' }, { status: 500 });
  }
}
