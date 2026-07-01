import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

interface ActivityItem {
  id: string;
  country: string;
  countryCode: string;
  action: string;
  type: 'added' | 'verified' | 'warning' | 'error';
  createdAt: string;
}

export async function GET() {
  try {
    const snapshot = await db
      .collection('activity_log')
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();

    if (snapshot.empty) {
      return NextResponse.json({ items: [] });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items: ActivityItem[] = snapshot.docs.map((doc: any) => {
      const data = doc.data();
      const createdAt =
        data.createdAt?.toDate?.()?.toISOString?.() ??
        (data.createdAt instanceof Date ? data.createdAt.toISOString() : String(data.createdAt));

      return {
        id: doc.id,
        country: data.country ?? '',
        countryCode: data.countryCode ?? '',
        action: data.action ?? '',
        type: data.type ?? 'added',
        createdAt,
      };
    });

    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: [] });
  }
}
