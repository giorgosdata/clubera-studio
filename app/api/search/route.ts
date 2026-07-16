import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

interface SearchResult {
  id: string;
  type: 'club' | 'competition' | 'association';
  name: string;
  country: string;
  countryCode: string;
  status: string;
}

// Firestore prefix-range search: append high-value Unicode sentinel so the
// range [q, q + SENTINEL] matches every string that starts with q.
const SENTINEL = '';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim() ?? '';
  const type = searchParams.get('type') ?? 'all';

  if (!q) {
    return NextResponse.json({ results: [], total: 0 });
  }

  const results: SearchResult[] = [];

  try {
    const searches: Promise<void>[] = [];

    if (type === 'all' || type === 'club') {
      searches.push(
        db
          .collection('reference_clubs')
          .where('name', '>=', q)
          .where('name', '<=', q + SENTINEL)
          .limit(10)
          .get()
          .then((snap: any) => {
            snap.forEach((doc: any) => {
              const data = doc.data();
              results.push({
                id: doc.id,
                type: 'club',
                name: data.name ?? '',
                country: data.country ?? '',
                countryCode: data.countryCode ?? '',
                status: data.status ?? 'active',
              });
            });
          })
          .catch(() => {
            // ignore per-collection errors
          })
      );
    }

    if (type === 'all' || type === 'competition') {
      searches.push(
        db
          .collection('competitions')
          .where('name', '>=', q)
          .where('name', '<=', q + SENTINEL)
          .limit(10)
          .get()
          .then((snap: any) => {
            snap.forEach((doc: any) => {
              const data = doc.data();
              results.push({
                id: doc.id,
                type: 'competition',
                name: data.name ?? '',
                country: data.country ?? '',
                countryCode: data.countryCode ?? '',
                status: data.status ?? 'active',
              });
            });
          })
          .catch(() => {
            // ignore per-collection errors
          })
      );
    }

    await Promise.all(searches);
  } catch {
    return NextResponse.json({ results: [], total: 0 });
  }

  // Deduplicate by id and cap at 20
  const seen = new Set<string>();
  const deduped = results.filter((r) => {
    if (seen.has(r.id)) return false;
    seen.add(r.id);
    return true;
  });

  const trimmed = deduped.slice(0, 20);

  return NextResponse.json({ results: trimmed, total: trimmed.length });
}
