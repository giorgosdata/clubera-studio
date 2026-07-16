import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const competitionId = searchParams.get('id');

  if (!competitionId) {
    return NextResponse.json({ clubs: [] });
  }

  try {
    const snap = await db
      .collection('reference_clubs')
      .where('competitions', 'array-contains', competitionId)
      .get();

    const clubs = snap.docs.map((doc: any) => {
      const d = doc.data();
      return {
        cluberaId: doc.id,
        name: d.name ?? '',
        shortName: d.shortName ?? undefined,
        city: d.city ?? undefined,
        stadium: d.stadium ?? undefined,
        stadiumAddress: d.stadiumAddress ?? undefined,
        coordinates: d.coordinates ?? undefined,
        confidence: d.discoveryConfidence ?? 0,
        sources: d.discoverySources ?? [],
        verificationStatus: d.verificationStatus ?? 'unverified',
        logoUrl: d.logoUrl ?? undefined,
        website: d.website ?? undefined,
        socialLinks: d.socialLinks ?? undefined,
        colors: d.colors ?? undefined,
        foundationYear: d.foundationYear ?? undefined,
        email: d.email ?? undefined,
        phone: d.phone ?? undefined,
        president: d.president ?? undefined,
        coach: d.coach ?? undefined,
        academyTeams: d.academyTeams ?? undefined,
        womenTeams: d.womenTeams ?? undefined,
        history: d.history ?? undefined,
        currentCompetition: d.association ?? undefined,
      };
    });

    return NextResponse.json({ clubs });
  } catch {
    return NextResponse.json({ clubs: [] });
  }
}
