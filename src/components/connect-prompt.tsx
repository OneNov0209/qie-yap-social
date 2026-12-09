import { Link } from "@tanstack/react-router";
import { Wallet } from "lucide-react";

export function ConnectPrompt({ message = "Connect your wallet to interact" }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand/30 bg-brand-soft/20 p-8 text-center">
      <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-brand/10 text-brand">
        <Wallet className="size-6" />
      </div>
      <h3 className="font-display text-lg font-bold">{message}</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Connect your QIE Wallet to post, like, tip, and follow builders.
      </p>
      <Link
        to="/feed"
        className="mt-4 inline-block rounded-full bg-brand px-6 py-2 text-sm font-semibold text-white hover:bg-brand/90 transition-colors"
      >
        Connect Wallet
      </Link>
    </div>
  );
}
