import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

type Club = Record<string, unknown>;
type Issue = { id: string; name: string; country: string; issue: string; severity: 'critical' | 'warning' | 'info' };

function isBrokenUrl(url: unknown): boolean {
  if (!url || typeof url !== 'string') return false;
  return !url.startsWith('http://') && !url.startsWith('https://');
}

export async function GET(req: NextRequest) {
  const tab = req.nextUrl.searchParams.get('tab') ?? 'all';

  const snapshot = await db.collection('reference_clubs').limit(500).get();
  const clubs: Club[] = snapshot.docs.map((d: FirebaseFirestore.QueryDocumentSnapshot) => ({ id: d.id, ...d.data() }));

  const issues: Issue[] = [];

  // Missing data
  for (const c of clubs) {
    const id = String(c.id ?? '');
    const name = String(c.name ?? '');
    const country = String(c.country ?? '');
    if (!c.city) issues.push({ id, name, country, issue: 'Missing city', severity: 'warning' });
    if (!c.stadium) issues.push({ id, name, country, issue: 'Missing stadium', severity: 'warning' });
    if (!c.logoUrl) issues.push({ id, name, country, issue: 'Missing logo', severity: 'info' });
    if (!c.foundationYear) issues.push({ id, name, country, issue: 'Missing foundation year', severity: 'info' });
    if (!c.website && !c.phone) issues.push({ id, name, country, issue: 'No contact info', severity: 'warning' });
  }

  // Duplicates: same name + countryCode
  const seen = new Map<string, string>();
  for (const c of clubs) {
    const key = `${(c.countryCode as string ?? '').toLowerCase()}|${(c.name as string ?? '').toLowerCase()}`;
    const id = String(c.id ?? '');
    const name = String(c.name ?? '');
    const country = String(c.country ?? '');
    if (seen.has(key)) {
      issues.push({ id, name, country, issue: `Duplicate of ${seen.get(key)}`, severity: 'critical' });
    } else {
      seen.set(key, id);
    }
  }

  // Unverified
  for (const c of clubs) {
    if (c.verificationStatus !== 'verified') {
      issues.push({
        id: String(c.id ?? ''),
        name: String(c.name ?? ''),
        country: String(c.country ?? ''),
        issue: `Status: ${c.verificationStatus ?? 'unknown'}`,
        severity: 'info',
      });
    }
  }

  // Broken links
  for (const c of clubs) {
    if (isBrokenUrl(c.website))
      issues.push({ id: String(c.id ?? ''), name: String(c.name ?? ''), country: String(c.country ?? ''), issue: `Broken website: ${c.website}`, severity: 'warning' });
    if (isBrokenUrl(c.logoUrl))
      issues.push({ id: String(c.id ?? ''), name: String(c.name ?? ''), country: String(c.country ?? ''), issue: `Broken logo URL: ${c.logoUrl}`, severity: 'warning' });
  }

  const missingIssues  = issues.filter(i => i.issue.startsWith('Missing') || i.issue.startsWith('No contact'));
  const dupIssues      = issues.filter(i => i.issue.startsWith('Duplicate'));
  const unverifiedIssues = issues.filter(i => i.issue.startsWith('Status'));
  const brokenIssues   = issues.filter(i => i.issue.startsWith('Broken'));
  const allIssues      = [...dupIssues, ...missingIssues, ...brokenIssues, ...unverifiedIssues];

  const counts = {
    total:      allIssues.length,
    critical:   allIssues.filter(i => i.severity === 'critical').length,
    warning:    allIssues.filter(i => i.severity === 'warning').length,
    info:       allIssues.filter(i => i.severity === 'info').length,
  };

  let result: Issue[];
  switch (tab) {
    case 'missing':    result = missingIssues.slice(0, 100); break;
    case 'duplicates': result = dupIssues.slice(0, 100); break;
    case 'unverified': result = unverifiedIssues.slice(0, 100); break;
    case 'broken':     result = brokenIssues.slice(0, 100); break;
    default:           result = allIssues.slice(0, 100);
  }

  return NextResponse.json({ counts, issues: result });
}
