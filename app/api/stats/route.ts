import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { getStaticCounts } from '@/lib/static-counts';

export async function GET() {
  const { totalCountries, totalFederations, totalAssociations, totalCompetitions } =
    getStaticCounts();

  let clubsImported = 0;
  let stadiumsImported = 0;
  let competitionsImported = 0;
  let verifiedRecords = 0;
  let pendingReviews = 0;
  let healthIndex = 0;
  let countriesMapped = 0;

  try {
    const [clubsSnap, stadiumsSnap, competitionsSnap] = await Promise.all([
      db.collection('reference_clubs').count().get(),
      db.collection('stadiums').count().get(),
      db.collection('competitions').count().get(),
    ]);

    clubsImported = clubsSnap.data().count;
    stadiumsImported = stadiumsSnap.data().count;
    competitionsImported = competitionsSnap.data().count;

    try {
      const [verifiedSnap, pendingSnap] = await Promise.all([
        db.collection('reference_clubs').where('status', '==', 'verified').count().get(),
        db.collection('reference_clubs').where('status', '==', 'needs_review').count().get(),
      ]);
      verifiedRecords = verifiedSnap.data().count;
      pendingReviews = pendingSnap.data().count;
    } catch {
      // clubs may not have status field yet — leave at 0
    }

    healthIndex = clubsImported > 0 ? Math.round((verifiedRecords / clubsImported) * 100) : 0;

    try {
      const clubDocs = await db.collection('reference_clubs').select('countryCode').get();
      const codes = new Set<string>();
      clubDocs.forEach((doc: any) => {
        const code = doc.data().countryCode;
        if (code) codes.add(code);
      });
      countriesMapped = codes.size;
    } catch {
      // non-critical
    }
  } catch {
    // Firestore unavailable — all Firestore fields stay at 0
  }

  return NextResponse.json({
    countries: totalCountries,
    federations: totalFederations,
    associations: totalAssociations,
    competitions: totalCompetitions,
    clubsImported,
    stadiumsImported,
    competitionsImported,
    verifiedRecords,
    pendingReviews,
    healthIndex,
    countriesMapped,
  });
}
