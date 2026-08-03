import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

export type EventType = 'goal' | 'own_goal' | 'penalty' | 'yellow_card' | 'red_card' | 'yellow_red_card' | 'assist' | 'substitution';

export interface MatchEvent {
  id: string;
  type: EventType;
  playerName: string;
  playerId?: string | null;
  minute: number;
  team: 'home' | 'away';
  notes?: string | null;
  createdAt: string;
}

const eventsRef = (matchId: string) =>
  db.collection('matches').doc(matchId).collection('events');

export async function GET(req: NextRequest) {
  const matchId = req.nextUrl.searchParams.get('matchId');
  if (!matchId) return NextResponse.json({ events: [] });

  try {
    const snap = await eventsRef(matchId).orderBy('minute', 'asc').get();
    const events: MatchEvent[] = snap.docs.map((doc: FirebaseFirestore.QueryDocumentSnapshot) => {
      const d = doc.data();
      return {
        id: doc.id,
        type: d.type as EventType,
        playerName: d.playerName ?? '',
        playerId: d.playerId ?? null,
        minute: d.minute ?? 0,
        team: d.team as 'home' | 'away',
        notes: d.notes ?? null,
        createdAt: d.createdAt?.toDate?.()?.toISOString() ?? '',
      };
    });
    return NextResponse.json({ events });
  } catch (err) {
    console.error('[match-events GET]', err);
    return NextResponse.json({ events: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { matchId, type, playerName, playerId, minute, team, notes } = await req.json();
    if (!matchId || !type || !playerName || minute === undefined || !team) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    const ref = await eventsRef(matchId).add({
      type,
      playerName,
      playerId: playerId ?? null,
      minute: Number(minute),
      team,
      notes: notes ?? null,
      createdAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ id: ref.id, ok: true });
  } catch (err) {
    console.error('[match-events POST]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const matchId = req.nextUrl.searchParams.get('matchId');
  const eventId = req.nextUrl.searchParams.get('id');
  if (!matchId || !eventId) return NextResponse.json({ error: 'Missing params' }, { status: 400 });

  try {
    await eventsRef(matchId).doc(eventId).delete();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[match-events DELETE]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
