"use client";

import { ServerStatusBadge } from "@/components/StatusBadge";
import { formatUptime } from "@/lib/utils";
import NotConnectedBanner from "@/components/NotConnectedBanner";
import { useApi } from "@/lib/use-api";
import { mockMaster, mockReplicationSlots } from "@/lib/mock-data";

interface MasterData {
  master: typeof mockMaster;
  slots: typeof mockReplicationSlots;
  configReady: boolean;
}

export default function MasterPage() {
  const { data, loading, configReady } = useApi<MasterData>("/api/master");
  const s = data?.master ?? mockMaster;
  const slots = data?.slots ?? mockReplicationSlots;

  if (loading) {
    return (
      <div className="p-6 max-w-5xl mx-auto flex items-center justify-center h-64">
        <div className="text-sm text-zinc-400">Loading master data...</div>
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
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Master Server</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Primary database server details and configuration</p>
        </div>
        <ServerStatusBadge status={s.status} size="md" />
      </div>

      {/* Server Info */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">Server Information</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <div>
            <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Host</p>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 font-mono mt-1">{s.host}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Port</p>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 font-mono mt-1">{s.port}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Version</p>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 mt-1">PostgreSQL {s.version}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Uptime</p>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 mt-1">{formatUptime(s.uptime)}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Data Size</p>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 mt-1">{s.dataSize}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Timeline</p>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 font-mono mt-1">{s.timeline}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Connections</p>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 mt-1">{s.connections} / {s.maxConnections}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Current WAL LSN</p>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 font-mono mt-1">{s.walLocation}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Role</p>
            <p className="text-sm font-medium mt-1">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Primary (Master)
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Replication Slots */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Replication Slots</h2>
        <div className="space-y-3">
          {slots.map((slot) => (
            <div key={slot.name} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-white">{slot.name}</p>
                  <p className="text-xs text-zinc-500 font-mono">Database: {slot.database}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                    slot.active
                      ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
                      : "bg-zinc-500/15 text-zinc-600 border-zinc-500/30 dark:bg-zinc-500/10 dark:text-zinc-400"
                  }`}>
                    <span className={`w-1 h-1 rounded-full ${slot.active ? "bg-emerald-500" : "bg-zinc-400"}`} />
                    {slot.active ? "Active" : "Inactive"}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 capitalize">
                    {slot.slotType}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-zinc-400">WAL Status</span>
                  <p className="text-zinc-700 dark:text-zinc-300 font-medium capitalize">{slot.walStatus.replace("_", " ")}</p>
                </div>
                <div>
                  <span className="text-zinc-400">Lag</span>
                  <p className="text-zinc-700 dark:text-zinc-300 font-medium font-mono">
                    {slot.lagBytes >= 1048576
                      ? `${(slot.lagBytes / 1048576).toFixed(1)} MB`
                      : slot.lagBytes >= 1024
                        ? `${(slot.lagBytes / 1024).toFixed(1)} KB`
                        : `${slot.lagBytes} B`}
                  </p>
                </div>
                <div>
                  <span className="text-zinc-400">Restart LSN</span>
                  <p className="text-zinc-700 dark:text-zinc-300 font-medium font-mono">{slot.restartLSN}</p>
                </div>
                <div>
                  <span className="text-zinc-400">Flush LSN</span>
                  <p className="text-zinc-700 dark:text-zinc-300 font-medium font-mono">{slot.confirmedFlushLSN || "-"}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
