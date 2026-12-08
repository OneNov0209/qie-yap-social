import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { API_BASE } from "@/lib/posts";
import { 
  BarChart3, Users, MessageCircle, Coins, TrendingUp, 
  Zap, ArrowLeft, Loader2, Activity, ShieldCheck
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

function StatsPage() {
  const [stats, setStats] = useState<StatsData>({
    totalYaps: 0, totalQie: "0", totalBroq: "0",
    activeUsers: 0, totalUsers: 0, totalTx: 0,
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/stats`)
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (data) setStats(data); })
      .catch(err => console.error("Stats fetch error:", err))
      .finally(() => setLoading(false));

    fetch(`${API_BASE}/stats/chart?days=30`)
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (data) setChartData(data); })
      .catch(err => console.error("Chart fetch error:", err))
      .finally(() => setChartLoading(false));
  }, []);

  const statCards = [
    { label: "Total Users", value: stats.totalUsers, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Active Builders", value: stats.activeUsers, icon: Activity, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Yaps Posted", value: stats.totalYaps, icon: MessageCircle, color: "text-brand", bg: "bg-brand/10" },
    { label: "On-Chain Tx", value: stats.totalTx, icon: Zap, color: "text-purple-500", bg: "bg-purple-500/10" },
    { label: "QIE Tipped", value: Number(stats.totalQie).toFixed(2), icon: Coins, color: "text-gold", bg: "bg-gold/10", suffix: "QIE" },
    { label: "BROQ Tipped", value: Number(stats.totalBroq).toLocaleString("id-ID", { maximumFractionDigits: 0 }), icon: Coins, color: "text-purple-500", bg: "bg-purple-500/10", suffix: "BROQ" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:px-8">
        
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="size-5" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2">
              <BarChart3 className="size-6 text-brand" />
              Public Stats
            </h1>
            <p className="text-sm text-muted-foreground">Transparent, on-chain, verifiable. Updated in real-time.</p>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {statCards.map((card, i) => (
            <div key={i} className="rounded-2xl border border-border/50 bg-card/50 p-4 hover:bg-card/80 transition-colors">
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

        {/* Chart */}
        <div className="rounded-2xl border border-border/50 bg-card/50 p-5 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="size-5 text-brand" />
            <h2 className="font-semibold">Daily Activity (Last 30 Days)</h2>
          </div>
          {chartLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="size-8 animate-spin text-brand" />
            </div>
          ) : chartData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-muted-foreground text-sm">
              No activity data yet.
            </div>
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

        {/* Transparency Note */}
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex items-start gap-3">
          <ShieldCheck className="size-5 text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-emerald-500">Fully Transparent</h3>
            <p className="text-xs text-muted-foreground mt-1">
              All data is pulled directly from QIE Mainnet and our public API. You can verify every transaction on the{" "}
              <a href="https://mainnet.qie.digital" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                QIE Explorer
              </a>.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
