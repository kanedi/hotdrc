"use client";

import type { PostgresServer, ReplicationStat } from "@/lib/types";
import { ServerStatusBadge, ReplicationStateBadge, SyncStateBadge } from "./StatusBadge";
import { formatUptime } from "@/lib/utils";

export function ServerCard({ server }: { server: PostgresServer }) {
  const isMaster = server.role === "master";

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 transition-all duration-200 hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className={`flex items-center justify-center w-9 h-9 rounded-lg ${
            isMaster ? "bg-amber-100 dark:bg-amber-500/10" : "bg-blue-100 dark:bg-blue-500/10"
          }`}>
            <svg className={`w-5 h-5 ${isMaster ? "text-amber-600 dark:text-amber-400" : "text-blue-600 dark:text-blue-400"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d={isMaster
                ? "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                : "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              } />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">{server.name}</p>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">{server.host}:{server.port}</p>
          </div>
        </div>
        <ServerStatusBadge status={server.status} size="md" />
      </div>

      {/* Specs */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        <div>
          <span className="text-zinc-400 dark:text-zinc-500">Role</span>
          <p className="text-zinc-700 dark:text-zinc-300 font-medium capitalize">{isMaster ? "Primary (Master)" : "Replica (Slave)"}</p>
        </div>
        <div>
          <span className="text-zinc-400 dark:text-zinc-500">Version</span>
          <p className="text-zinc-700 dark:text-zinc-300 font-medium">PostgreSQL {server.version}</p>
        </div>
        <div>
          <span className="text-zinc-400 dark:text-zinc-500">Uptime</span>
          <p className="text-zinc-700 dark:text-zinc-300 font-medium">{formatUptime(server.uptime)}</p>
        </div>
        <div>
          <span className="text-zinc-400 dark:text-zinc-500">Connections</span>
          <p className="text-zinc-700 dark:text-zinc-300 font-medium">{server.connections} / {server.maxConnections}</p>
        </div>
        <div>
          <span className="text-zinc-400 dark:text-zinc-500">Data Size</span>
          <p className="text-zinc-700 dark:text-zinc-300 font-medium">{server.dataSize}</p>
        </div>
        <div>
          <span className="text-zinc-400 dark:text-zinc-500">Timeline</span>
          <p className="text-zinc-700 dark:text-zinc-300 font-medium">{server.timeline}</p>
        </div>
      </div>
    </div>
  );
}

export function ReplicationStatCard({ stat }: { stat: ReplicationStat }) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-sm font-semibold text-zinc-900 dark:text-white">{stat.applicationName}</p>
          <p className="text-[11px] text-zinc-400 font-mono">{stat.clientAddr}:{stat.clientPort}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <ReplicationStateBadge state={stat.state} />
          <SyncStateBadge state={stat.syncState} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        <div>
          <span className="text-zinc-400 dark:text-zinc-500">Replay Lag</span>
          <p className="font-mono font-medium text-zinc-700 dark:text-zinc-300">{stat.replayLag}</p>
        </div>
        <div>
          <span className="text-zinc-400 dark:text-zinc-500">Write Lag</span>
          <p className="font-mono font-medium text-zinc-700 dark:text-zinc-300">{stat.writeLag}</p>
        </div>
        <div>
          <span className="text-zinc-400 dark:text-zinc-500">Flush Lag</span>
          <p className="font-mono font-medium text-zinc-700 dark:text-zinc-300">{stat.flushLag}</p>
        </div>
        <div>
          <span className="text-zinc-400 dark:text-zinc-500">Sync Priority</span>
          <p className="font-medium text-zinc-700 dark:text-zinc-300">{stat.syncPriority}</p>
        </div>
      </div>

      {/* LSN Positions */}
      <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-1">
        <div className="flex justify-between text-[10px] font-mono text-zinc-400">
          <span>Sent LSN:</span>
          <span className="text-zinc-600 dark:text-zinc-400">{stat.sentLsn}</span>
        </div>
        <div className="flex justify-between text-[10px] font-mono text-zinc-400">
          <span>Write LSN:</span>
          <span className="text-zinc-600 dark:text-zinc-400">{stat.writeLsn}</span>
        </div>
        <div className="flex justify-between text-[10px] font-mono text-zinc-400">
          <span>Flush LSN:</span>
          <span className="text-zinc-600 dark:text-zinc-400">{stat.flushLsn}</span>
        </div>
        <div className="flex justify-between text-[10px] font-mono text-zinc-400">
          <span>Replay LSN:</span>
          <span className="text-zinc-600 dark:text-zinc-400">{stat.replayLsn}</span>
        </div>
      </div>
    </div>
  );
}
