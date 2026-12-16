import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Trophy, Calendar, ShieldCheck, Sparkles, ArrowLeft, Gift, Flame, AlertTriangle, Loader2 } from "lucide-react";
import { API_BASE } from "@/lib/posts";

export const Route = createFileRoute("/airdrop")({
  component: AirdropPage,
});

function DailyTopicCard() {
  const [topic, setTopic] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/airdrop/daily-topic`)
      .then(res => res.json())
      .then(data => setTopic(data.topic))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mt-4 rounded-xl border border-border/50 bg-background/40 p-4 text-center text-sm text-muted-foreground flex items-center justify-center gap-2">
        <Loader2 className="size-4 animate-spin" />
        Loading today's topic...
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="mt-4 rounded-xl border border-border/50 bg-background/40 p-4 text-center text-sm text-muted-foreground">
        📅 No topic scheduled for today. Stay tuned!
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border-2 border-brand/40 bg-gradient-to-r from-brand/10 to-gold/10 p-5">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand mb-2">
        <Sparkles className="size-3.5" />
        Today's Topic — Day {topic.day_number}
      </div>
      <p className="font-display text-lg font-bold text-foreground">
        {topic.topic_text}
      </p>
      <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand/20 px-3 py-1 text-sm font-bold text-brand">
        {topic.hashtag}
      </div>
    </div>
  );
}

function AirdropPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <div className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <Link
            to="/feed"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to Feed
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand border border-brand/20">
            <Sparkles className="size-3.5" />
            Official Event
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 pt-8">
        <div className="relative overflow-hidden rounded-3xl border border-brand/30 bg-gradient-to-br from-brand/20 via-card to-card p-8 shadow-2xl">
          <div className="absolute -top-24 -right-24 size-64 rounded-full bg-brand/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 size-64 rounded-full bg-gold/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold mb-4">
              <Trophy className="size-3.5" />
              Airdrop Festival 2026
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground">
              🚀 QIE YAP AIRDROP FESTIVAL 2026
            </h1>
            <p className="mt-3 text-lg text-muted-foreground max-w-2xl">
              Celebrating QIE Yap's win at QIE Hackathon 3.0! Experience the on-chain reputation layer firsthand with a transparent, manipulation-free airdrop driven by pure feed data.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div className="rounded-2xl border border-border/60 bg-background/50 px-5 py-3">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Pool</p>
                <p className="font-display text-2xl font-bold text-brand">500 QIE</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background/50 px-5 py-3">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Period</p>
                <p className="font-display text-lg font-bold text-foreground">Dec 20 – 30, 2026</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border/50 bg-card p-6">
            <div className="flex items-center gap-2 text-brand font-bold mb-2">
              <Flame className="size-5" />
              Category 1 — Creator Leaderboard
            </div>
            <p className="text-3xl font-display font-extrabold">350 QIE</p>
            <p className="text-sm text-muted-foreground mt-1">Top 10 creators by organic engagement score</p>
          </div>
          <div className="rounded-2xl border border-border/50 bg-card p-6">
            <div className="flex items-center gap-2 text-gold font-bold mb-2">
              <Gift className="size-5" />
              Category 2 — Daily Topic Bounty
            </div>
            <p className="text-3xl font-display font-extrabold">150 QIE</p>
            <p className="text-sm text-muted-foreground mt-1">15 winners @ 10 QIE each via daily raffle</p>
          </div>
        </div>

        <section className="mt-10 rounded-2xl border border-border/50 bg-card/60 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold flex items-center gap-2">
            📋 Category 1: Creator Engagement Leaderboard
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Winners are determined by <strong className="text-foreground">organic activity score</strong> during the event period.
          </p>

          <h3 className="mt-6 text-lg font-semibold">Point System</h3>
          <div className="mt-3 overflow-hidden rounded-xl border border-border/50">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                <tr>
                  <td className="px-4 py-3">Create a quality Yap (min. 50 characters)</td>
                  <td className="px-4 py-3 text-right font-bold text-brand">+10</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Receive a Like (unique account)</td>
                  <td className="px-4 py-3 text-right font-bold text-brand">+2</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Receive a Reply</td>
                  <td className="px-4 py-3 text-right font-bold text-brand">+5</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Receive a QIE/BROQ Tip (min. 0.1 QIE)</td>
                  <td className="px-4 py-3 text-right font-bold text-brand">+20</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Get Reposted by others</td>
                  <td className="px-4 py-3 text-right font-bold text-brand">+15</td>
                </tr>
                <tr className="bg-gold/5">
                  <td className="px-4 py-3 font-medium">Bonus: Engagement from QIE ID Trusted/Elite</td>
                  <td className="px-4 py-3 text-right font-bold text-gold">1.5x weight</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="mt-6 text-lg font-semibold">Prize Distribution (350 QIE total)</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-gold/40 bg-gold/10 p-4 text-center">
              <p className="text-2xl">🥇</p>
              <p className="text-xs text-muted-foreground mt-1">1st Place</p>
              <p className="font-display text-xl font-bold text-gold">130 QIE</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/40 p-4 text-center">
              <p className="text-2xl">🥈</p>
              <p className="text-xs text-muted-foreground mt-1">2nd Place</p>
              <p className="font-display text-xl font-bold">90 QIE</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/40 p-4 text-center">
              <p className="text-2xl">🥉</p>
              <p className="text-xs text-muted-foreground mt-1">3rd Place</p>
              <p className="font-display text-xl font-bold">50 QIE</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/40 p-4 text-center">
              <p className="text-2xl">🏅</p>
              <p className="text-xs text-muted-foreground mt-1">4th–8th Place</p>
              <p className="font-display text-xl font-bold">16 QIE each</p>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-border/50 bg-card/60 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold flex items-center gap-2">
            📅 Category 2: Daily Topic Bounty (150 QIE)
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Every day for 11 days, QIE Yap will release a <strong className="text-foreground">Daily Topic</strong> on the feed and X. Participants who create an original Yap matching the topic will receive <strong className="text-brand">1 raffle ticket</strong>.
          </p>

          <DailyTopicCard />

          <h3 className="mt-5 text-lg font-semibold">How to Participate</h3>
          <ol className="mt-2 space-y-2 text-sm text-muted-foreground list-decimal list-inside">
            <li>Follow the official <strong className="text-foreground">@QieYap</strong> account</li>
            <li>Create an original Yap using that day's topic hashtag (e.g., <code className="rounded bg-muted px-1.5 py-0.5 text-brand">#QieYapDay1</code>)</li>
            <li>Minimum 1 Yap per day = 1 ticket. Max 3 tickets/day for fairness.</li>
          </ol>

          <div className="mt-5 rounded-xl border border-brand/30 bg-brand/5 p-4">
            <p className="text-sm">
              <strong className="text-brand">Raffle:</strong> At the end of the event (Dec 30, 2026), 15 winners will be randomly selected using a verifiable random system from the ticket pool. Each winner receives <strong className="text-foreground">10 QIE</strong> (Total 150 QIE).
            </p>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold flex items-center gap-2 text-destructive">
            <ShieldCheck className="size-6" />
            🛡️ Requirements & Anti-Farming (MANDATORY)
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            To maintain pure data and prevent bots/sybil attacks:
          </p>
          <ul className="mt-4 space-y-3 text-sm">
            {[
              ["Account Requirements:", "Must have a .qie name and completed QIE ID KYC (at least QIE ID Verified badge)."],
              ["Minimum Activity:", "At least 5 original Yaps during the event period (not 'gm' replies or spam)."],
              ["Quality Content:", "Yaps must be relevant, non-plagiarized, and not hashtag spam."],
              ["Unique Engagement:", "Likes/Replies from the same account count only once. Accounts detected as bots/farming will be disqualified."],
              ["Valid Tips:", "Tips count only if the on-chain transaction succeeded (valid tx hash) and is not a self-tip."],
            ].map(([title, desc], i) => (
              <li key={i} className="flex items-start gap-2.5">
                <AlertTriangle className="size-4 text-destructive shrink-0 mt-0.5" />
                <span className="text-muted-foreground">
                  <strong className="text-foreground">{title}</strong> {desc}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8 rounded-2xl border border-border/50 bg-card/60 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold flex items-center gap-2">
            <Calendar className="size-6 text-brand" />
            📌 Key Dates
          </h2>
          <div className="mt-4 space-y-3">
            {[
              ["Dec 20, 2026, 00:00 UTC", "Event starts", "text-brand"],
              ["Dec 30, 2026, 23:59 UTC", "Event ends (data snapshot)", "text-gold"],
              ["Jan 1–2, 2027", "Data verification & winner announcement", "text-foreground"],
              ["Jan 3, 2027", "QIE prize distribution to winners' wallets", "text-emerald-400"],
            ].map(([date, label, color], i) => (
              <div key={i} className="flex items-center justify-between gap-4 rounded-xl border border-border/40 bg-background/40 px-4 py-3">
                <span className="text-sm font-semibold text-muted-foreground">{date}</span>
                <span className={`text-sm font-bold ${color}`}>{label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-brand/40 bg-gradient-to-r from-brand/10 to-gold/10 p-6 sm:p-8 text-center">
          <h2 className="font-display text-xl font-bold flex items-center justify-center gap-2">
            🔗 Leaderboard Tracking
          </h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-2xl mx-auto">
            The real-time Airdrop leaderboard is available on the <code className="rounded bg-muted px-1.5 py-0.5 text-brand">/airdrop-leaderboard</code> page of QIE Yap (and periodically announced on X @QieYap). All data is pulled directly from the backend — <strong className="text-foreground">no manipulation</strong>.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              to="/airdrop-leaderboard"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF0A6C] to-[#0040FF] px-6 py-3 font-bold text-white shadow-lg shadow-brand/25 transition-all hover:scale-105"
            >
              <Trophy className="size-4" />
              View Airdrop Leaderboard
            </Link>
            <Link
              to="/feed"
              className="inline-flex items-center gap-2 rounded-xl border border-border px-6 py-3 font-semibold text-foreground hover:bg-muted transition-colors"
            >
              Start Yapping
            </Link>
          </div>
        </section>

        <div className="mt-10 text-center text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">
            Start yapping, build your on-chain reputation, and win a share of 500 QIE! 🚀💎
          </p>
          <p className="mt-1 italic">
            QIE Yap — The On-Chain Reputation Layer for QIE Ecosystem.
          </p>
        </div>
      </div>
    </div>
  );
}
