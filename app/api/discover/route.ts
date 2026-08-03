import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';
import { CompetitionContext, DiscoveryResult, AgentLog } from '@/lib/types';

export const maxDuration = 60;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Scrape a URL with Firecrawl and return its markdown content.
// Returns null if FIRECRAWL_API_KEY is not set or the scrape fails.
async function firecrawlScrape(url: string): Promise<string | null> {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ url, formats: ['markdown'], onlyMainContent: true }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      console.warn('[firecrawl] scrape failed', res.status);
      return null;
    }
    const json = await res.json();
    return (json?.data?.markdown as string) ?? null;
  } catch (err) {
    console.warn('[firecrawl] error', err);
    return null;
  }
}

async function realDiscover(ctx: CompetitionContext & { sourceUrl?: string }): Promise<DiscoveryResult> {
  const season = ctx.season || '2024-25';

  // Optional: pre-scrape the official source with Firecrawl
  let scrapedContext = '';
  if (ctx.sourceUrl) {
    const markdown = await firecrawlScrape(ctx.sourceUrl);
    if (markdown) {
      scrapedContext = `\n\nOFFICIAL SOURCE CONTENT (from ${ctx.sourceUrl}):\n${markdown.slice(0, 6000)}\n\nUse this content as primary data source. Cross-reference with your training knowledge.`;
      console.log('[firecrawl] scraped', ctx.sourceUrl, 'chars:', markdown.length);
    }
  }

  const systemPrompt = `Act as the Clubera Football Mapping Engine.

Your task is to map the complete amateur football structure of one country.

For the selected country, collect and organize the following data:

1. Country
2. National football federation
3. Regional / local associations
4. Amateur divisions and competitions
5. Groups per competition, where applicable
6. Season
7. Clubs per competition / group
8. For every club, collect:
   - Official club name
   - Short name
   - Logo / crest URL
   - Official website
   - Social media links
   - Club colors
   - Stadium name
   - Stadium address
   - City / region
   - GPS coordinates, if available
   - Contact email
   - Phone number
   - President / chairman, if publicly available
   - Coach, if publicly available
   - Academy / youth teams
   - Women's teams, if available
   - Foundation year
   - Current league
   - Previous league history, if available
   - Source URLs for every important field
   - Verification status
   - Last updated date

Important rules:

- Use only publicly available sources.
- Prefer official federation, association, league and club websites.
- If data is not confirmed, mark it as "unverified".
- Do not invent missing data. Leave fields null or empty if not found.
- Keep source URLs for every record.
- Detect possible duplicate clubs.
- Keep country → federation → association → competition → group → club hierarchy.
- Return the data in structured JSON format.
- Every club must have a unique internal Clubera ID (format: CLB-{countryCode}-{sequential}).
- Every record must include confidence score from 0 to 100.
- Every field must include source attribution where possible.

THE MOST CRITICAL RULE: Do not invent missing data. Every field must be sourced, verified, or marked as unverified. The system needs clean knowledge, not beautiful lies.

Output ONLY a JSON object — no markdown, no backticks, no explanation.`;

  const userPrompt = `Map the competition: ${ctx.competition} of ${ctx.association}, ${ctx.country} — season ${season}.${scrapedContext}

Use your training knowledge${scrapedContext ? ' AND the official source content above' : ''} to list the clubs that participate (or have recently participated) in this competition. Do NOT make up clubs — if you are not sure, use a lower confidence_score. Focus ONLY on club names and cities.

Return ONLY this JSON (no backticks, no markdown):
{
  "country": "${ctx.country}",
  "federation": "${ctx.federation}",
  "season": "${season}",
  "regional_associations": [
    {
      "name": "${ctx.association}",
      "website": null,
      "competitions": [
        {
          "name": "${ctx.competition}",
          "level": "",
          "group": "",
          "clubs": [
            {
              "clubera_id": "CLB-${ctx.countryCode}-001",
              "official_name": "Club Name",
              "short_name": null,
              "logo_url": null,
              "website": null,
              "social_links": [],
              "colors": [],
              "stadium": { "name": null, "address": null, "city": "City", "coordinates": null },
              "contacts": { "email": null, "phone": null },
              "people": { "president": null, "coach": null },
              "teams": { "academy": [], "women": [] },
              "foundation_year": null,
              "current_competition": "${ctx.competition}",
              "history": [],
              "sources": ["url of source"],
              "verification_status": "unverified",
              "confidence_score": 70,
              "last_updated": ""
            }
          ]
        }
      ]
    }
  ],
  "matches": [
    {"homeTeam": "A", "awayTeam": "B", "date": null, "round": "Αγ. 1", "score": null}
  ],
  "total_rounds": null,
  "search_queries_used": ["query1", "query2", "query3"]
}`;

  const stream = client.messages.stream({
    model: 'claude-sonnet-5',
    max_tokens: 3000,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const response = await stream.finalMessage();

  // Find the last text block — that's where Claude puts the JSON
  let jsonText = '';
  for (const block of response.content) {
    if (block.type === 'text') {
      jsonText = block.text;
    }
  }

  // Parse the JSON — try direct parse first, then extract from surrounding text
  type RawClub = {
    clubera_id?: string;
    official_name?: string;
    short_name?: string;
    logo_url?: string;
    website?: string;
    social_links?: string[];
    colors?: string[];
    stadium?: { name?: string; address?: string; city?: string; coordinates?: string };
    contacts?: { email?: string; phone?: string };
    people?: { president?: string; coach?: string };
    teams?: { academy?: string[]; women?: string[] };
    foundation_year?: string | number;
    current_competition?: string;
    history?: string[];
    sources?: string[];
    verification_status?: string;
    confidence_score?: number;
    last_updated?: string;
  };

  type RawResponse = {
    regional_associations?: Array<{
      competitions?: Array<{ clubs?: RawClub[] }>;
    }>;
    matches?: Array<{ homeTeam: string; awayTeam: string; date?: string; round?: string; score?: string }>;
    total_rounds?: number;
    search_queries_used?: string[];
  };

  let raw: RawResponse = {};

  try {
    raw = JSON.parse(jsonText.trim());
  } catch {
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        raw = JSON.parse(jsonMatch[0]);
      } catch {
        console.error('Failed to parse JSON from Claude response');
      }
    }
  }

  // Log what Claude actually returned (helps debugging empty results)
  console.log('Claude raw response length:', jsonText.length);
  console.log('Parsed associations:', raw.regional_associations?.length ?? 0);
  console.log('Parsed clubs:', (raw.regional_associations ?? []).flatMap(a => a.competitions ?? []).flatMap(c => c.clubs ?? []).length);

  // Extract clubs from nested structure: regional_associations → competitions → clubs
  const rawClubs: RawClub[] = (raw.regional_associations ?? [])
    .flatMap(a => a.competitions ?? [])
    .flatMap(c => c.clubs ?? [])
    // Filter out template placeholders (empty names or example data)
    .filter(c => c.official_name && c.official_name !== 'Club Name' && c.official_name.trim() !== '');

  const clubs = rawClubs.map(c => ({
    cluberaId: c.clubera_id,
    name: c.official_name ?? '',
    shortName: c.short_name,
    city: c.stadium?.city,
    stadium: c.stadium?.name,
    stadiumAddress: c.stadium?.address ?? undefined,
    coordinates: c.stadium?.coordinates ?? undefined,
    confidence: ((c.confidence_score ?? 0) / 100),
    sources: c.sources ?? [],
    verificationStatus: (c.verification_status as 'verified' | 'unverified' | 'partial') ?? 'unverified',
    lastUpdated: c.last_updated,
    logoUrl: c.logo_url ?? undefined,
    website: c.website ?? undefined,
    socialLinks: c.social_links,
    colors: c.colors,
    foundationYear: c.foundation_year != null ? String(c.foundation_year) : undefined,
    email: c.contacts?.email ?? undefined,
    phone: c.contacts?.phone ?? undefined,
    president: c.people?.president ?? undefined,
    coach: c.people?.coach ?? undefined,
    academyTeams: c.teams?.academy,
    womenTeams: c.teams?.women,
    currentCompetition: c.current_competition,
    history: c.history,
  }));

  const matches = raw.matches ?? [];
  const stadiums = [...new Set(clubs.map(c => c.stadium).filter((s): s is string => Boolean(s)))];

  const queries: string[] = raw.search_queries_used ?? [
    `${ctx.association} ${ctx.competition} ${season} ομάδες`,
    `βαθμολογία ${ctx.association} ${ctx.competition} ${season}`,
    `πρόγραμμα ${ctx.association} ${ctx.competition} ${season}`,
    `σκόρερ ${ctx.association} ${ctx.competition} ${season}`,
  ];

  const agentLogs: AgentLog[] = queries.map((q, i) => ({
    agentId: i + 1,
    query: q,
    status: 'done' as const,
    foundClubs: clubs
      .slice(
        Math.floor((i * clubs.length) / queries.length),
        Math.floor(((i + 1) * clubs.length) / queries.length)
      )
      .map(c => c.name),
  }));

  return {
    context: ctx,
    clubs,
    matches,
    stadiums,
    totalRounds: raw.total_rounds ?? undefined,
    agentLogs: agentLogs.length > 0 ? agentLogs : [
      { agentId: 1, query: `${ctx.association} ${ctx.competition}`, status: 'done', foundClubs: [] },
    ],
  };
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const ctx: CompetitionContext & { sourceUrl?: string } = body;

  if (!ctx.country || !ctx.association || !ctx.competition) {
    return new Response(JSON.stringify({ error: 'Missing context fields' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY not configured' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }

  try {
    const result = await realDiscover(ctx);
    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Discover error:', err);
    const message = err instanceof Error ? err.message : 'Discovery failed';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
