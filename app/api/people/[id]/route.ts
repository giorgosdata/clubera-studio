import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const doc = await db.collection('people').doc(id).get();
  if (!doc.exists) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ id: doc.id, ...doc.data() });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json() as {
    // Person field update
    name?: string;
    nameAlternate?: string;
    photo?: string;
    nationality?: string;
    dateOfBirth?: string;
    notes?: string;
    // Add a role
    addRole?: {
      role: string;
      entityType: string;
      entityId: string;
      entityName: string;
      seasonStart: string;
      seasonEnd: string | null;
    };
    // End a current role (mark isCurrent=false, set seasonEnd)
    endRole?: { index: number; seasonEnd: string };
    // Remove a role by index
    removeRole?: number;
  };

  const docRef = db.collection('people').doc(id);
  const docSnap = await docRef.get();
  if (!docSnap.exists) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const data = docSnap.data()!;
  const roles = (data.roles as Record<string, unknown>[]) ?? [];

  const update: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };

  if (body.name !== undefined) update.name = body.name.trim();
  if (body.nameAlternate !== undefined) update.nameAlternate = body.nameAlternate;
  if (body.photo !== undefined) update.photo = body.photo;
  if (body.nationality !== undefined) update.nationality = body.nationality;
  if (body.dateOfBirth !== undefined) update.dateOfBirth = body.dateOfBirth;
  if (body.notes !== undefined) update.notes = body.notes;

  if (body.addRole) {
    const newRole = { ...body.addRole, isCurrent: body.addRole.seasonEnd === null };
    update.roles = [...roles, newRole];
  }

  if (body.endRole !== undefined) {
    const updated = roles.map((r, i) =>
      i === body.endRole!.index ? { ...r, isCurrent: false, seasonEnd: body.endRole!.seasonEnd } : r
    );
    update.roles = updated;
  }

  if (body.removeRole !== undefined) {
    update.roles = roles.filter((_, i) => i !== body.removeRole);
  }

  await docRef.update(update);
  return NextResponse.json({ ok: true, id });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await db.collection('people').doc(id).delete();
  return NextResponse.json({ ok: true });
}
