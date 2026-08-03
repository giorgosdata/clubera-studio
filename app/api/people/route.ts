import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get('search') ?? '';
  const role = req.nextUrl.searchParams.get('role') ?? '';
  const onlyCurrent = req.nextUrl.searchParams.get('current') === 'true';

  let query = db.collection('people').orderBy('name').limit(200) as FirebaseFirestore.Query;

  const snap = await query.get();
  let people = snap.docs.map((d: FirebaseFirestore.QueryDocumentSnapshot) => ({ id: d.id, ...d.data() })) as Record<string, unknown>[];

  // Filter in-memory (Firestore doesn't support full-text search)
  if (search) {
    const lower = search.toLowerCase();
    people = people.filter((p) => (p.name as string ?? '').toLowerCase().includes(lower));
  }

  if (role) {
    people = people.filter((p) => {
      const roles = (p.roles as Record<string, unknown>[]) ?? [];
      return roles.some((r) => r.role === role && (!onlyCurrent || r.isCurrent));
    });
  } else if (onlyCurrent) {
    people = people.filter((p) => {
      const roles = (p.roles as Record<string, unknown>[]) ?? [];
      return roles.some((r) => r.isCurrent);
    });
  }

  return NextResponse.json({ people });
}

export async function POST(req: NextRequest) {
  const body = await req.json() as {
    name: string;
    nameAlternate?: string;
    photo?: string;
    nationality?: string;
    dateOfBirth?: string;
    notes?: string;
    role?: {
      role: string;
      entityType: string;
      entityId: string;
      entityName: string;
      seasonStart: string;
      seasonEnd: string | null;
    };
  };

  if (!body.name?.trim()) {
    return NextResponse.json({ error: 'Missing name' }, { status: 400 });
  }

  const roles = body.role
    ? [{ ...body.role, isCurrent: body.role.seasonEnd === null }]
    : [];

  const ref = await db.collection('people').add({
    name: body.name.trim(),
    nameAlternate: body.nameAlternate ?? null,
    photo: body.photo ?? null,
    nationality: body.nationality ?? null,
    dateOfBirth: body.dateOfBirth ?? null,
    notes: body.notes ?? null,
    roles,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ id: ref.id, ok: true });
}
