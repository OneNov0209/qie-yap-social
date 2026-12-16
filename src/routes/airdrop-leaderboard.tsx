import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Trophy, RefreshCw, Sparkles } from "lucide-react";
import { API_BASE } from "@/lib/posts";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/airdrop-leaderboard")({
  component: AirdropLeaderboard,
});

interface LeaderboardEntry {
  id: string;
  address: string;
  display_name: string;
  username: string;
  avatar_seed: string;
  qie_id: string | null;
  qie_pass_verified: boolean;
  post_points: number;
  like_points: number;
  reply_points: number;
  repost_points: number;
  tip_points: number;
  total_score: number;
  total_yaps: number;
}

const PRIZES = [130, 90, 50, 16, 16, 16, 16, 16];

function AirdropLeaderboard() {
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/airdrop/leaderboard`);
      const json = await res.json();
      setData(json.leaderboard || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <div className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <Link
            to="/airdrop"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to Airdrop
          </Link>
          <button
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-full border border-border/50 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted transition-colors"
          >
            <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 pt-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold mb-3">
            <Trophy className="size-3.5" />
            Category 1 Leaderboard
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
            🏆 Airdrop Festival 2026
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Period: Dec 20 – 30, 2026 · Eligible: KYC + .qie + min. 5 Yaps
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="size-8 animate-spin text-brand" />
          </div>
        ) : data.length === 0 ? (
          <div className="rounded-2xl border border-border/50 bg-card/60 p-10 text-center">
            <p className="text-muted-foreground">
              No eligible participants yet. Start yapping to climb the leaderboard!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.map((entry, i) => {
              const prize = PRIZES[i];
              return (
                <div
                  key={entry.id}
                  className={cn(
                    "rounded-2xl border p-4 sm:p-5 transition-all",
                    i === 0 && "border-gold/50 bg-gold/5",
                    i === 1 && "border-slate-400/40 bg-slate-400/5",
                    i === 2 && "border-orange-500/40 bg-orange-500/5",
                    i > 2 && "border-border/50 bg-card/60"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted font-bold text-sm">
                      #{i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-bold truncate">
                          {entry.display_name}
                        </span>
                        {entry.qie_id && (
                          <span className="text-xs font-medium text-brand">
                            @{entry.qie_id}
                          </span>
                        )}
                        {entry.qie_pass_verified && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                            <Sparkles className="size-2.5" />
                            KYC
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground mt-1">
                        <span>📝 {entry.total_yaps} Yaps</span>
                        <span>💬 {entry.reply_points}p</span>
                        <span>❤️ {entry.like_points}p</span>
                        <span>🔁 {entry.repost_points}p</span>
                        <span>💎 {entry.tip_points}p</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display text-2xl font-extrabold text-brand">
                        {entry.total_score}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Points
                      </div>
                      {prize && (
                        <div className="mt-1 text-xs font-bold text-gold">
                          🏆 {prize} QIE
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-10 rounded-2xl border border-border/50 bg-card/60 p-6 text-sm text-muted-foreground">
          <h3 className="font-semibold text-foreground mb-2">📋 Scoring Rules</h3>
          <ul className="space-y-1 list-disc list-inside">
            <li>Quality Yap (min. 50 chars): <strong className="text-brand">+10 points</strong></li>
            <li>Like received (unique): <strong className="text-brand">+2 points</strong></li>
            <li>Reply received: <strong className="text-brand">+5 points</strong></li>
            <li>Repost received: <strong className="text-brand">+15 points</strong></li>
            <li>QIE Tip received (min. 0.1 QIE, non-self): <strong className="text-brand">+20 points</strong></li>
          </ul>
          <p className="mt-3 text-xs">
            Data is pulled directly from backend — 100% transparent, no manipulation.
          </p>
        </div>
      </div>
    </div>
  );
}
