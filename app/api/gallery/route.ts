import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { firestore } from 'firebase-admin';

export interface GalleryItem {
  id: string;
  url: string;
  caption: string;
  type: 'photo' | 'video';
  uploadedAt: string;
}

const toIso = (val: unknown): string => {
  if (!val) return new Date().toISOString();
  if (typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return String(val);
};

export async function GET(req: NextRequest) {
  const clubId = req.nextUrl.searchParams.get('clubId');
  if (!clubId) return NextResponse.json({ items: [] });

  try {
    const snap = await db.collection('clubs').doc(clubId).collection('gallery')
      .orderBy('uploadedAt', 'desc').limit(60).get();

    const items: GalleryItem[] = snap.docs.map((doc: firestore.QueryDocumentSnapshot) => {
      const d = doc.data();
      return {
        id: doc.id,
        url: d.url ?? '',
        caption: d.caption ?? '',
        type: d.type ?? 'photo',
        uploadedAt: toIso(d.uploadedAt),
      };
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error('[gallery GET]', err);
    return NextResponse.json({ items: [] });
  }
}

export async function DELETE(req: NextRequest) {
  const clubId = req.nextUrl.searchParams.get('clubId');
  const itemId = req.nextUrl.searchParams.get('id');
  if (!clubId || !itemId) return NextResponse.json({ error: 'Missing params' }, { status: 400 });

  try {
    await db.collection('clubs').doc(clubId).collection('gallery').doc(itemId).delete();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[gallery DELETE]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { clubId, id, caption } = await req.json();
    if (!clubId || !id) return NextResponse.json({ error: 'Missing params' }, { status: 400 });
    await db.collection('clubs').doc(clubId).collection('gallery').doc(id).update({
      caption: caption ?? '',
      updatedAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[gallery PATCH]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
