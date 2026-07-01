'use client';

const STAT_CARDS = [
  { label: 'Countries Mapped', value: '18', sub: 'of 211', delta: '+2 this month', deltaColor: 'text-green-400' },
  { label: 'Federations', value: '242', sub: '', delta: '+18 today', deltaColor: 'text-green-400' },
  { label: 'Associations', value: '3,918', sub: '', delta: '+34 today', deltaColor: 'text-green-400' },
  { label: 'Competitions', value: '24,561', sub: '', delta: '+127 today', deltaColor: 'text-yellow-400' },
  { label: 'Clubs', value: '387,452', sub: '', delta: '+890 today', deltaColor: 'text-green-400' },
  { label: 'Stadiums', value: '115,942', sub: '', delta: '+24 today', deltaColor: 'text-green-400' },
  { label: 'Contacts', value: '652,103', sub: '', delta: '+1,204 today', deltaColor: 'text-green-400' },
  { label: 'Health Index', value: '87%', sub: 'global avg', delta: '+3% this week', deltaColor: 'text-green-400', green: true },
];

const ACTIVITY_FEED = [
  { flag: '🇩🇪', country: 'Germany', action: '24 clubs added', time: '2 min ago', dotColor: '#22c55e' },
  { flag: '🇬🇷', country: 'Greece', action: '3 associations verified', time: '5 min ago', dotColor: '#3b82f6' },
  { flag: '🇧🇪', country: 'Belgium', action: 'duplicate competition detected', time: '12 min ago', dotColor: '#eab308' },
  { flag: '🇫🇷', country: 'France', action: '12 missing emails found', time: '18 min ago', dotColor: '#f97316' },
  { flag: '🇮🇹', country: 'Italy', action: 'stadium coordinates updated', time: '25 min ago', dotColor: '#22c55e' },
  { flag: '🇪🇸', country: 'Spain', action: '8 clubs need review', time: '31 min ago', dotColor: '#ef4444' },
  { flag: '🇧🇷', country: 'Brazil', action: 'new state federation mapped', time: '45 min ago', dotColor: '#22c55e' },
  { flag: '🇯🇵', country: 'Japan', action: '16 clubs discovered', time: '1h ago', dotColor: '#22c55e' },
];

const TOP_COUNTRIES = [
  { country: 'Germany', flag: '🇩🇪', associations: '22/22', clubs: '12,450', status: 'complete' },
  { country: 'Greece', flag: '🇬🇷', associations: '12/12', clubs: '2,850', status: 'progress' },
  { country: 'Italy', flag: '🇮🇹', associations: '19/19', clubs: '8,900', status: 'complete' },
  { country: 'France', flag: '🇫🇷', associations: '17/17', clubs: '9,200', status: 'complete' },
  { country: 'Brazil', flag: '🇧🇷', associations: '27/27', clubs: '15,600', status: 'progress' },
];

