"use client";

import { ReplicationLagChart } from "@/components/ReplicationLagChart";
import { ReplicationStatCard } from "@/components/ServerCard";
import NotConnectedBanner from "@/components/NotConnectedBanner";
import { useApi } from "@/lib/use-api";
import {
  mockReplicationStats,
  mockReplicationSlots,
  mockReplicationHistory,
} from "@/lib/mock-data";

interface ReplicationData {
  replicationStats: typeof mockReplicationStats;
  replicationSlots: typeof mockReplicationSlots;
  replicationHistory: typeof mockReplicationHistory;
  configReady: boolean;
}

export default function ReplicationPage() {
  const { data, loading, configReady } = useApi<ReplicationData>("/api/replication");

  const replicationStats = data?.replicationStats ?? mockReplicationStats;
  const replicationSlots = data?.replicationSlots ?? mockReplicationSlots;
  const replicationHistory = data?.replicationHistory ?? mockReplicationHistory;

  if (loading) {
    return (
      <div className="p-6 max-w-5xl mx-auto flex items-center justify-center h-64">
        <div className="text-sm text-zinc-400">Loading replication data...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Not Connected Banner */}
      <NotConnectedBanner configReady={configReady} />

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Replication Stream</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Real-time replication monitoring from master to slave replicas
        </p>
      </div>

      {/* Replication Flow Visualization */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">Replication Pipeline</h2>

        {/* WAL Pipeline Diagram */}
        <div className="space-y-4">
          {/* WAL Generated */}
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-500/10 shrink-0">
              <svg className="w-5 h-5 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-zinc-900 dark:text-white">WAL Generated</p>
                <span className="text-xs text-zinc-400 font-mono">{replicationSlots[0]?.restartLSN ? `${replicationSlots[0].restartLSN} (slot)` : 'N/A'}</span>
              </div>
              <div className="mt-1 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full w-full bg-amber-400 rounded-full" style={{ width: "100%" }} />
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <svg className="w-5 h-5 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>

          {/* WAL Sent */}
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-500/10 shrink-0">
              <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-zinc-900 dark:text-white">WAL Sent to Replicas</p>
                <span className="text-xs text-zinc-400 font-mono">{mockReplicationStats[0].sentLsn}</span>
              </div>
              <div className="mt-1 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-400 rounded-full" style={{ width: "98%" }} />
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <svg className="w-5 h-5 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>

          {/* WAL Received & Flushed */}
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-violet-100 dark:bg-violet-500/10 shrink-0">
              <svg className="w-5 h-5 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-zinc-900 dark:text-white">WAL Received & Flushed</p>
                <span className="text-xs text-zinc-400 font-mono">{mockReplicationStats[0].flushLsn}</span>
              </div>
              <div className="mt-1 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-violet-400 rounded-full" style={{ width: "97%" }} />
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <svg className="w-5 h-5 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>

          {/* WAL Replayed */}
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-500/10 shrink-0">
              <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-zinc-900 dark:text-white">WAL Replayed (Applied)</p>
                <span className="text-xs text-zinc-400 font-mono">{mockReplicationStats[0].replayLsn}</span>
              </div>
              <div className="mt-1 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400 rounded-full" style={{ width: "96%" }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lag Chart */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Replication Lag Over Time</h2>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Sync replica
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Async replica
            </span>
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <ReplicationLagChart data={replicationHistory} height={220} />
        </div>
      </div>

      {/* Active Replication Streams */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Active Replication Streams</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {replicationStats.map((stat) => (
            <ReplicationStatCard key={stat.pid} stat={stat} />
          ))}
        </div>
      </div>

      {/* Replication Slots */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Replication Slots</h2>
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800">
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Slot Name</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Type</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Active</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Lag</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">WAL Status</th>
              </tr>
            </thead>
            <tbody>
              {replicationSlots.map((slot) => (
                <tr key={slot.name} className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-zinc-800 dark:text-zinc-200">{slot.name}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 capitalize">
                      {slot.slotType}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      slot.active ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${slot.active ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-600"}`} />
                      {slot.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                    {slot.lagBytes >= 1048576
                      ? `${(slot.lagBytes / 1048576).toFixed(1)} MB`
                      : slot.lagBytes >= 1024
                        ? `${(slot.lagBytes / 1024).toFixed(1)} KB`
                        : `${slot.lagBytes} B`}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      slot.walStatus === "reserved"
                        ? "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                        : slot.walStatus === "extreme"
                          ? "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                          : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                    }`}>
                      {slot.walStatus.charAt(0).toUpperCase() + slot.walStatus.slice(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
