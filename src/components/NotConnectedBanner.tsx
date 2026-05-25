"use client";

import Link from "next/link";

interface Props {
  configReady: boolean;
  compact?: boolean;
}

export default function NotConnectedBanner({ configReady, compact }: Props) {
  if (configReady) return null;

  return (
    <div className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/5 overflow-hidden">
      <div className={"flex items-start gap-3 " + (compact ? "p-3" : "p-4")}>
        <div className={"flex items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-500/10 shrink-0 " + (compact ? "w-8 h-8" : "w-9 h-9")}>
          <svg className={"text-amber-600 dark:text-amber-400 " + (compact ? "w-4 h-4" : "w-5 h-5")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className={"font-semibold text-amber-800 dark:text-amber-300 " + (compact ? "text-xs" : "text-sm")}>
            {compact ? "Showing Demo Data" : "No Database Connection"}
          </p>
          <p className={"text-amber-700 dark:text-amber-400 mt-0.5 " + (compact ? "text-[10px]" : "text-xs")}>
            {compact
              ? "Simulated data for preview. "
              : "You haven't connected to any database yet. Showing simulated demo data. "}
            <Link href="/connect" className="underline font-medium hover:text-amber-900 dark:hover:text-amber-300 transition-colors">
              {compact ? "Connect →" : "Connect to a real database →"}
            </Link>
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Demo</span>
        </div>
      </div>
    </div>
  );
}