const PENDING_REVIEWS = [
  { label: 'Duplicate Clubs', count: 126, color: 'bg-red-500/20 text-red-400 border-red-500/30', action: 'Review' },
  { label: 'Unverified Competitions', count: 43, color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', action: 'Verify' },
  { label: 'Missing Logos', count: 892, color: 'bg-orange-500/20 text-orange-400 border-orange-500/30', action: 'Fix' },
  { label: 'Broken URLs', count: '1,204', color: 'bg-red-500/20 text-red-400 border-red-500/30', action: 'Fix' },
];

export default function ExecutiveDashboard() {
  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold">Executive Dashboard</h1>
        <p className="text-white/50 text-sm mt-1">Global football knowledge coverage overview</p>
      </div>

      {/* 8 Stat cards — 2 rows × 4 cols */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {STAT_CARDS.map((card) => (
          <div
            key={card.label}
            className="bg-[#111837] border border-white/10 rounded-xl p-4 flex flex-col gap-1"
          >
            <p className={`text-2xl font-black ${card.green ? 'text-green-400' : 'text-white'}`}>
              {card.value}
            </p>
            {card.sub && <p className="text-xs text-white/30">{card.sub}</p>}
            <p className="text-xs text-white/40 mt-auto">{card.label}</p>
            <p className={`text-[11px] font-medium ${card.deltaColor}`}>{card.delta}</p>
          </div>
        ))}
      </div>

      {/* Middle row: Activity Feed + Mapping Progress */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Activity Feed */}
        <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <p className="text-xs font-bold text-white/40 tracking-widest">LIVE ACTIVITY</p>
            <span className="flex items-center gap-1.5 text-xs text-green-400">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Live
            </span>
          </div>
          <div className="divide-y divide-white/5">
            {ACTIVITY_FEED.map((item, i) => (
              <div key={i} className="px-5 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors">
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.dotColor }}
                />
                <span className="text-lg leading-none">{item.flag}</span>
                <div className="min-w-0">
                  <span className="text-sm font-medium text-white">{item.country}</span>
                  <span className="text-sm text-white/50"> — {item.action}</span>
                </div>
                <span className="ml-auto text-xs text-white/30 whitespace-nowrap">{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Mapping Progress */}
        <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10">
            <p className="text-xs font-bold text-white/40 tracking-widest">MAPPING PROGRESS</p>
          </div>

          {/* Donut ring */}
          <div className="flex flex-col items-center py-6 gap-4">
            <div className="relative">
              <div
                className="w-36 h-36 rounded-full"
                style={{
                  background: `conic-gradient(
                    #22c55e 0% 43%,
                    #eab308 43% 71%,
                    #ffffff1a 71% 100%
                  )`,
                }}
              />
              {/* Inner hole */}
              <div className="absolute inset-[18px] rounded-full bg-[#111837] flex flex-col items-center justify-center">
                <p className="text-2xl font-black text-white">43%</p>
                <p className="text-[10px] text-white/40">covered</p>
              </div>
            </div>

            {/* Legend */}
            <div className="flex gap-5 text-xs">
              <span className="flex items-center gap-1.5 text-white/60">
                <span className="w-2.5 h-2.5 rounded-sm bg-green-500" />
                Completed 43%
              </span>
              <span className="flex items-center gap-1.5 text-white/60">
                <span className="w-2.5 h-2.5 rounded-sm bg-yellow-500" />
                In Progress 28%
              </span>
              <span className="flex items-center gap-1.5 text-white/60">
                <span className="w-2.5 h-2.5 rounded-sm bg-white/20" />
                Not Started 29%
              </span>
            </div>
          </div>

          {/* Top 5 countries table */}
          <div className="border-t border-white/10">
            <div className="px-5 py-3 grid grid-cols-4 text-[10px] font-bold text-white/30 tracking-widest">
              <span>COUNTRY</span>
              <span className="text-center">ASSOC.</span>
              <span className="text-center">CLUBS</span>
              <span className="text-center">STATUS</span>
            </div>
            <div className="divide-y divide-white/5">
              {TOP_COUNTRIES.map((row) => (
                <div key={row.country} className="px-5 py-2.5 grid grid-cols-4 text-sm items-center">
                  <span className="flex items-center gap-2">
                    <span>{row.flag}</span>
                    <span className="text-white/80 text-xs">{row.country}</span>
                  </span>
                  <span className="text-center text-xs text-white/60">{row.associations}</span>
                  <span className="text-center text-xs text-white/60">{row.clubs}</span>
                  <span className="text-center text-base">
                    {row.status === 'complete' ? '🟢' : '🟡'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pending Reviews */}
      <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10">
          <p className="text-xs font-bold text-white/40 tracking-widest">PENDING REVIEWS</p>
        </div>
        <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          {PENDING_REVIEWS.map((item) => (
            <div
              key={item.label}
              className={`border rounded-lg p-3 flex flex-col gap-2 ${item.color}`}
            >
              <p className="text-xl font-black">{item.count}</p>
              <p className="text-xs opacity-80">{item.label}</p>
              <button className="mt-auto self-start text-xs font-semibold px-3 py-1 rounded-md bg-white/10 hover:bg-white/20 transition-colors text-white">
                {item.action}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
