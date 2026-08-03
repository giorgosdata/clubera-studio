import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const doc = await db.collection('reference_clubs').doc(id).get();
  if (!doc.exists) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const clubData = doc.data() as Record<string, unknown>;
  const club = { id: doc.id, ...clubData };

  const apiKey = process.env.API_FOOTBALL_KEY;
  if (apiKey) {
    try {
      const name = (clubData.name as string) ?? '';
      const country = (clubData.country as string) ?? '';
      const searchRes = await fetch(
        `https://v3.football.api-sports.io/teams?search=${encodeURIComponent(name)}`,
        { headers: { 'x-apisports-key': apiKey }, next: { revalidate: 3600 } }
      );
      const searchData = await searchRes.json();
      const teams: { team: Record<string, unknown>; venue: Record<string, unknown> }[] =
        searchData.response ?? [];
      const match =
        teams.find((t) => String(t.team?.country ?? '').toLowerCase() === country.toLowerCase()) ??
        teams[0];

      if (match) {
        const teamId = match.team.id as number;
        const squadRes = await fetch(
          `https://v3.football.api-sports.io/players/squads?team=${teamId}`,
          { headers: { 'x-apisports-key': apiKey }, next: { revalidate: 3600 } }
        );
        const squadData = await squadRes.json();
        const players: Record<string, unknown>[] =
          squadData.response?.[0]?.players ?? [];
        return NextResponse.json({
          club,
          apiFootball: { team: match.team, venue: match.venue, players },
        });
      }
    } catch {
      // api-football is optional enrichment; don't fail the request
    }
  }

  return NextResponse.json({ club });
}
