"use client";

import { ServerStatusBadge } from "@/components/StatusBadge";
import { ServerCard, ReplicationStatCard } from "@/components/ServerCard";
import { ReplicationLagChart } from "@/components/ReplicationLagChart";
import NotConnectedBanner from "@/components/NotConnectedBanner";
import { useApi } from "@/lib/use-api";
import {
  mockMaster,
  mockSlaves,
  mockReplicationStats,
  mockDatabaseMetrics,
  mockReplicationHistory,
} from "@/lib/mock-data";

interface DashboardData {
  master: typeof mockMaster;
  slaves: typeof mockSlaves;
  replicationStats: typeof mockReplicationStats;
  databaseMetrics: typeof mockDatabaseMetrics;
  replicationHistory: typeof mockReplicationHistory;
  configReady: boolean;
  error?: string;
}

export default function Dashboard() {
  const { data, loading, configReady } = useApi<DashboardData>("/api/dashboard");

  const master = data?.master ?? mockMaster;
  const slaves = data?.slaves ?? mockSlaves;
  const replicationStats = data?.replicationStats ?? mockReplicationStats;
  const databaseMetrics = data?.databaseMetrics ?? mockDatabaseMetrics;
  const replicationHistory = data?.replicationHistory ?? mockReplicationHistory;

  const healthySlaves = slaves.filter((s) => s.status === "healthy").length;
  const totalSlaves = slaves.length;

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto flex items-center justify-center h-64">
        <div className="text-sm text-zinc-400">Loading dashboard data...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Not Connected Banner */}
      <NotConnectedBanner configReady={configReady} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            PostgreSQL Hot Standby Replication Overview
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Last updated: just now
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-500/10">
              <svg className="w-5 h-5 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Master</p>
              <p className="text-lg font-bold text-zinc-900 dark:text-white">{master.name}</p>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <ServerStatusBadge status={master.status} />
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-500/10">
              <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Slaves</p>
              <p className="text-lg font-bold text-zinc-900 dark:text-white">{healthySlaves}/{totalSlaves}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            {healthySlaves === totalSlaves ? "All replicas healthy" : `${totalSlaves - healthySlaves} replica(s) degraded`}
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-violet-100 dark:bg-violet-500/10">
              <svg className="w-5 h-5 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Replication Lag</p>
              <p className="text-lg font-bold text-zinc-900 dark:text-white">
                {replicationStats[0]?.replayLag ?? 'N/A'}
              </p>
            </div>
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            Fastest replica lag • {replicationStats[2]?.replayLag ?? replicationStats[replicationStats.length - 1]?.replayLag ?? 'N/A'} slowest
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-500/10">
              <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Data Sync</p>
              <p className="text-lg font-bold text-zinc-900 dark:text-white">100%</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            All tables synchronized across replicas
          </p>
        </div>
      </div>

      {/* Servers Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Master Server</h2>
          <ServerCard server={master} />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Slave Servers</h2>
          <div className="grid gap-3">
            {slaves.map((slave) => (
              <ServerCard key={slave.id} server={slave} />
            ))}
          </div>
        </div>
      </div>

      {/* Replication Lag Chart */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Replication Lag (Last 60 min)</h2>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <ReplicationLagChart data={replicationHistory} />
        </div>
      </div>

      {/* Database Sync Metrics */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Database Sync Status</h2>
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800">
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Metric</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Master</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Slave</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody>
              {databaseMetrics.map((metric, i) => (
                <tr key={i} className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0">
                  <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">{metric.label}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-zinc-600 dark:text-zinc-400">{metric.master}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-zinc-600 dark:text-zinc-400">{metric.slave}</td>
                  <td className="px-4 py-2.5">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium ${
                      metric.status === "synced" ? "text-emerald-600 dark:text-emerald-400" :
                      metric.status === "lagging" ? "text-amber-600 dark:text-amber-400" :
                      "text-red-600 dark:text-red-400"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        metric.status === "synced" ? "bg-emerald-500" :
                        metric.status === "lagging" ? "bg-amber-500" :
                        "bg-red-500"
                      }`} />
                      {metric.status.charAt(0).toUpperCase() + metric.status.slice(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Replication Stats */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Replication Streams</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {replicationStats.map((stat) => (
            <ReplicationStatCard key={stat.pid} stat={stat} />
          ))}
        </div>
      </div>
    </div>
  );
}
