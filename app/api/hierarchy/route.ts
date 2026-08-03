import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

interface ClubSummary {
  id: string;
  name: string;
  city: string | null;
  logoUrl: string | null;
  status: string;
  confidence: number;
}

interface Competition {
  id: string;
  name: string;
  season: string;
  division: string | null;
  gender: string;
  clubs: ClubSummary[];
}

interface Association {
  id: string;
  name: string;
  region: string | null;
  competitions: Competition[];
}

interface Federation {
  id: string;
  name: string;
  associations: Association[];
}

export async function GET(req: NextRequest) {
  const countryCode = req.nextUrl.searchParams.get('countryCode') ?? 'GR';

  const assocSnap = await db.collection('associations')
    .where('countryCode', '==', countryCode)
    .get();

  if (assocSnap.empty) {
    return NextResponse.json({ countryCode, country: countryCode, federations: [] });
  }

  const federations: Record<string, Federation> = {};

  for (const assocDoc of assocSnap.docs) {
    const assoc = assocDoc.data();
    const fedId = (assoc.federationId as string) ?? 'unknown';
    const fedName = (assoc.federationName as string) ?? (assoc.federation as string) ?? 'Unknown';

    if (!federations[fedId]) {
      federations[fedId] = { id: fedId, name: fedName, associations: [] };
    }

    const [compSnap, pendingSnap] = await Promise.all([
      db.collection('competitions').where('assocId', '==', assocDoc.id).get(),
      db.collection('pending_changes')
        .where('proposedData.assocId', '==', assocDoc.id)
        .limit(300)
        .get(),
    ]);

    const competitions: Competition[] = compSnap.docs.map((compDoc: FirebaseFirestore.QueryDocumentSnapshot) => {
      const comp = compDoc.data();
      const clubs: ClubSummary[] = pendingSnap.docs
        .filter((pc: FirebaseFirestore.QueryDocumentSnapshot) => pc.data().proposedData?.competitionId === compDoc.id)
        .map((pc: FirebaseFirestore.QueryDocumentSnapshot) => {
          const pd = pc.data().proposedData as Record<string, unknown>;
          return {
            id: pc.id,
            name: (pd.name as string) ?? '—',
            city: (pd.city as string | null) ?? null,
            logoUrl: (pd.logoUrl as string | null) ?? null,
            status: pc.data().status as string,
            confidence: (pc.data().confidence as number) ?? 0,
          };
        });
      return {
        id: compDoc.id,
        name: (comp.name as string) ?? compDoc.id,
        season: (comp.season as string) ?? '—',
        division: (comp.division as string | null) ?? null,
        gender: (comp.gender as string) ?? 'men',
        clubs,
      };
    });

    // Sort competitions by name
    competitions.sort((a, b) => a.name.localeCompare(b.name, 'el'));

    federations[fedId].associations.push({
      id: assocDoc.id,
      name: (assoc.name as string) ?? assocDoc.id,
      region: (assoc.region as string | null) ?? null,
      competitions,
    });
  }

  return NextResponse.json({
    countryCode,
    country: (assocSnap.docs[0]?.data().country as string) ?? countryCode,
    federations: Object.values(federations),
  });
}
