export interface CompetitionContext {
  country: string;
  countryCode: string;
  federation: string;
  association: string;
  competition: string;
  season: string;
}

export interface DiscoveredClub {
  name: string;
  city?: string;
  stadium?: string;
  confidence: number; // 0-1, how many agents found this club
  sources: string[];
}

export interface DiscoveredMatch {
  homeTeam: string;
  awayTeam: string;
  date?: string;
  round?: string;
  score?: string;
}

export interface DiscoveryResult {
  context: CompetitionContext;
  clubs: DiscoveredClub[];
  matches: DiscoveredMatch[];
  stadiums: string[];
  totalRounds?: number;
  agentLogs: AgentLog[];
}

export interface AgentLog {
  agentId: number;
  query: string;
  status: 'searching' | 'done' | 'error';
  foundClubs: string[];
}

export interface CountryPack {
  id: string;
  countryCode: string;
  country: string;
  nameLocal: string;
  continent: string;
  confederation: string;
  nationalFederation: string;
  totalAssociations: number;
  associationsMapped: number;
  totalClubs: number;
  status: 'active' | 'pending';
  healthScore: number;
  lastUpdate: string;
}
