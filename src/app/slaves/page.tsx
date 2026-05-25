"use client";

import { ServerCard, ReplicationStatCard } from "@/components/ServerCard";
import NotConnectedBanner from "@/components/NotConnectedBanner";
import { useApi } from "@/lib/use-api";
import { mockSlaves, mockReplicationStats } from "@/lib/mock-data";

interface SlavesData {
  slaves: typeof mockSlaves;
  replicationStats: typeof mockReplicationStats;
  configReady: boolean;
}

export default function SlavesPage() {
  const { data, loading, configReady } = useApi<SlavesData>("/api/slaves");
  const slaves = data?.slaves ?? mockSlaves;
  const replicationStats = data?.replicationStats ?? mockReplicationStats;

  if (loading) {
    return (
      <div className="p-6 max-w-5xl mx-auto flex items-center justify-center h-64">
        <div className="text-sm text-zinc-400">Loading slave data...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Not Connected Banner */}
      <NotConnectedBanner configReady={configReady} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Slave Servers</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Replica servers — hot standby for high availability
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-500">
          <span className="font-semibold text-zinc-900 dark:text-white">{slaves.length}</span> replicas
        </div>
      </div>

      {/* Architecture Diagram */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">Replication Topology</h2>
        <div className="flex items-center justify-center gap-3 py-4">
          {/* Master */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-amber-100 dark:bg-amber-500/10 border-2 border-amber-300 dark:border-amber-500/30">
              <svg className="w-8 h-8 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Master</span>
            <span className="text-[10px] text-zinc-400">Writes</span>
          </div>

          {/* Arrow */}
          <div className="flex flex-col items-center">
            <svg className="w-8 h-8 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
            <span className="text-[10px] text-zinc-400 font-mono -mt-1">Streaming Replication</span>
          </div>

          {/* Slaves */}
          {slaves.map((slave, i) => (
            <div key={slave.id} className="flex flex-col items-center gap-2">
              <div className={`flex items-center justify-center w-16 h-16 rounded-xl border-2 ${
                slave.status === "healthy"
                  ? "bg-blue-100 dark:bg-blue-500/10 border-blue-300 dark:border-blue-500/30"
                  : "bg-amber-100 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/30"
              }`}>
                <svg className={`w-8 h-8 ${
                  slave.status === "healthy" ? "text-blue-600 dark:text-blue-400" : "text-amber-600 dark:text-amber-400"
                }`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Slave {i + 1}</span>
              <span className="text-[10px] text-zinc-400">{slave.name.split("-").slice(0, 3).join("-")}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Slave Cards */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Replica Details</h2>
        <div className="grid gap-4">
          {slaves.map((slave, i) => (
            <div key={slave.id}>
              <div className="text-xs font-medium text-zinc-400 mb-2 font-mono">
                Replica #{i + 1}
              </div>
              <ServerCard server={slave} />
            </div>
          ))}
        </div>
      </div>

      {/* Replication Stats */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Replication Stream Details</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {replicationStats.map((stat) => (
            <ReplicationStatCard key={stat.pid} stat={stat} />
          ))}
        </div>
      </div>
    </div>
  );
}
