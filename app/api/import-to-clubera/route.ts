import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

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

async function fetchApiFootball(path: string, apiKey: string) {
  const res = await fetch(`https://v3.football.api-sports.io${path}`, {
    headers: { 'x-apisports-key': apiKey },
  });
  if (!res.ok) return null;
  return res.json();
}

async function enrichWithApiFootball(name: string, country: string, apiKey: string) {
  const result = { players: [] as unknown[], coach: null as string | null, stadiumCapacity: null as number | null, logoUrl: null as string | null, apiFootballId: null as number | null };
  try {
    const searchData = await fetchApiFootball(`/teams?search=${encodeURIComponent(name)}`, apiKey);
    const teams: { team: Record<string, unknown>; venue: Record<string, unknown> }[] = searchData?.response ?? [];
    const match = teams.find((t) => String(t.team?.country ?? '').toLowerCase() === country.toLowerCase()) ?? teams[0];
    if (!match) return result;

    result.apiFootballId = match.team.id as number;
    result.logoUrl = (match.team.logo as string) ?? null;
    result.stadiumCapacity = (match.venue?.capacity as number) ?? null;

    const squadData = await fetchApiFootball(`/players/squads?team=${result.apiFootballId}`, apiKey);
    result.players = squadData?.response?.[0]?.players ?? [];

    const coachData = await fetchApiFootball(`/coachs?team=${result.apiFootballId}`, apiKey);
    result.coach = (coachData?.response?.[0]?.name as string) ?? null;
  } catch { /* non-critical */ }
  return result;
}

