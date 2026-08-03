import { NextRequest, NextResponse } from 'next/server';
import { DiscoveryResult } from '@/lib/types';
import { db } from '@/lib/firebase-admin';

export async function POST(req: NextRequest) {
  try {
    const result: DiscoveryResult = await req.json();
    const { context, clubs, matches, stadiums } = result;
    const batch = db.batch();

    // 1. Competition document
    const competitionId = `${context.countryCode.toLowerCase()}-${context.association.toLowerCase().replace(/\s+/g, '-')}-${context.competition.toLowerCase().replace(/\s+/g, '-')}`;
    const competitionRef = db.collection('competitions').doc(competitionId);
    batch.set(competitionRef, {
      name: context.competition,
      association: context.association,
      federation: context.federation,
      country: context.country,
      countryCode: context.countryCode,
      season: context.season,
      totalClubs: clubs.length,
      totalMatches: matches.length,
      status: 'active',
      createdAt: new Date(),
      source: 'auto-discovery',
    });

    // 2. Club documents
    const clubIds: Record<string, string> = {};
    for (const club of clubs) {
      const clubId = `${context.countryCode.toLowerCase()}-${club.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`;
      clubIds[club.name] = clubId;
      const clubRef = db.collection('reference_clubs').doc(clubId);
      batch.set(clubRef, {
        name: club.name,
        shortName: club.shortName ?? null,
        city: club.city ?? null,
        country: context.country,
        countryCode: context.countryCode,
        association: context.association,
        stadium: club.stadium ?? null,
        stadiumAddress: club.stadiumAddress ?? null,
        coordinates: club.coordinates ?? null,
        competitions: [competitionId],
        discoveryConfidence: club.confidence,
        discoverySources: club.sources,
        verificationStatus: club.verificationStatus ?? 'unverified',
        logoUrl: club.logoUrl ?? null,
        website: club.website ?? null,
        socialLinks: club.socialLinks ?? [],
        colors: club.colors ?? [],
        foundationYear: club.foundationYear ?? null,
        email: club.email ?? null,
        phone: club.phone ?? null,
        president: club.president ?? null,
        coach: club.coach ?? null,
        academyTeams: club.academyTeams ?? [],
        womenTeams: club.womenTeams ?? [],
        history: club.history ?? [],
        createdAt: new Date(),
        source: 'auto-discovery',
      }, { merge: true });
    }

    // 3. Stadium documents
    for (const stadium of stadiums) {
      const stadiumId = stadium.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      const stadiumRef = db.collection('stadiums').doc(stadiumId);
      batch.set(stadiumRef, {
        name: stadium,
        country: context.country,
        countryCode: context.countryCode,
        createdAt: new Date(),
        source: 'auto-discovery',
      }, { merge: true });
    }

    // 4. Match documents
    for (let i = 0; i < matches.length; i++) {
      const match = matches[i];
      const matchRef = db.collection('matches').doc();
      batch.set(matchRef, {
        competitionId,
        homeClubId: clubIds[match.homeTeam] ?? null,
        homeClubName: match.homeTeam,
        awayClubId: clubIds[match.awayTeam] ?? null,
        awayClubName: match.awayTeam,
        round: match.round ?? null,
        scheduledAt: match.date ? new Date(match.date) : null,
        score: match.score ?? null,
        status: match.score ? 'finished' : 'scheduled',
        source: 'auto-discovery',
      });
    }

    await batch.commit();

    // Write activity log
    try {
      const activityRef = db.collection('activity_log').doc();
      await activityRef.set({
        country: context.country,
        countryCode: context.countryCode,
        action: `${clubs.length} clubs imported for ${context.competition}`,
        type: 'added',
        createdAt: new Date(),
        competitionId,
        clubsCount: clubs.length,
      });
    } catch (e) {
      // non-critical, don't fail the import
    }

    return NextResponse.json({
      success: true,
      competitionId,
      clubsImported: clubs.length,
      matchesImported: matches.length,
      stadiumsImported: stadiums.length,
    });
  } catch (err) {
    console.error('Import error:', err);
    return NextResponse.json({ error: 'Import failed' }, { status: 500 });
  }
}
