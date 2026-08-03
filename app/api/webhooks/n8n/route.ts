import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

// n8n calls this endpoint to trigger a crawl job.
// Secure with a shared secret stored as N8N_WEBHOOK_SECRET in Vercel env.
export async function POST(req: NextRequest) {
  try {
    const secret = req.nextUrl.searchParams.get('secret') ?? req.headers.get('x-webhook-secret');
    if (process.env.N8N_WEBHOOK_SECRET && secret !== process.env.N8N_WEBHOOK_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { country, countryCode, association, competition, season, sourceUrl } = body;

    if (!country || !association || !competition) {
      return NextResponse.json({ error: 'country, association, competition are required' }, { status: 400 });
    }

    // Enqueue a crawl job in Firestore
    const jobRef = await db.collection('crawl_jobs').add({
      country: country ?? null,
      countryCode: countryCode ?? null,
      association: association ?? null,
      competition: competition ?? null,
      season: season ?? '2024-25',
      sourceUrl: sourceUrl ?? null,
      status: 'queued',
      triggeredBy: 'n8n',
      createdAt: FieldValue.serverTimestamp(),
    });

    // Immediately trigger discovery via internal call
    const discoverPayload = {
      country: country ?? '',
      countryCode: countryCode ?? '',
      federation: '',
      association: association ?? '',
      competition: competition ?? '',
      season: season ?? '2024-25',
    };

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://clubera-studio.vercel.app';
    const discoverRes = await fetch(`${baseUrl}/api/discover`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(discoverPayload),
    });

    let discoveryResult = null;
    if (discoverRes.ok) {
      discoveryResult = await discoverRes.json();
      await db.collection('crawl_jobs').doc(jobRef.id).update({
        status: 'completed',
        clubsFound: discoveryResult?.clubs?.length ?? 0,
        completedAt: FieldValue.serverTimestamp(),
      });
    } else {
      await db.collection('crawl_jobs').doc(jobRef.id).update({
        status: 'failed',
        error: `Discovery returned ${discoverRes.status}`,
        completedAt: FieldValue.serverTimestamp(),
      });
    }

    return NextResponse.json({
      ok: true,
      jobId: jobRef.id,
      clubsFound: discoveryResult?.clubs?.length ?? 0,
    });
  } catch (err) {
    console.error('[n8n webhook]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// n8n can also poll job status via GET
export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret') ?? req.headers.get('x-webhook-secret');
  if (process.env.N8N_WEBHOOK_SECRET && secret !== process.env.N8N_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const jobId = req.nextUrl.searchParams.get('jobId');
  if (jobId) {
    const doc = await db.collection('crawl_jobs').doc(jobId).get();
    if (!doc.exists) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    return NextResponse.json({ job: { id: doc.id, ...doc.data() } });
  }

  // List recent jobs
  const snap = await db.collection('crawl_jobs').orderBy('createdAt', 'desc').limit(20).get();
  const jobs = snap.docs.map((d: FirebaseFirestore.QueryDocumentSnapshot) => ({ id: d.id, ...d.data() }));
  return NextResponse.json({ jobs });
}
