import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function GET() {
  try {
    const snapshot = await db.collection('reference_clubs').select('countryCode').limit(1000).get();

    const codes = new Set<string>();
    snapshot.forEach((doc: any) => {
      const code = doc.data().countryCode;
      if (code) codes.add(code);
    });

    return NextResponse.json({ countriesWithData: Array.from(codes) });
  } catch {
    return NextResponse.json({ countriesWithData: [] });
  }
}
