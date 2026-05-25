import type { ServerStatus, ReplicationStat } from "@/lib/types";

const statusColors: Record<ServerStatus, string> = {
  healthy: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
  degraded: "bg-amber-500/15 text-amber-600 border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400",
  down: "bg-red-500/15 text-red-600 border-red-500/30 dark:bg-red-500/10 dark:text-red-400",
  recovering: "bg-blue-500/15 text-blue-600 border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400",
};

const statusDots: Record<ServerStatus, string> = {
  healthy: "bg-emerald-500",
  degraded: "bg-amber-500",
  down: "bg-red-500",
  recovering: "bg-blue-500",
};

const stateColors: Record<ReplicationStat["state"], string> = {
  streaming: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
  catchup: "bg-amber-500/15 text-amber-600 border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400",
  startup: "bg-blue-500/15 text-blue-600 border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400",
  backup: "bg-purple-500/15 text-purple-600 border-purple-500/30 dark:bg-purple-500/10 dark:text-purple-400",
  stopping: "bg-red-500/15 text-red-600 border-red-500/30 dark:bg-red-500/10 dark:text-red-400",
};

const syncColors: Record<ReplicationStat["syncState"], string> = {
  sync: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
  potential: "bg-blue-500/15 text-blue-600 border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400",
  async: "bg-zinc-500/15 text-zinc-600 border-zinc-500/30 dark:bg-zinc-500/10 dark:text-zinc-400",
};

export function ServerStatusBadge({
  status,
  size = "sm",
}: {
  status: ServerStatus;
  size?: "sm" | "md";
}) {
  const dotSize = size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2";
  const textSize = size === "sm" ? "text-[10px]" : "text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-medium ${statusColors[status]} ${textSize}`}
    >
      <span className={`rounded-full ${statusDots[status]} ${dotSize}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export function ReplicationStateBadge({
  state,
}: {
  state: ReplicationStat["state"];
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${stateColors[state]}`}
    >
      {state.charAt(0).toUpperCase() + state.slice(1)}
    </span>
  );
}

export function SyncStateBadge({
  state,
}: {
  state: ReplicationStat["syncState"];
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${syncColors[state]}`}
    >
      {state === "sync" ? "Synchronous" : state === "potential" ? "Potential" : "Asynchronous"}
    </span>
  );
}
