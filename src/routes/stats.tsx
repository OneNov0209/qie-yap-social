import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Avatar } from "@/components/avatar-img";
import { API_BASE, shortAddr } from "@/lib/posts";
import { 
  BarChart3, Users, MessageCircle, Coins, TrendingUp, 
  Zap, ArrowLeft, Loader2, Activity, ShieldCheck, 
  Trophy, Clock, Flame, UserCheck, Calendar
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts";

export const Route = createFileRoute("/stats")({
  head: () => ({
    meta: [
      { title: "Public Stats — QIE Yap" },
      { name: "description", content: "Live public statistics for QIE Yap. Transparent, on-chain, verifiable." },
    ],
  }),
  component: StatsPage,
});

interface StatsData {
  totalYaps: number;
  totalQie: string;
  totalBroq: string;
  activeUsers: number;
  totalUsers: number;
  totalTx: number;
}

interface AdvancedStats {
  dau: number;
  wau: number;
  mau: number;
  retention: { d1: string; d7: string };
  postsChart: any[];
}

interface LeaderboardEntry {
  id: string;
  address: string;
  displayName: string;
  username: string;
  avatarSeed: string;
  badge: string;
  totalQieReceived: number;
  totalBroqReceived: number;
}

interface RecentActivity {
  type: string;
  created_at: string;
  amount?: number;
  from_name: string;
  to_name: string;
}

function StatsPage() {
  const [stats, setStats] = useState<StatsData>({
    totalYaps: 0, totalQie: "0", totalBroq: "0",
    activeUsers: 0, totalUsers: 0, totalTx: 0,
  });
  const [advanced, setAdvanced] = useState<AdvancedStats | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [topUsers, setTopUsers] = useState<LeaderboardEntry[]>([]);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [timeframe, setTimeframe] = useState<"all" | "week" | "month">("all");
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(true);
  const [topLoading, setTopLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setChartLoading(true);

    fetch(`${API_BASE}/stats`)
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (data) setStats(data); })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));

    fetch(`${API_BASE}/stats/advanced?timeframe=${timeframe}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (data) setAdvanced(data); })
      .catch(err => console.error(err));

    fetch(`${API_BASE}/stats/chart?days=30`)
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (data) setChartData(data); })
      .catch(err => console.error(err))
      .finally(() => setChartLoading(false));

    fetch(`${API_BASE}/leaderboard?timeframe=${timeframe}&limit=5`)
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (data) setTopUsers(data); })
      .catch(err => console.error(err))
      .finally(() => setTopLoading(false));

    fetch(`${API_BASE}/tips?limit=5`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && Array.isArray(data)) {
          setRecentActivities(data.map((t: any) => ({
            type: t.token_type === "BROQ" ? "BROQ Tip" : "QIE Tip",
            created_at: t.created_at,
            amount: Number(t.amount) || 0,
            from_name: t.from_user?.display_name || (t.from_user?.address ? shortAddr(t.from_user.address) : "Unknown"),
            to_name: t.to_user?.display_name || (t.to_user?.address ? shortAddr(t.to_user.address) : "Unknown"),
          })));
        }
      })
      .catch(err => console.error(err));
  }, [timeframe]);

  const statCards = [
    { label: "Total Users", value: stats.totalUsers, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Active Builders", value: stats.activeUsers, icon: Activity, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Yaps Posted", value: stats.totalYaps, icon: MessageCircle, color: "text-brand", bg: "bg-brand/10" },
    { label: "On-Chain Tx", value: stats.totalTx, icon: Zap, color: "text-purple-500", bg: "bg-purple-500/10" },
    { label: "QIE Tipped", value: Number(stats.totalQie || 0).toFixed(2), icon: Coins, color: "text-gold", bg: "bg-gold/10", suffix: "QIE" },
    { label: "BROQ Tipped", value: Number(stats.totalBroq || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 }), icon: Coins, color: "text-purple-500", bg: "bg-purple-500/10", suffix: "BROQ" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:px-8">
        
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="size-5" />
            </Link>
            <div>
              <h1 className="font-display text-3xl font-bold flex items-center gap-2">
                <BarChart3 className="size-7 text-brand" />
                Public Stats
              </h1>
              <p className="text-sm text-muted-foreground">Transparent, on-chain, verifiable. Updated in real-time.</p>
            </div>
          </div>
          
          <div className="flex gap-1 rounded-full bg-muted p-1">
            {(["all", "week", "month"] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  timeframe === tf ? "bg-brand text-white shadow-md" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tf === "all" ? "All Time" : tf === "week" ? "This Week" : "This Month"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {statCards.map((card, i) => (
            <div key={i} className="rounded-2xl border border-border/50 bg-card/50 p-5 hover:bg-card/80 transition-colors">
              <div className={`inline-flex size-10 items-center justify-center rounded-full ${card.bg} mb-3`}>
                <card.icon className={`size-5 ${card.color}`} />
              </div>
              <div className="text-2xl font-bold tabular-nums">
                {loading ? <Loader2 className="size-5 animate-spin text-muted-foreground" /> : (
                  <>
                    {card.value}
                    {card.suffix && <span className="text-sm font-normal text-muted-foreground ml-1">{card.suffix}</span>}
                  </>
                )}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">{card.label}</div>
            </div>
          ))}
        </div>

        {advanced && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="rounded-2xl border border-blue-500/30 bg-blue-500/5 p-4">
              <p className="text-[10px] uppercase tracking-wider text-blue-500 font-bold">DAU</p>
              <p className="text-2xl font-bold text-blue-500">{advanced.dau}</p>
              <p className="text-[10px] text-muted-foreground">Daily Active</p>
            </div>
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4">
              <p className="text-[10px] uppercase tracking-wider text-emerald-500 font-bold">WAU</p>
              <p className="text-2xl font-bold text-emerald-500">{advanced.wau}</p>
              <p className="text-[10px] text-muted-foreground">Weekly Active</p>
            </div>
            <div className="rounded-2xl border border-purple-500/30 bg-purple-500/5 p-4">
              <p className="text-[10px] uppercase tracking-wider text-purple-500 font-bold">MAU</p>
              <p className="text-2xl font-bold text-purple-500">{advanced.mau}</p>
              <p className="text-[10px] text-muted-foreground">Monthly Active</p>
            </div>
            <div className="rounded-2xl border border-gold/30 bg-gold/5 p-4">
              <p className="text-[10px] uppercase tracking-wider text-gold font-bold">D1 Retention</p>
              <p className="text-2xl font-bold text-gold">{advanced.retention.d1}%</p>
              <p className="text-[10px] text-muted-foreground">Back next day</p>
            </div>
            <div className="rounded-2xl border border-brand/30 bg-brand/5 p-4">
              <p className="text-[10px] uppercase tracking-wider text-brand font-bold">D7 Retention</p>
              <p className="text-2xl font-bold text-brand">{advanced.retention.d7}%</p>
              <p className="text-[10px] text-muted-foreground">Back next week</p>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-border/50 bg-card/50 p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="size-5 text-brand" />
            <h2 className="font-semibold">Daily Activity (Last 30 Days)</h2>
          </div>
          {chartLoading ? (
            <div className="flex h-64 items-center justify-center"><Loader2 className="size-8 animate-spin text-brand" /></div>
          ) : chartData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-muted-foreground text-sm">No activity data yet.</div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="statChartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF0A6C" stopOpacity={0.6}/>
                      <stop offset="95%" stopColor="#0040FF" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,10,108,0.3)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="tx" stroke="#FF0A6C" strokeWidth={2} fill="url(#statChartGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="rounded-2xl border border-border/50 bg-card/50 p-5">
            <div className="flex items-center gap-2 mb-4"><Trophy className="size-5 text-gold" /><h2 className="font-semibold">Top Builders</h2></div>
            {topLoading ? <div className="flex justify-center py-8"><Loader2 className="size-6 animate-spin text-brand" /></div> :
             topUsers.length === 0 ? <p className="text-xs text-muted-foreground text-center py-6">No builders yet.</p> :
             <div className="space-y-3">
               {topUsers.map((u, i) => (
                 <Link key={u.id || u.address || i} to="/profile/$address" params={{ address: u.address || "" }} className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted/50 transition-colors">
                   <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">{i + 1}</div>
                   <Avatar seed={u.avatarSeed || u.address || "default"} size={32} />
                   <div className="min-w-0 flex-1">
                     <p className="text-sm font-medium truncate">{u.displayName || u.username || shortAddr(u.address || "")}</p>
                   </div>
                   <div className="text-right">
                     <p className="text-xs font-bold text-brand">{Number(u.totalQieReceived || 0).toFixed(2)} QIE</p>
                     {Number(u.totalBroqReceived || 0) > 0 && <p className="text-[10px] text-purple-500">{Number(u.totalBroqReceived || 0).toLocaleString('id-ID')} BROQ</p>}
                   </div>
                 </Link>
               ))}
             </div>}
          </div>

          <div className="rounded-2xl border border-border/50 bg-card/50 p-5">
            <div className="flex items-center gap-2 mb-4"><Flame className="size-5 text-brand" /><h2 className="font-semibold">Recent Tips</h2></div>
            {recentActivities.length === 0 ? <p className="text-xs text-muted-foreground text-center py-6">No tips yet.</p> :
             <div className="space-y-3">
               {recentActivities.map((a, i) => (
                 <div key={i} className="flex items-center gap-3 p-2 rounded-xl bg-muted/20">
                   <div className="flex size-8 items-center justify-center rounded-full bg-brand/10 text-brand"><Coins className="size-4" /></div>
                   <div className="min-w-0 flex-1">
                     <p className="text-xs text-foreground/80 truncate"><span className="font-semibold">{a.from_name}</span> tipped <span className="font-semibold">{a.to_name}</span></p>
                     <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5"><Clock className="size-3" /> {new Date(a.created_at).toLocaleString()}</p>
                   </div>
                   <span className="text-xs font-bold text-brand shrink-0">+{Number(a.amount || 0).toFixed(2)}</span>
                 </div>
               ))}
             </div>}
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 flex items-start gap-3">
          <ShieldCheck className="size-6 text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-emerald-500">Fully Transparent</h3>
            <p className="text-xs text-muted-foreground mt-1">
              All data is pulled directly from QIE Mainnet and our public API. You can verify every transaction on the{" "}
              <a href="https://mainnet.qie.digital" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">QIE Explorer</a>.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
