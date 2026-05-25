"use client";

import { useState, useEffect } from "react";
import NotConnectedBanner from "@/components/NotConnectedBanner";
import { mockFailoverEvents } from "@/lib/mock-data";

interface LogEntry {
  id: string;
  timestamp: string;
  level: "info" | "warn" | "error" | "success";
  source: string;
  message: string;
}

const mockLogs: LogEntry[] = [
  { id: "log-001", timestamp: "2026-05-25 10:23:45", level: "info", source: "replication", message: "WAL segment 0/1A2B3C4D sent to pg-slave-01-az1" },
  { id: "log-002", timestamp: "2026-05-25 10:23:44", level: "info", source: "replication", message: "WAL segment 0/1A2B3C4C replayed on pg-slave-02-az2" },
  { id: "log-003", timestamp: "2026-05-25 10:23:42", level: "success", source: "system", message: "Autovacuum completed on 'orders' table (184 dead rows removed)" },
  { id: "log-004", timestamp: "2026-05-25 10:23:40", level: "warn", source: "replication", message: "pg-slave-03-dr replication lag exceeded 2s threshold (current: 3.14s)" },
  { id: "log-005", timestamp: "2026-05-25 10:23:38", level: "info", source: "replication", message: "Sync standby pg-slave-01-az1 confirmed flush at 0/1A2B3C4C" },
  { id: "log-006", timestamp: "2026-05-25 10:23:35", level: "info", source: "replication", message: "WAL segment 0/1A2B3C4B flushed on pg-slave-02-az2" },
  { id: "log-007", timestamp: "2026-05-25 10:23:30", level: "info", source: "connection", message: "New connection from app-server-03 (pid: 29123)" },
  { id: "log-008", timestamp: "2026-05-25 10:23:28", level: "info", source: "replication", message: "WAL receiver started on pg-slave-03-dr (pid: 28473)" },
  { id: "log-009", timestamp: "2026-05-25 10:23:25", level: "info", source: "checkpoint", message: "Checkpoint starting: time 30.42s, dirty buffers 1241" },
  { id: "log-010", timestamp: "2026-05-25 10:23:20", level: "info", source: "replication", message: "WAL segment 0/1A2B3C4A archived successfully" },
  { id: "log-011", timestamp: "2026-05-25 10:23:15", level: "warn", source: "replication", message: "pg-slave-02-az2 replication lag: 315ms" },
  { id: "log-012", timestamp: "2026-05-25 10:23:10", level: "info", source: "vacuum", message: "Vacuum completed on 'users' table (12 pages removed)" },
  { id: "log-013", timestamp: "2026-05-25 10:23:05", level: "error", source: "replication", message: "WAL sender terminated on slot_slave_03_dr - reconnecting in 5s" },
  { id: "log-014", timestamp: "2026-05-25 10:23:00", level: "info", source: "replication", message: "pg-slave-01-az1 streaming at 0/1A2B3C4D (sync standby)" },
  { id: "log-015", timestamp: "2026-05-25 10:22:55", level: "info", source: "system", message: "PostgreSQL 16.4 started on pg-master-01-prod" },
];

const logColors: Record<LogEntry["level"], string> = {
  info: "text-blue-600 dark:text-blue-400",
  warn: "text-amber-600 dark:text-amber-400",
  error: "text-red-600 dark:text-red-400",
  success: "text-emerald-600 dark:text-emerald-400",
};

const logBgColors: Record<LogEntry["level"], string> = {
  info: "bg-blue-50 dark:bg-blue-500/5",
  warn: "bg-amber-50 dark:bg-amber-500/5",
  error: "bg-red-50 dark:bg-red-500/5",
  success: "bg-emerald-50 dark:bg-emerald-500/5",
};

const sourceColors: Record<string, string> = {
  replication: "bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400",
  system: "bg-zinc-100 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-400",
  connection: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
  checkpoint: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  vacuum: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
};

export default function LogsPage() {
  const [filter, setFilter] = useState<LogEntry["level"] | "all">("all");
  const [search, setSearch] = useState("");
  const [configReady, setConfigReady] = useState(false);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((data) => setConfigReady(data.configReady ?? false))
      .catch(() => {});
  }, []);

  const filteredLogs = mockLogs.filter((log) => {
    const matchLevel = filter === "all" || log.level === filter;
    const matchSearch = !search || log.message.toLowerCase().includes(search.toLowerCase()) || log.source.toLowerCase().includes(search.toLowerCase());
    return matchLevel && matchSearch;
  });

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Not Connected Banner */}
      <NotConnectedBanner configReady={configReady} />

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Activity Logs</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Real-time replication and system activity logs
        </p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        {(["all", "info", "success", "warn", "error"] as const).map((lvl) => (
          <button
            key={lvl}
            onClick={() => setFilter(lvl)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              filter === lvl
                ? "bg-violet-50 border-violet-200 text-violet-700 dark:bg-violet-500/10 dark:border-violet-500/30 dark:text-violet-400"
                : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            }`}
          >
            {lvl === "all" ? "All" : lvl.charAt(0).toUpperCase() + lvl.slice(1)}
          </button>
        ))}
        <div className="relative ml-auto">
          <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 w-48"
          />
        </div>
      </div>

      {/* Log Stream */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
            Live Log Stream
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </span>
        </div>
        <div className="divide-y divide-zinc-50 dark:divide-zinc-800/50 max-h-[600px] overflow-y-auto">
          {filteredLogs.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-zinc-400">
              No logs match your filter criteria
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div
                key={log.id}
                className={`px-4 py-2.5 text-xs transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50 ${
                  filter === "all" ? logBgColors[log.level].replace("bg-", "hover:bg-") : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-zinc-400 dark:text-zinc-500 font-mono shrink-0 w-24">
                    {log.timestamp.split(" ")[1]}
                  </span>
                  <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium shrink-0 ${sourceColors[log.source] || "bg-zinc-100 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-400"}`}>
                    {log.source}
                  </span>
                  <span className={`shrink-0 font-mono text-[10px] font-bold ${logColors[log.level]}`}>
                    {log.level.toUpperCase()}
                  </span>
                  <span className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {log.message}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Event History */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">Recent Failover Events</h2>
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800">
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Time</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Type</th>
                <th className="text-left px-4 py-3 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Description</th>
              </tr>
            </thead>
            <tbody>
              {mockFailoverEvents.map((event) => (
                <tr key={event.id} className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0">
                  <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400">
                    {new Date(event.timestamp).toLocaleString()}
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
                    }`}>{event.type}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-700 dark:text-zinc-300">{event.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
