"use client";

import { useState, useEffect } from "react";
import NotConnectedBanner from "@/components/NotConnectedBanner";
import { mockConfigSettings } from "@/lib/mock-data";

const categoryLabels: Record<string, string> = {
  master: "Master Configuration",
  slave: "Slave Configuration",
  general: "General Settings",
};

const categoryColors: Record<string, string> = {
  master: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  slave: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
  general: "bg-zinc-100 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-400",
};

export default function ConfigPage() {
  const [activeCategory, setActiveCategory] = useState<string>("master");
  const [configSettings, setConfigSettings] = useState(mockConfigSettings);
  const [configReady, setConfigReady] = useState(false);

  useEffect(() => {
    async function fetchConfig() {
      try {
        const res = await fetch("/admin/replication/config");
        if (!res.ok) throw new Error("Not found");
        await res.json();
        setConfigReady(true);
        setConfigSettings(mockConfigSettings);
      } catch {
        setConfigReady(false);
        setConfigSettings(mockConfigSettings);
      }
    }
    fetchConfig();
  }, []);

  const categories = [...new Set(configSettings.map((c) => c.category))];
  const filtered = configSettings.filter((c) => c.category === activeCategory);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Not Connected Banner */}
      <NotConnectedBanner configReady={configReady} />

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Configuration</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          PostgreSQL replication configuration settings (postgresql.conf)
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-0">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeCategory === cat
                ? "border-violet-500 text-violet-700 dark:text-violet-400"
                : "border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
            }`}
          >
            {categoryLabels[cat] || cat}
          </button>
        ))}
        <div className="ml-auto text-xs text-zinc-400">
          {filtered.length} settings
        </div>
      </div>

      {/* Config Settings */}
      <div className="space-y-3">
        {filtered.map((setting) => (
          <ConfigRow key={setting.key} setting={setting} />
        ))}
      </div>

      {/* Reference */}
      <div className="bg-zinc-900 dark:bg-black rounded-xl border border-zinc-800 p-4">
        <h3 className="text-sm font-semibold text-white mb-2">Quick Reference</h3>
        <div className="text-xs text-zinc-400 font-mono leading-relaxed space-y-1">
          <p><span className="text-violet-400">postgresql.conf</span> — Main configuration file</p>
          <p><span className="text-violet-400">pg_hba.conf</span> — Client authentication</p>
          <p><span className="text-violet-400">standby.signal</span> — File to mark server as standby</p>
          <p><span className="text-violet-400">pg_ctl reload</span> — Reload config without restart</p>
        </div>
      </div>
    </div>
  );
}

function ConfigRow({ setting }: { setting: (typeof mockConfigSettings)[0] }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(setting.value);

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <code className="text-sm font-mono font-semibold text-zinc-900 dark:text-white">
              {setting.key}
            </code>
            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${categoryColors[setting.category]}`}>
              {setting.category}
            </span>
            {setting.restartRequired && (
              <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Restart required
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{setting.description}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {editing ? (
            <>
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="px-2 py-1 text-xs font-mono rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30 w-48"
                autoFocus
              />
              <button
                onClick={() => setEditing(false)}
                className="px-2 py-1 text-xs font-medium rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => { setEditing(false); setValue(setting.value); }}
                className="px-2 py-1 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <code className="text-xs font-mono text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded-lg">
                {setting.value}
              </code>
              <button
                onClick={() => setEditing(true)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
