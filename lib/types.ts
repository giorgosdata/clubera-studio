export interface CompetitionContext {
  country: string;
  countryCode: string;
  federation: string;
  association: string;
  competition: string;
  season: string;
}

export interface DiscoveredClub {
  // Core
  cluberaId?: string;
  name: string;
  shortName?: string;
  city?: string;
  confidence: number; // 0-1
  sources: string[];
  verificationStatus?: 'verified' | 'unverified' | 'partial';
  lastUpdated?: string;

  // Identity
  logoUrl?: string;
  website?: string;
  socialLinks?: string[];
  colors?: string[];
  foundationYear?: string;

  // Stadium
  stadium?: string;
  stadiumAddress?: string;
  coordinates?: string;

  // Contact
  email?: string;
  phone?: string;

  // People
  president?: string;
  coach?: string;

  // Teams
  academyTeams?: string[];
  womenTeams?: string[];

  // History
  currentCompetition?: string;
  history?: string[];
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

export type EntityStatus =
  | 'draft'
  | 'discovered'
  | 'mapped'
  | 'verified'
  | 'published'
  | 'needs_review'
  | 'duplicate'
  | 'archived';

export type ViewType =
  | 'dashboard'
  | 'mapping'
  | 'discovery'
  | 'countries'
  | 'knowledge'
  | 'quality'
  | 'map'
  | 'analytics'
  | 'settings'
  | 'pilot'
  | 'hierarchy'
  | 'people'
  | 'audit'
  | 'claims'
  | 'sources'
  | 'roles'
  | 'matches'
  | 'standings'
  | 'mapper'
  | 'club-manager';

export interface GlobalStats {
  countries: number;
  federations: number;
  associations: number;
  competitions: number;
  clubs: number;
  stadiums: number;
  contacts: number;
  verifiedRecords: number;
  pendingReviews: number;
  healthIndex: number;
}

export interface ActivityItem {
  id: string;
  country: string;
  flag: string;
  action: string;
  time: string;
  type: 'added' | 'verified' | 'warning' | 'error';
}

export interface AgentStatus {
  id: string;
  name: string;
  status: 'ready' | 'running' | 'completed' | 'failed' | 'needs_review';
  progress?: number;
}
