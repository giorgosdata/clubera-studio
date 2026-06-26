import { NextRequest, NextResponse } from 'next/server';
import { CompetitionContext, DiscoveryResult, AgentLog } from '@/lib/types';

// Mock discovery — replace with real Anthropic + Tavily agents when keys are available
async function mockDiscover(ctx: CompetitionContext): Promise<DiscoveryResult> {
  await new Promise(r => setTimeout(r, 2000)); // simulate search time

  const mockClubs = [
    { name: 'Άγιος Δημήτριος', city: 'Αθήνα', stadium: 'Δημοτικό Αγ. Δημητρίου', confidence: 1.0, sources: ['standings', 'fixtures', 'federation'] },
    { name: 'ΠΑΟ Ρουφ', city: 'Αθήνα', stadium: 'Γήπεδο Ρουφ', confidence: 1.0, sources: ['standings', 'fixtures'] },
    { name: 'Χολαργός', city: 'Χολαργός', stadium: 'Δημοτικό Χολαργού', confidence: 0.9, sources: ['standings', 'fixtures', 'announcement'] },
    { name: 'Αγία Ελεούσα', city: 'Αθήνα', stadium: 'Γήπεδο Ελεούσας', confidence: 0.9, sources: ['standings', 'fixtures'] },
    { name: 'Αχαρναϊκός', city: 'Αχαρνές', stadium: 'Δημοτικό Αχαρνών', confidence: 0.85, sources: ['fixtures', 'announcement'] },
    { name: 'Κηφισιά', city: 'Κηφισιά', stadium: 'Δημοτικό Κηφισιάς', confidence: 0.85, sources: ['standings', 'fixtures'] },
    { name: 'Ιλίσιος', city: 'Αθήνα', stadium: 'Γήπεδο Ιλισίου', confidence: 0.8, sources: ['fixtures'] },
    { name: 'Αστέρας Βύρωνα', city: 'Βύρωνας', stadium: 'Δημοτικό Βύρωνα', confidence: 0.8, sources: ['standings'] },
  ];

  const mockMatches = [
    { homeTeam: 'Άγιος Δημήτριος', awayTeam: 'ΠΑΟ Ρουφ', date: '2025-09-14', round: 'Αγ. 1' },
    { homeTeam: 'Χολαργός', awayTeam: 'Αγία Ελεούσα', date: '2025-09-14', round: 'Αγ. 1' },
    { homeTeam: 'Αχαρναϊκός', awayTeam: 'Κηφισιά', date: '2025-09-14', round: 'Αγ. 1' },
    { homeTeam: 'ΠΑΟ Ρουφ', awayTeam: 'Χολαργός', date: '2025-09-21', round: 'Αγ. 2' },
    { homeTeam: 'Αγία Ελεούσα', awayTeam: 'Άγιος Δημήτριος', date: '2025-09-21', round: 'Αγ. 2' },
  ];

  const agentLogs: AgentLog[] = [
    { agentId: 1, query: `${ctx.competition} ${ctx.association}`, status: 'done', foundClubs: ['Άγιος Δημήτριος', 'ΠΑΟ Ρουφ', 'Χολαργός'] },
    { agentId: 2, query: `Ομάδες ${ctx.competition} ${ctx.association}`, status: 'done', foundClubs: ['Αγία Ελεούσα', 'Αχαρναϊκός', 'Κηφισιά'] },
    { agentId: 3, query: `Πρόγραμμα ${ctx.competition} ${ctx.association}`, status: 'done', foundClubs: ['Ιλίσιος', 'Αστέρας Βύρωνα'] },
    { agentId: 4, query: `Βαθμολογία ${ctx.competition} ${ctx.association}`, status: 'done', foundClubs: ['Άγιος Δημήτριος', 'Χολαργός', 'ΠΑΟ Ρουφ'] },
    { agentId: 5, query: `Προκήρυξη ${ctx.competition} ${ctx.association}`, status: 'done', foundClubs: ['Αχαρναϊκός', 'Αγία Ελεούσα'] },
  ];

  return {
    context: ctx,
    clubs: mockClubs,
    matches: mockMatches,
    stadiums: [...new Set(mockClubs.map(c => c.stadium!).filter(Boolean))],
    totalRounds: 14,
    agentLogs,
  };
}

export async function POST(req: NextRequest) {
  try {
    const ctx: CompetitionContext = await req.json();

    if (!ctx.country || !ctx.association || !ctx.competition) {
      return NextResponse.json({ error: 'Missing context fields' }, { status: 400 });
    }

    // TODO: replace mockDiscover with real Anthropic + Tavily agents
    const result = await mockDiscover(ctx);

    return NextResponse.json(result);
  } catch (err) {
    console.error('Discover error:', err);
    return NextResponse.json({ error: 'Discovery failed' }, { status: 500 });
  }
}
