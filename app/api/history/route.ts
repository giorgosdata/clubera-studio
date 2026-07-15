import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function GET() {
  try {
    const snap = await db
      .collection('competitions')
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();

    const items = snap.docs.map((doc: any) => {
      const d = doc.data();
      return {
        id: doc.id,
        name: d.name ?? '',
        association: d.association ?? '',
        country: d.country ?? '',
        countryCode: d.countryCode ?? '',
        season: d.season ?? '',
        totalClubs: d.totalClubs ?? 0,
        totalMatches: d.totalMatches ?? 0,
        createdAt: d.createdAt?.toDate?.()?.toISOString() ?? null,
      };
    });

    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: [] });
  }
}
