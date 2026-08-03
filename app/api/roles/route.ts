import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { firestore } from 'firebase-admin';

export type RoleType = 'super_admin' | 'country_admin' | 'assoc_admin' | 'club_admin' | 'academy_admin' | 'fan';

const ROLE_LABELS: Record<RoleType, string> = {
  super_admin: 'Super Admin',
  country_admin: 'Country Admin',
  assoc_admin: 'Association Admin',
  club_admin: 'Club Admin',
  academy_admin: 'Academy Admin',
  fan: 'Fan',
};

export interface UserRole {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: RoleType;
  scopeType?: 'country' | 'association' | 'club' | 'academy' | null;
  scopeId?: string | null;
  scopeName?: string | null;
  grantedBy?: string | null;
  grantedAt: string;
  updatedAt: string;
}

export async function GET(req: NextRequest) {
  try {
    const role = req.nextUrl.searchParams.get('role');
    let query: firestore.Query = db.collection('user_roles').orderBy('grantedAt', 'desc').limit(200);
    if (role) {
      query = db.collection('user_roles').where('role', '==', role).orderBy('grantedAt', 'desc').limit(200);
    }

    const snapshot = await query.get();

    const toIso = (val: unknown): string => {
      if (!val) return new Date().toISOString();
      if (typeof (val as { toDate?: () => Date }).toDate === 'function') {
        return (val as { toDate: () => Date }).toDate().toISOString();
      }
      return String(val);
    };

    const items: UserRole[] = snapshot.docs.map((doc: firestore.QueryDocumentSnapshot) => {
      const d = doc.data();
      return {
        id: doc.id,
        uid: d.uid ?? '',
        email: d.email ?? '',
        displayName: d.displayName ?? '',
        role: d.role ?? 'fan',
        scopeType: d.scopeType ?? null,
        scopeId: d.scopeId ?? null,
        scopeName: d.scopeName ?? null,
        grantedBy: d.grantedBy ?? null,
        grantedAt: toIso(d.grantedAt),
        updatedAt: toIso(d.updatedAt),
      };
    });

    const roleCounts: Record<string, number> = {};
    for (const r of Object.keys(ROLE_LABELS)) roleCounts[r] = 0;
    items.forEach(i => { roleCounts[i.role] = (roleCounts[i.role] ?? 0) + 1; });

    return NextResponse.json({ items, roleCounts, labels: ROLE_LABELS });
  } catch (err) {
    console.error('[roles GET]', err);
    return NextResponse.json({ items: [], roleCounts: {}, labels: ROLE_LABELS });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { uid, email, displayName, role, scopeType, scopeId, scopeName, grantedBy } = body;

    if (!uid || !email || !role) {
      return NextResponse.json({ error: 'Missing uid, email or role' }, { status: 400 });
    }

    if (!Object.keys(ROLE_LABELS).includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    // Upsert by uid
    const existing = await db.collection('user_roles').where('uid', '==', uid).limit(1).get();

    if (!existing.empty) {
      const docRef = existing.docs[0].ref;
      await docRef.update({
        email, displayName: displayName ?? '', role,
        scopeType: scopeType ?? null, scopeId: scopeId ?? null, scopeName: scopeName ?? null,
        grantedBy: grantedBy ?? null,
        updatedAt: FieldValue.serverTimestamp(),
      });
      return NextResponse.json({ ok: true, id: docRef.id, updated: true });
    }

    const ref = await db.collection('user_roles').add({
      uid, email, displayName: displayName ?? '', role,
      scopeType: scopeType ?? null, scopeId: scopeId ?? null, scopeName: scopeName ?? null,
      grantedBy: grantedBy ?? null,
      grantedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    await db.collection('audit_log').add({
      action: 'role_granted',
      entityType: 'user_role',
      entityId: ref.id,
      entityName: `${email} → ${role}`,
      reviewNotes: scopeName ? `Scope: ${scopeName}` : null,
      timestamp: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true, id: ref.id, created: true });
  } catch (err) {
    console.error('[roles POST]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

    const docRef = db.collection('user_roles').doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const d = doc.data()!;
    await docRef.delete();

    await db.collection('audit_log').add({
      action: 'role_revoked',
      entityType: 'user_role',
      entityId: id,
      entityName: `${d.email} (${d.role})`,
      reviewNotes: null,
      timestamp: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[roles DELETE]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
