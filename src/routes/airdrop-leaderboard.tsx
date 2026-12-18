import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Trophy, RefreshCw, Sparkles, Gift, Ticket, Award } from "lucide-react";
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

interface TicketParticipant {
  id: string;
  display_name: string;
  qie_id: string | null;
  address: string;
  avatar_seed: string;
  total_tickets: number;
}

interface WinnerEntry {
  id: string;
  category: string;
  rank: number | null;
  prize_qie: number;
  published_at: string;
  display_name: string;
  qie_id: string | null;
  address: string;
  avatar_seed: string;
}

const PRIZES = [130, 90, 50, 16, 16, 16, 16, 16];

function AirdropLeaderboard() {
  const [activeTab, setActiveTab] = useState<"category1" | "category2" | "winners">("category1");

  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const [participants, setParticipants] = useState<TicketParticipant[]>([]);
  const [loadingParticipants, setLoadingParticipants] = useState(true);

  const [winners, setWinners] = useState<{
    published: boolean;
    published_at: string | null;
    category1: WinnerEntry[];
    category2: WinnerEntry[];
  }>({ published: false, published_at: null, category1: [], category2: [] });
  const [loadingWinners, setLoadingWinners] = useState(true);

  const loadCategory1 = async () => {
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

  const loadCategory2 = async () => {
    setLoadingParticipants(true);
    try {
      const res = await fetch(`${API_BASE}/airdrop/tickets-summary`);
      const json = await res.json();
      setParticipants(json.participants || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingParticipants(false);
    }
  };

  const loadWinners = async () => {
    setLoadingWinners(true);
    try {
      const res = await fetch(`${API_BASE}/airdrop/winners`);
      const json = await res.json();
      setWinners({
        published: json.published || false,
        published_at: json.published_at || null,
        category1: json.category1 || [],
        category2: json.category2 || [],
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingWinners(false);
    }
  };

  useEffect(() => {
    loadCategory1();
    loadCategory2();
    loadWinners();
  }, []);

  const refresh = () => {
    if (activeTab === "category1") loadCategory1();
    else if (activeTab === "category2") loadCategory2();
    else loadWinners();
  };

  const isLoading = activeTab === "category1" ? loading : activeTab === "category2" ? loadingParticipants : loadingWinners;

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
            onClick={refresh}
            className="inline-flex items-center gap-1.5 rounded-full border border-border/50 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted transition-colors"
          >
            <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 pt-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold mb-3">
            <Trophy className="size-3.5" />
            Airdrop Leaderboard
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
            🏆 Airdrop Festival 2026
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Period: Dec 20 – 30, 2026
          </p>
        </div>

        <div className="mb-6 grid grid-cols-3 gap-2 rounded-xl border border-border/50 bg-card/60 p-1">
          <button
            onClick={() => setActiveTab("category1")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition-colors",
              activeTab === "category1"
                ? "bg-brand text-white shadow-md"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Trophy className="size-4" />
            Category 1
          </button>
          <button
            onClick={() => setActiveTab("category2")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition-colors",
              activeTab === "category2"
                ? "bg-gold text-black shadow-md"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Gift className="size-4" />
            Category 2
          </button>
          <button
            onClick={() => setActiveTab("winners")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition-colors",
              activeTab === "winners"
                ? "bg-emerald-500 text-white shadow-md"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Award className="size-4" />
            Winners
          </button>
        </div>

        {activeTab === "category1" && (
          <>
            <div className="mb-4 rounded-xl border border-brand/30 bg-brand/5 p-3 text-xs text-muted-foreground">
              <strong className="text-foreground">Eligible:</strong> KYC + .qie + min. 5 Yaps · <strong className="text-foreground">Prize Pool:</strong> 350 QIE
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
                            <span className="font-bold truncate">{entry.display_name}</span>
                            {entry.qie_id && (
                              <span className="text-xs font-medium text-brand">@{entry.qie_id}</span>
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
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Points</div>
                          {prize && (
                            <div className="mt-1 text-xs font-bold text-gold">🏆 {prize} QIE</div>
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
            </div>
          </>
        )}

        {activeTab === "category2" && (
          <>
            <div className="mb-4 rounded-xl border border-gold/30 bg-gold/5 p-3 text-xs text-muted-foreground">
              <strong className="text-foreground">Raffle:</strong> 15 winners @ 10 QIE each · <strong className="text-foreground">Max 3 tickets/day per user</strong>
            </div>

            {loadingParticipants ? (
              <div className="flex justify-center py-20">
                <Loader2 className="size-8 animate-spin text-gold" />
              </div>
            ) : participants.length === 0 ? (
              <div className="rounded-2xl border border-border/50 bg-card/60 p-10 text-center">
                <p className="text-muted-foreground">
                  No tickets claimed yet. Post a Yap with today's topic hashtag to earn tickets!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {participants.map((p, i) => (
                  <div key={p.id} className="rounded-2xl border border-border/50 bg-card/60 p-4 sm:p-5 transition-all hover:border-gold/40">
                    <div className="flex items-center gap-4">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold/10 font-bold text-sm text-gold">
                        #{i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-bold truncate">{p.display_name}</span>
                          {p.qie_id && <span className="text-xs font-medium text-brand">@{p.qie_id}</span>}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5 font-mono">
                          {p.address.slice(0, 6)}…{p.address.slice(-4)}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-display text-2xl font-extrabold text-gold flex items-center gap-1.5 justify-end">
                          <Ticket className="size-5" />
                          {p.total_tickets}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {p.total_tickets === 1 ? "Ticket" : "Tickets"}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-10 rounded-2xl border border-border/50 bg-card/60 p-6 text-sm text-muted-foreground">
              <h3 className="font-semibold text-foreground mb-2">🎟️ How Tickets Work</h3>
              <ul className="space-y-1 list-disc list-inside">
                <li>Post a Yap with that day's topic hashtag → <strong className="text-gold">+1 ticket</strong></li>
                <li>Max <strong className="text-foreground">3 tickets per day</strong> per user</li>
                <li>Must be KYC verified + have a .qie name</li>
                <li>Winners chosen <strong className="text-foreground">randomly</strong> at event end</li>
                <li>Each winner receives <strong className="text-gold">10 QIE</strong></li>
              </ul>
            </div>
          </>
        )}

        {activeTab === "winners" && (
          <>
            {loadingWinners ? (
              <div className="flex justify-center py-20">
                <Loader2 className="size-8 animate-spin text-emerald-500" />
              </div>
            ) : !winners.published ? (
              <div className="rounded-2xl border border-border/50 bg-card/60 p-10 text-center">
                <Award className="mx-auto size-12 text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground font-semibold">
                  Winners not published yet
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Winners will be announced after event ends (Dec 30, 2026)
                </p>
              </div>
            ) : (
              <>
                <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-center">
                  <p className="text-sm font-semibold text-emerald-400">
                    ✅ Winners announced
                  </p>
                  {winners.published_at && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Published: {new Date(winners.published_at).toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" })}
                    </p>
                  )}
                </div>

                <div className="mb-8">
                  <h2 className="font-display text-xl font-bold flex items-center gap-2 mb-4">
                    <Trophy className="size-5 text-brand" />
                    Category 1 — Creator Leaderboard Winners
                  </h2>
                  {winners.category1.length === 0 ? (
                    <div className="rounded-xl border border-border/50 bg-card/60 p-6 text-center text-sm text-muted-foreground">
                      No winners in this category
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {winners.category1.map((w) => (
                        <div
                          key={w.id}
                          className={cn(
                            "rounded-2xl border p-4 transition-all",
                            w.rank === 1 && "border-gold/60 bg-gold/10",
                            w.rank === 2 && "border-slate-400/40 bg-slate-400/5",
                            w.rank === 3 && "border-orange-500/40 bg-orange-500/5",
                            (w.rank || 99) > 3 && "border-border/50 bg-card/60"
                          )}
                        >
                          <div className="flex items-center gap-4">
                            <div className="text-2xl shrink-0">
                              {w.rank === 1 && "🥇"}
                              {w.rank === 2 && "🥈"}
                              {w.rank === 3 && "🥉"}
                              {(w.rank || 99) > 3 && <span className="font-bold text-muted-foreground text-base">#{w.rank}</span>}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="font-bold truncate">{w.display_name}</span>
                                {w.qie_id && <span className="text-xs font-medium text-brand">@{w.qie_id}</span>}
                              </div>
                              <div className="text-xs text-muted-foreground mt-0.5 font-mono">
                                {w.address.slice(0, 6)}…{w.address.slice(-4)}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-display text-xl font-extrabold text-gold">
                                {w.prize_qie} QIE
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mb-8">
                  <h2 className="font-display text-xl font-bold flex items-center gap-2 mb-4">
                    <Gift className="size-5 text-gold" />
                    Category 2 — Daily Topic Bounty Winners
                  </h2>
                  {winners.category2.length === 0 ? (
                    <div className="rounded-xl border border-border/50 bg-card/60 p-6 text-center text-sm text-muted-foreground">
                      No winners in this category
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {winners.category2.map((w) => (
                        <div
                          key={w.id}
                          className="rounded-2xl border border-gold/40 bg-gold/5 p-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold/20 font-bold text-sm text-gold">
                              #{w.rank}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2">
                                <span className="font-bold text-sm truncate">{w.display_name}</span>
                                {w.qie_id && <span className="text-xs font-medium text-brand">@{w.qie_id}</span>}
                              </div>
                              <div className="text-xs text-muted-foreground font-mono">
                                {w.address.slice(0, 6)}…{w.address.slice(-4)}
                              </div>
                            </div>
                            <div className="font-display text-lg font-extrabold text-gold shrink-0">
                              {w.prize_qie} QIE
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-border/50 bg-card/60 p-6 text-sm text-muted-foreground text-center">
                  <p>
                    🎉 Congratulation to all winners! Prize distribution will be processed by <strong className="text-foreground">QIE Yap team</strong>.
                  </p>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
