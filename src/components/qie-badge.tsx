import { BadgeCheck, ShieldCheck, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { QieBadge } from "@/lib/posts";

export function QieBadgeChip({ badge }: { badge: QieBadge }) {
  if (badge === "none") return null;

  if (badge === "elite") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-2 py-0.5 text-[10px] font-bold text-purple-500 border border-purple-500/20">
        <Crown className="size-3" />
        QIE ID Elite
      </span>
    );
  }

  if (badge === "trusted") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-gold/10 px-2 py-0.5 text-[10px] font-bold text-gold border border-gold/20">
        <ShieldCheck className="size-3" />
        QIE ID Trusted
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">
      <BadgeCheck className="size-3" />
      QIE ID Verified
    </span>
  );
}
