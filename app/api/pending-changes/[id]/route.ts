import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

interface PatchBody {
  status: 'approved' | 'rejected';
  reviewNotes?: string;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }

    const body = (await req.json()) as PatchBody;
    const { status, reviewNotes } = body;

    if (status !== 'approved' && status !== 'rejected') {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const docRef = db.collection('pending_changes').doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const data = docSnap.data()!;

    await docRef.update({
      status,
      reviewedAt: FieldValue.serverTimestamp(),
      reviewNotes: reviewNotes ?? null,
    });

    // Write audit log
    await db.collection('audit_log').add({
      action: status,
      entityType: data.entityType ?? 'club',
      entityId: id,
      entityName: data.proposedData?.name ?? null,
      reviewNotes: reviewNotes ?? null,
      timestamp: FieldValue.serverTimestamp(),
    });

    // When approved and entityType is 'club', write Club Passport to clubs collection
    if (status === 'approved' && data.entityType === 'club') {
      const pd = data.proposedData as Record<string, unknown>;
      const season = (pd.season as string) ?? '2024-2025';
      const players = (pd.players as unknown[]) ?? [];
      const coach = (pd.coach as string | null) ?? null;

      const clubPassport: Record<string, unknown> = {
        // Identity
        name: pd.name ?? null,
        fullName: pd.fullName ?? null,
        logoUrl: pd.logoUrl ?? null,
        colors: (pd.colors as string[]) ?? [],

        // Hierarchy
        countryCode: pd.countryCode ?? null,
        country: pd.country ?? null,
        federationId: pd.federationId ?? 'epo',
        federationName: pd.federationName ?? 'ΕΠΟ',
        assocId: pd.assocId ?? null,
        assocName: pd.assocName ?? null,
        competitionId: pd.competitionId ?? null,
        competitionName: pd.competitionName ?? null,

        // Location
        city: pd.city ?? null,
        municipality: pd.municipality ?? null,
        region: pd.region ?? null,
        stadium: pd.stadium ?? null,
        stadiumAddress: pd.stadiumAddress ?? null,
        stadiumCapacity: pd.stadiumCapacity ?? null,

        // Contact
        website: pd.website ?? null,
        phone: pd.phone ?? null,
        email: pd.email ?? null,

        // People
        president: pd.president ?? null,
        owner: pd.owner ?? null,

        // Staff
        staff: {
          coach: pd.coach ?? null,
          assistantCoach: pd.assistantCoach ?? null,
          physio: pd.physio ?? null,
          teamManager: pd.teamManager ?? null,
          boardMembers: (pd.boardMembers as string[]) ?? [],
        },

        // Foundation
        foundationYear: pd.foundationYear ?? null,
        description: pd.description ?? null,

        // GPS
        gps: (pd.lat && pd.lng)
          ? { lat: pd.lat, lng: pd.lng }
          : pd.gps ?? null,

        // Social Media
        socialMedia: {
          instagram: pd.instagram ?? null,
          facebook: pd.facebook ?? null,
          twitter: pd.twitter ?? null,
          youtube: pd.youtube ?? null,
          tiktok: pd.tiktok ?? null,
        },

        // Squads — Club Passport structure
        currentSeason: season,
        squads: {
          men: { season, coach, players },
          women: (pd.womenCoach || (pd.womenPlayers as unknown[])?.length)
            ? { season, coach: pd.womenCoach ?? null, players: (pd.womenPlayers as unknown[]) ?? [] }
            : null,
          academies: (pd.academies as Record<string, unknown>) ?? {},
        },

        // Competition participation
        competitions: pd.competitionId
          ? [{ competitionId: pd.competitionId, competitionName: pd.competitionName, season, gender: pd.gender ?? 'men' }]
          : [],

        // Season History — cumulative log of all participations
        seasonHistory: pd.competitionId
          ? [{
              season,
              competitionId: pd.competitionId,
              competitionName: pd.competitionName,
              assocId: pd.assocId ?? null,
              assocName: pd.assocName ?? null,
              gender: pd.gender ?? 'men',
              approvedAt: new Date().toISOString(),
            }]
          : [],

        // Transfers
        transfers: (pd.transfers as unknown[]) ?? [],

        // Meta
        verificationStatus: 'verified',
        discoveryConfidence: pd.discoveryConfidence ?? null,
        discoverySources: (pd.discoverySources as string[]) ?? [],
        apiFootballId: pd.apiFootballId ?? null,
        referenceClubId: pd.referenceClubId ?? null,
        sourceChangeId: id,

        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      };

      // Flutter-compatible fields (matched to ClubModel + create_club_screen schema)
      const flutterCompat: Record<string, unknown> = {
        venue: pd.stadium ?? null,             // Flutter uses 'venue' for stadium name
        league: pd.competitionName ?? null,    // Flutter uses 'league' for competition name
        category: 'Α΄ Ομάδα',                 // Default to men's first team
        adminUid: null,                        // No club admin assigned from Studio
        inviteCode: null,
        coverUrl: null,
        followers: 0,
        votes: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        played: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        staffUids: [],
      };

      await db.collection('clubs').add({ ...clubPassport, ...flutterCompat });
    }

    return NextResponse.json({ ok: true, id, status });
  } catch (err) {
    console.error('[pending-changes PATCH]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
