"use client";

import { useState, useEffect } from "react";
import { ServerStatusBadge } from "@/components/StatusBadge";
import NotConnectedBanner from "@/components/NotConnectedBanner";
import { mockMaster, mockSlaves, mockFailoverEvents } from "@/lib/mock-data";
import { formatTime, formatDuration } from "@/lib/utils";

export default function FailoverPage() {
  const [showPromoteConfirm, setShowPromoteConfirm] = useState<string | null>(null);
  const [promoting, setPromoting] = useState<string | null>(null);
  const [configReady, setConfigReady] = useState(false);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((data) => setConfigReady(data.configReady ?? false))
      .catch(() => {});
  }, []);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Not Connected Banner */}
      <NotConnectedBanner configReady={configReady} />

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Failover Control</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Promote a slave to master or perform switchover operations
        </p>
      </div>

      {/* Current Topology Alert */}
      <div className="bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 rounded-xl p-4 flex items-start gap-3">
        <svg className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <div>
          <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Important</p>
          <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
            Promoting a slave to master will stop replication and make the current master a read-only standby.
            Ensure you have a backup before proceeding with failover.
          </p>
        </div>
      </div>

      {/* Current Master Status */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Current Master</h2>
          <ServerStatusBadge status={mockMaster.status} size="md" />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-500/10">
            <svg className="w-6 h-6 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">{mockMaster.name}</p>
            <p className="text-xs text-zinc-500 font-mono">{mockMaster.host}:{mockMaster.port}</p>
          </div>
          <div className="text-right text-xs text-zinc-500">
            <p>Data Size</p>
            <p className="font-semibold text-zinc-800 dark:text-zinc-200">{mockMaster.dataSize}</p>
          </div>
          <div className="text-right text-xs text-zinc-500">
            <p>Connections</p>
            <p className="font-semibold text-zinc-800 dark:text-zinc-200">{mockMaster.connections}</p>
          </div>
        </div>
      </div>

      {/* Slave List for Promotion */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Available Replicas for Promotion</h2>
        <div className="space-y-3">
          {mockSlaves.map((slave) => (
            <div key={slave.id} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-500/10">
                    <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">{slave.name}</p>
                    <p className="text-xs text-zinc-500 font-mono">{slave.host}:{slave.port}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right text-xs">
                    <p className="text-zinc-400">Replay Lag</p>
                    <p className="font-mono font-semibold text-zinc-800 dark:text-zinc-200">
                      {slave.id === "pg-slave-01" ? "142ms" : slave.id === "pg-slave-02" ? "315ms" : "3.14s"}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="text-zinc-400">Data Size</p>
                    <p className="font-semibold text-zinc-800 dark:text-zinc-200">{slave.dataSize}</p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="text-zinc-400">Status</p>
                    <ServerStatusBadge status={slave.status} />
                  </div>

                  {showPromoteConfirm === slave.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowPromoteConfirm(null)}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                      >
                        Cancel
                      </button>                    <button
                          disabled={promoting === slave.id}
                          onClick={async () => {
                            setPromoting(slave.id);
                            try {
                              const res = await fetch('/api/failover', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ slaveId: slave.id }),
                              });
                              const result = await res.json();
                              if (result.success) {
                                alert(`✅ ${result.message}`);
                              } else {
                                alert(`❌ Failed: ${result.error}`);
                              }
                            } catch {
                              alert('❌ Failed to connect to server');
                            }
                            setPromoting(null);
                            setShowPromoteConfirm(null);
                          }}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-500 hover:bg-amber-600 text-white transition-colors"
                      >
                        Confirm Promote
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowPromoteConfirm(slave.id)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-500 hover:bg-amber-600 text-white transition-colors"
                    >
                      Promote
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Failover History */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Failover History</h2>
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800">
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Time</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Type</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Description</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Old Master</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">New Master</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Duration</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody>
              {mockFailoverEvents.map((event) => (
                <tr key={event.id} className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0">
                  <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400">
                    {formatTime(event.timestamp)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium capitalize ${
                      event.type === "failover" || event.type === "promotion"
                        ? "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                        : event.type === "switchover"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                          : event.type === "degradation"
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                    }`}>
                      {event.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-700 dark:text-zinc-300 max-w-xs truncate">
                    {event.description}
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                    {event.oldMaster || "-"}
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                    {event.newMaster || "-"}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400 font-mono">
                    {event.durationMs ? formatDuration(event.durationMs) : "-"}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium ${
                      event.status === "success"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : event.status === "failed"
                          ? "text-red-600 dark:text-red-400"
                          : "text-amber-600 dark:text-amber-400"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        event.status === "success"
                          ? "bg-emerald-500"
                          : event.status === "failed"
                            ? "bg-red-500"
                            : "bg-amber-500"
                      }`} />
                      {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Switchover Script */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Manual Failover Commands</h2>
        <div className="bg-zinc-900 dark:bg-black rounded-xl border border-zinc-800 p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">pg_ctl promote command</p>
            <button
              onClick={() => navigator.clipboard.writeText('pg_ctl promote -D /var/lib/postgresql/16/main')}
              className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
            >
              Copy
            </button>
          </div>
          <pre className="text-xs text-green-400 font-mono leading-relaxed">
{`# On the target standby server:
pg_ctl promote -D /var/lib/postgresql/16/main

# Or using PostgreSQL command:
psql -c "SELECT pg_promote();" -h standby-host

# After promotion, reconfigure old master as standby:
# 1. Create recovery.conf / standby.signal on old master
# 2. Point primary_conninfo to new master
# 3. Start the old master as a new standby`}</pre>
        </div>
      </div>
    </div>
  );
}
