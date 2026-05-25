export type ServerRole = "master" | "slave" | "promoted" | "failed";
export type ReplicationMode = "streaming" | "async" | "sync";
export type ServerStatus = "healthy" | "degraded" | "down" | "recovering";

export interface PostgresServer {
  id: string;
  name: string;
  host: string;
  port: number;
  role: ServerRole;
  status: ServerStatus;
  version: string;
  uptime: number; // seconds
  connections: number;
  maxConnections: number;
  dataSize: string; // e.g., "12.4 GB"
  walLocation?: string;
  timeline: number;
  lastChecked: string; // ISO date
}

export interface ReplicationSlot {
  name: string;
  slotType: "physical" | "logical";
  database: string;
  active: boolean;
  walStatus: "reserved" | "extreme" | "unreserved";
  lagBytes: number;
  restartLSN: string;
  confirmedFlushLSN?: string;
}

export interface ReplicationStat {
  pid: number;
  usesysid: number;
  usename: string;
  applicationName: string;
  clientAddr: string;
  clientPort: number;
  backendStart: string;
  state: "startup" | "catchup" | "streaming" | "backup" | "stopping";
  syncPriority: number;
  syncState: "sync" | "potential" | "async";
  replayLsn: string;
  replayLag: string; // e.g., "00:00:03.142"
  writeLag: string;
  flushLag: string;
  sentLsn: string;
  writeLsn: string;
  flushLsn: string;
}

export interface FailoverEvent {
  id: string;
  timestamp: string;
  type: "failover" | "promotion" | "switchover" | "degradation" | "recovery";
  description: string;
  oldMaster: string;
  newMaster: string;
  status: "success" | "failed" | "in-progress";
  durationMs?: number;
}

export interface ReplicationLag {
  timestamp: string;
  replayLag: number; // in milliseconds
  writeLag: number;
  flushLag: number;
}

export interface DatabaseMetric {
  label: string;
  master: string | number;
  slave: string | number;
  status: "synced" | "lagging" | "diverged";
}

export interface ConfigSetting {
  key: string;
  value: string;
  description: string;
  category: "master" | "slave" | "general";
  restartRequired: boolean;
}
