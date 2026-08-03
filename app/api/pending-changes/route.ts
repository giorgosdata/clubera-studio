import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

// Levenshtein similarity 0-1
function similarity(a: string, b: string): number {
  const s1 = a.toLowerCase().trim();
  const s2 = b.toLowerCase().trim();
  if (s1 === s2) return 1;
  const len = Math.max(s1.length, s2.length);
  if (len === 0) return 1;
  const dp: number[][] = Array.from({ length: s1.length + 1 }, (_, i) =>
    Array.from({ length: s2.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= s1.length; i++) {
    for (let j = 1; j <= s2.length; j++) {
      dp[i][j] = s1[i - 1] === s2[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return 1 - dp[s1.length][s2.length] / len;
}

export interface PendingChange {
  id: string;
  entityType: string;
  entityId: string | null;
  changeType: string;
  proposedData: {
    name: string;
    countryCode: string;
    country: string;
    assocId: string;
    assocName: string;
    competitionId: string;
    competitionName: string;
    season: string;
    gender: string;
    city: string | null;
    stadium: string | null;
    logoUrl: string | null;
    website: string | null;
  };
  source: string;
  sourceUrl: string;
  collectedAt: string;
  confidence: number;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNotes: string | null;
  createdAt: string;
}

export async function GET(req: NextRequest) {
  try {
    const status = req.nextUrl.searchParams.get('status');

    let query = db
      .collection('pending_changes')
      .orderBy('createdAt', 'desc')
      .limit(100);

    if (status === 'pending' || status === 'approved' || status === 'rejected') {
      query = db
        .collection('pending_changes')
        .where('status', '==', status)
        .orderBy('createdAt', 'desc')
        .limit(100);
    }

    const snapshot = await query.get();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items: PendingChange[] = snapshot.docs.map((doc: any) => {
      const data = doc.data();

      const toIso = (val: unknown): string => {
        if (!val) return new Date().toISOString();
        if (typeof (val as { toDate?: () => Date }).toDate === 'function') {
          return (val as { toDate: () => Date }).toDate().toISOString();
        }
        return String(val);
      };

      return {
        id: doc.id,
        entityType: data.entityType ?? 'club',
        entityId: data.entityId ?? null,
        changeType: data.changeType ?? 'create',
        proposedData: data.proposedData ?? {},
        source: data.source ?? '',
        sourceUrl: data.sourceUrl ?? '',
        collectedAt: toIso(data.collectedAt),
        confidence: data.confidence ?? 0,
        status: data.status ?? 'pending',
        reviewedBy: data.reviewedBy ?? null,
        reviewedAt: data.reviewedAt ? toIso(data.reviewedAt) : null,
        reviewNotes: data.reviewNotes ?? null,
        createdAt: toIso(data.createdAt),
      };
    });

    const counts = {
      pending: items.filter((i) => i.status === 'pending').length,
      approved: items.filter((i) => i.status === 'approved').length,
      rejected: items.filter((i) => i.status === 'rejected').length,
    };

    return NextResponse.json({ items, counts });
  } catch (err) {
    console.error('[pending-changes GET]', err);
    return NextResponse.json({ items: [], counts: { pending: 0, approved: 0, rejected: 0 } });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { proposedData, entityType = 'club', source, sourceUrl, confidence = 0.5 } = body;

    if (!proposedData?.name) {
      return NextResponse.json({ error: 'Missing proposedData.name' }, { status: 400 });
    }

    const clubName = proposedData.name as string;
    const assocId = proposedData.assocId as string | undefined;

    // ── Duplicate Detection ──
    const [existingClubs, existingPending] = await Promise.all([
      db.collection('clubs')
        .where('country', '==', proposedData.country ?? '')
        .limit(300)
        .get(),
      db.collection('pending_changes')
        .where('status', '==', 'pending')
        .limit(300)
        .get(),
    ]);

    const potentialDuplicates: { id: string; name: string; source: string; score: number }[] = [];

    for (const doc of existingClubs.docs) {
      const name = doc.data().name as string ?? '';
      const score = similarity(clubName, name);
      if (score >= 0.8) {
        potentialDuplicates.push({ id: doc.id, name, source: 'clubs', score: Math.round(score * 100) });
      }
    }
    for (const doc of existingPending.docs) {
      const name = doc.data().proposedData?.name as string ?? '';
      const score = similarity(clubName, name);
      if (score >= 0.8 && doc.id !== body.id) {
        potentialDuplicates.push({ id: doc.id, name, source: 'pending', score: Math.round(score * 100) });
      }
    }

    const isDuplicate = potentialDuplicates.length > 0;

    const ref = await db.collection('pending_changes').add({
      entityType,
      entityId: null,
      changeType: 'create',
      proposedData,
      source: source ?? 'manual',
      sourceUrl: sourceUrl ?? null,
      collectedAt: FieldValue.serverTimestamp(),
      confidence,
      status: 'pending',
      reviewedBy: null,
      reviewedAt: null,
      reviewNotes: null,
      createdAt: FieldValue.serverTimestamp(),
      // Duplicate detection results
      potentialDuplicates: isDuplicate ? potentialDuplicates : [],
      duplicateFlag: isDuplicate,
    });

    return NextResponse.json({
      ok: true,
      id: ref.id,
      duplicateFlag: isDuplicate,
      potentialDuplicates,
    });
  } catch (err) {
    console.error('[pending-changes POST]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
