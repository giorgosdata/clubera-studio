import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { ASSOCIATIONS_ALL } from '@/lib/associations';
import { COMPETITIONS_ALL } from '@/lib/competitions';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code')?.toUpperCase() ?? '';

  if (!code) {
    return NextResponse.json({ error: 'Missing ?code= parameter' }, { status: 400 });
  }

  // Static counts
  const countryAssociations = ASSOCIATIONS_ALL[code] ?? [];
  const totalAssociations = countryAssociations.length;
  const totalCompetitions = countryAssociations.reduce((sum, assoc) => {
    return sum + (COMPETITIONS_ALL[assoc.id]?.length ?? 0);
  }, 0);

  let clubsCount = 0;
  let stadiumsCount = 0;
  let competitionsCount = 0;
  let verifiedCount = 0;
  let pendingCount = 0;

  try {
    const [clubsSnap, stadiumsSnap, competitionsSnap] = await Promise.all([
      db.collection('reference_clubs').where('countryCode', '==', code).count().get(),
      db.collection('stadiums').where('countryCode', '==', code).count().get(),
      db.collection('competitions').where('countryCode', '==', code).count().get(),
    ]);

    clubsCount = clubsSnap.data().count;
    stadiumsCount = stadiumsSnap.data().count;
    competitionsCount = competitionsSnap.data().count;

    try {
      const [verifiedSnap, pendingSnap] = await Promise.all([
        db
          .collection('reference_clubs')
          .where('countryCode', '==', code)
          .where('status', '==', 'verified')
          .count()
          .get(),
        db
          .collection('reference_clubs')
          .where('countryCode', '==', code)
          .where('status', '==', 'needs_review')
          .count()
          .get(),
      ]);
      verifiedCount = verifiedSnap.data().count;
      pendingCount = pendingSnap.data().count;
    } catch {
      // status field may not exist yet
    }
  } catch {
    // Firestore unavailable — all counts stay at 0
  }

  const healthScore = clubsCount > 0 ? Math.round((verifiedCount / clubsCount) * 100) : 0;

  return NextResponse.json({
    countryCode: code,
    clubsCount,
    stadiumsCount,
    competitionsCount,
    verifiedCount,
    pendingCount,
    totalAssociations,
    totalCompetitions,
    healthScore,
  });
}
