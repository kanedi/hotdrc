"use client";

import { useState, useEffect } from "react";
import type { ServerConnection } from "@/lib/db/config";

interface ConfigState {
  master: (ServerConnection & { password: string }) | null;
  slaves: (ServerConnection & { password: string })[];
}

const defaultConn: ServerConnection & { password: string } = {
  id: "",
  name: "",
  host: "localhost",
  port: 5432,
  database: "postgres",
  user: "postgres",
  password: "",
  ssl: false,
  role: "master",
};

export default function ConnectPage() {
  const [config, setConfig] = useState<ConfigState>({
    master: null,
    slaves: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ ok: boolean; error?: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"master" | "slaves">("master");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchConfig();
  }, []);

  async function fetchConfig() {
    try {
      const res = await fetch("/api/config");
      const data = await res.json();
      if (data.master) {
        setConfig({
          master: { ...data.master, password: "" },
          slaves: data.slaves.map((s: ServerConnection) => ({ ...s, password: "" })),
        });
      }
    } catch {
      // OK, no config yet
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          master: config.master
            ? {
                ...config.master,
                id: config.master.id || `master-${Date.now()}`,
                name: config.master.name || config.master.host,
              }
            : null,
          slaves: config.slaves.map((s) => ({
            ...s,
            id: s.id || `slave-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: s.name || s.host,
          })),
        }),
      });

      if (res.ok) {
        setMessage({ type: "success", text: "Configuration saved successfully!" });
        fetchConfig();
      } else {
        const err = await res.json();
        setMessage({ type: "error", text: err.error || "Failed to save config" });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to connect to server" });
    } finally {
      setSaving(false);
    }
  }

  async function handleTest(conn: ServerConnection & { password: string }) {
    setTesting(conn.id || "new");
    setTestResult(null);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(conn),
      });
      const data = await res.json();
      setTestResult(data);
    } catch {
      setTestResult({ ok: false, error: "Connection failed" });
    } finally {
      setTesting(null);
    }
  }

  function updateMaster(field: keyof typeof defaultConn, value: string | number | boolean) {
    setConfig((prev) => ({
      ...prev,
      master: prev.master ? { ...prev.master, [field]: value } : { ...defaultConn, [field]: value },
    }));
  }

  function updateSlave(index: number, field: keyof typeof defaultConn, value: string | number | boolean) {
    setConfig((prev) => {
      const slaves = [...prev.slaves];
      slaves[index] = { ...slaves[index], [field]: value };
      return { ...prev, slaves };
    });
  }

  function addSlave() {
    setConfig((prev) => ({
      ...prev,
      slaves: [
        ...prev.slaves,
        {
          ...defaultConn,
          id: `slave-${Date.now()}`,
          name: `slave-${prev.slaves.length + 1}`,
          role: "slave",
        },
      ],
    }));
  }

  function removeSlave(index: number) {
    setConfig((prev) => ({
      ...prev,
      slaves: prev.slaves.filter((_, i) => i !== index),
    }));
  }

  const connField = (
    conn: ServerConnection & { password: string },
    onChange: (field: string, value: string | number | boolean) => void,
  ) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <Field label="Name" value={conn.name} onChange={(v) => onChange("name", v)} placeholder="e.g. pg-master-01" />
      <Field label="Host" value={conn.host} onChange={(v) => onChange("host", v)} placeholder="localhost" />
      <Field label="Port" value={String(conn.port)} onChange={(v) => onChange("port", parseInt(v) || 5432)} placeholder="5432" type="number" />
      <Field label="Database" value={conn.database} onChange={(v) => onChange("database", v)} placeholder="postgres" />
      <Field label="User" value={conn.user} onChange={(v) => onChange("user", v)} placeholder="postgres" />
      <Field label="Password" value={conn.password} onChange={(v) => onChange("password", v)} type="password" placeholder="••••••••" />
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={conn.ssl}
          onChange={(e) => onChange("ssl", e.target.checked)}
          className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-600 text-violet-500 focus:ring-violet-500"
        />
        <span className="text-sm text-zinc-700 dark:text-zinc-300">Use SSL/TLS</span>
      </label>
    </div>
  );

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto flex items-center justify-center h-64">
        <div className="text-sm text-zinc-400">Loading configuration...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Database Connections</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Configure your PostgreSQL master and slave connections for real monitoring
        </p>
      </div>

      {/* Message */}
      {message && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium ${
          message.type === "success"
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20"
            : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20"
        }`}>
          {message.text}
        </div>
      )}

      {/* Test result */}
      {testResult && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium ${
          testResult.ok
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20"
            : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20"
        }`}>
          {testResult.ok ? "✅ Connection successful!" : `❌ Connection failed: ${testResult.error}`}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-0">
        <button
          onClick={() => setActiveTab("master")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "master"
              ? "border-amber-500 text-amber-700 dark:text-amber-400"
              : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          }`}
        >
          Master Connection
        </button>
        <button
          onClick={() => setActiveTab("slaves")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "slaves"
              ? "border-blue-500 text-blue-700 dark:text-blue-400"
              : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          }`}
        >
          Slave Connections ({config.slaves.length})
        </button>
      </div>

      {/* Master Config */}
      {activeTab === "master" && (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Master Server</h2>
            {config.master && (
              <button
                onClick={() => handleTest(config.master!)}
                disabled={testing === (config.master?.id || "new")}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
              >
                {testing === (config.master?.id || "new") ? "Testing..." : "Test Connection"}
              </button>
            )}
          </div>
          {config.master
            ? connField(config.master, (f, v) => updateMaster(f as keyof typeof defaultConn, v))
            : (
              <div className="text-center py-8">
                <p className="text-sm text-zinc-400 mb-3">No master connection configured</p>
                <button
                  onClick={() => setConfig((prev) => ({ ...prev, master: { ...defaultConn, id: `master-${Date.now()}`, name: "pg-master" } }))}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-amber-500 hover:bg-amber-600 text-white transition-colors"
                >
                  Add Master Connection
                </button>
              </div>
            )}
        </div>
      )}

      {/* Slaves Config */}
      {activeTab === "slaves" && (
        <div className="space-y-4">
          {config.slaves.length === 0 ? (
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-8 text-center">
              <p className="text-sm text-zinc-400 mb-3">No slave connections configured</p>
              <button
                onClick={addSlave}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-colors"
              >
                Add Slave Connection
              </button>
            </div>
          ) : (
            config.slaves.map((slave, i) => (
              <div key={slave.id || i} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
                    Slave #{i + 1}
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleTest(slave)}
                      disabled={testing === slave.id}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
                    >
                      {testing === slave.id ? "Testing..." : "Test Connection"}
                    </button>
                    <button
                      onClick={() => removeSlave(i)}
                      className="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                {connField(slave, (f, v) => updateSlave(i, f as keyof typeof defaultConn, v))}
              </div>
            ))
          )}
          {config.slaves.length > 0 && (
            <button
              onClick={addSlave}
              className="w-full py-3 text-sm font-medium rounded-xl border-2 border-dashed border-zinc-200 dark:border-zinc-700 text-zinc-400 hover:text-zinc-600 hover:border-zinc-300 dark:hover:text-zinc-300 dark:hover:border-zinc-600 transition-colors"
            >
              + Add Another Slave
            </button>
          )}
        </div>
      )}

      {/* Save Button */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          onClick={fetchConfig}
          className="px-4 py-2 text-sm font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          Reset
        </button>
        <button
          onClick={handleSave}
          disabled={saving || !config.master}
          className="px-6 py-2 text-sm font-medium rounded-lg bg-violet-500 hover:bg-violet-600 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? "Saving..." : "Save Configuration"}
        </button>
      </div>

      {/* Info */}
      <div className="bg-zinc-900 dark:bg-black rounded-xl border border-zinc-800 p-4">
        <h3 className="text-sm font-semibold text-white mb-2">How it works</h3>
        <ul className="text-xs text-zinc-400 space-y-1.5">
          <li className="flex items-start gap-2">
            <span className="text-violet-400 mt-0.5">•</span>
            <span>Master connection is used to query <code className="text-violet-300">pg_stat_replication</code>, <code className="text-violet-300">pg_replication_slots</code>, and other system views</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-violet-400 mt-0.5">•</span>
            <span>Slave connections are used to verify data size, connections, and check WAL receiver status</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-violet-400 mt-0.5">•</span>
            <span>If no config or connection fails, the app falls back to demo/mock data</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-violet-400 mt-0.5">•</span>
            <span>Config is stored locally in <code className="text-violet-300">.hotdrc/connections.json</code></span>
          </li>
        </ul>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
      />
    </div>
  );
}