// Check duplicates by name + countryCode
async function checkExists(name: string, countryCode: string, referenceClubId?: string) {
  // Check pending_changes by referenceClubId
  if (referenceClubId) {
    const s = await db.collection('pending_changes').where('proposedData.referenceClubId', '==', referenceClubId).limit(1).get();
    if (!s.empty) return { exists: true, status: s.docs[0].data().status as string, where: 'review_queue' };
  }

  // Check pending_changes by name + countryCode
  const byName = await db.collection('pending_changes')
    .where('proposedData.name', '==', name)
    .where('proposedData.countryCode', '==', countryCode)
    .limit(1).get();
  if (!byName.empty) return { exists: true, status: byName.docs[0].data().status as string, where: 'review_queue' };

  // Check clubs collection
  const inClubs = await db.collection('clubs')
    .where('name', '==', name)
    .where('countryCode', '==', countryCode)
    .limit(1).get();
  if (!inClubs.empty) return { exists: true, status: 'approved', where: 'clubera' };

  return null;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { referenceClubId, discoveredClub, context } = body as {
    referenceClubId?: string;
    discoveredClub?: Record<string, unknown>;
    context?: Record<string, unknown>;
  };

  if (!referenceClubId && !discoveredClub) {
    return NextResponse.json({ error: 'Missing referenceClubId or discoveredClub' }, { status: 400 });
  }

  // Resolve base data
  let ref: Record<string, unknown> = {};
  if (referenceClubId) {
    const refDoc = await db.collection('reference_clubs').doc(referenceClubId).get();
    if (!refDoc.exists) return NextResponse.json({ error: 'Club not found' }, { status: 404 });
    ref = refDoc.data() as Record<string, unknown>;
  } else if (discoveredClub) {
    ref = discoveredClub;
  }

  const name = (ref.name as string) ?? '';
  const countryCode = (ref.countryCode as string) ?? '';

  // Duplicate check
  const duplicate = await checkExists(name, countryCode, referenceClubId);
  if (duplicate) {
    const where = duplicate.where === 'clubera' ? 'Clubera (εγκεκριμένη)' : `Review Queue (${duplicate.status})`;
    return NextResponse.json({
      exists: true,
      status: duplicate.status,
      message: `Υπάρχει ήδη στο ${where}`,
    });
  }

  // Enrich with api-football
  const apiKey = process.env.API_FOOTBALL_KEY;
  const enriched = apiKey ? await enrichWithApiFootball(name, (ref.country as string) ?? '', apiKey) : {
    players: [], coach: null, stadiumCapacity: null, logoUrl: null, apiFootballId: null
  };

  // Build proposed data
  const proposedData: Record<string, unknown> = {
    referenceClubId: referenceClubId ?? null,
    name,
    fullName: ref.fullName ?? null,
    city: ref.city ?? null,
    country: ref.country ?? null,
    countryCode,
    assocId: ref.association ?? ref.assocId ?? null,
    assocName: ref.assocName ?? context?.association ?? null,
    competitionId: ref.competitionId ?? context?.competitionId ?? null,
    competitionName: ref.currentCompetition ?? context?.competition ?? null,
    season: context?.season ?? '2024-2025',
    gender: 'men',
    logoUrl: (ref.logoUrl as string | null) ?? enriched.logoUrl,
    website: ref.website ?? null,
    phone: ref.phone ?? null,
    foundationYear: ref.foundationYear ?? null,
    colors: ref.colors ?? [],
    stadium: ref.stadium ?? null,
    stadiumAddress: ref.stadiumAddress ?? null,
    stadiumCapacity: enriched.stadiumCapacity,
    president: ref.president ?? null,
    coach: (ref.coach as string | null) ?? enriched.coach,
    owner: null,
    players: enriched.players,
    transfers: [],
    description: null,
    competitions: ref.competitions ?? [],
    discoveryConfidence: ref.confidence ?? ref.discoveryConfidence ?? 0.85,
    discoverySources: ref.sources ?? ref.discoverySources ?? [],
    apiFootballId: enriched.apiFootballId,
    verificationStatus: 'pending',
  };

  // Fuzzy duplicate detection
  const country = proposedData.country as string ?? '';
  const [clubsSnap, pendingSnap] = await Promise.all([
    db.collection('clubs').where('country', '==', country).limit(300).get(),
    db.collection('pending_changes').where('status', '==', 'pending').limit(300).get(),
  ]);
  const potentialDuplicates: { id: string; name: string; source: string; score: number }[] = [];
  for (const doc of clubsSnap.docs) {
    const docName = doc.data().name as string ?? '';
    const score = similarity(name, docName);
    if (score >= 0.8) potentialDuplicates.push({ id: doc.id, name: docName, source: 'clubs', score: Math.round(score * 100) });
  }
  for (const doc of pendingSnap.docs) {
    const docName = doc.data().proposedData?.name as string ?? '';
    const score = similarity(name, docName);
    if (score >= 0.8) potentialDuplicates.push({ id: doc.id, name: docName, source: 'pending', score: Math.round(score * 100) });
  }
  const duplicateFlag = potentialDuplicates.length > 0;

  await db.collection('pending_changes').add({
    entityType: 'club',
    entityId: null,
    changeType: 'create',
    proposedData,
    source: referenceClubId ? 'reference-import' : 'ai-discovery',
    sourceUrl: null,
    collectedAt: new Date(),
    confidence: (proposedData.discoveryConfidence as number) ?? 0.85,
    status: 'pending',
    reviewedBy: null,
    reviewedAt: null,
    reviewNotes: null,
    createdAt: new Date(),
    duplicateFlag,
    potentialDuplicates: duplicateFlag ? potentialDuplicates : [],
  });

  return NextResponse.json({
    success: true,
    message: 'Η ομάδα προστέθηκε στην ουρά αναθεώρησης.',
    playersFound: enriched.players.length,
    coachFound: !!enriched.coach,
    duplicateFlag,
    potentialDuplicates: duplicateFlag ? potentialDuplicates : [],
  });
}

// GET — bulk check: ?names=Club1|Club2&countryCode=GR
export async function GET(req: NextRequest) {
  const names = req.nextUrl.searchParams.get('names')?.split('|') ?? [];
  const countryCode = req.nextUrl.searchParams.get('countryCode') ?? '';
  if (!names.length || !countryCode) return NextResponse.json({});

  const result: Record<string, string | null> = {};
  for (const name of names) {
    const dup = await checkExists(name, countryCode);
    result[name] = dup ? dup.status : null;
  }
  return NextResponse.json(result);
}
