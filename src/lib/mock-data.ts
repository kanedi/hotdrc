import type {
  PostgresServer,
  ReplicationSlot,
  ReplicationStat,
  FailoverEvent,
  ReplicationLag,
  DatabaseMetric,
  ConfigSetting,
} from "./types";

function minutesAgo(m: number): string {
  return new Date(Date.now() - m * 60000).toISOString();
}

function hoursAgo(h: number): string {
  return new Date(Date.now() - h * 3600000).toISOString();
}

export const mockMaster: PostgresServer = {
  id: "pg-master-01",
  name: "pg-master-01-prod",
  host: "192.168.1.100",
  port: 5432,
  role: "master",
  status: "healthy",
  version: "16.4",
  uptime: 1209600,
  connections: 42,
  maxConnections: 200,
  dataSize: "156.3 GB",
  walLocation: "0/1A2B3C4D",
  timeline: 1,
  lastChecked: minutesAgo(0.5),
};

export const mockSlaves: PostgresServer[] = [
  {
    id: "pg-slave-01",
    name: "pg-slave-01-az1",
    host: "192.168.1.101",
    port: 5432,
    role: "slave",
    status: "healthy",
    version: "16.4",
    uptime: 1209500,
    connections: 18,
    maxConnections: 200,
    dataSize: "156.1 GB",
    timeline: 1,
    lastChecked: minutesAgo(0.3),
  },
  {
    id: "pg-slave-02",
    name: "pg-slave-02-az2",
    host: "192.168.1.102",
    port: 5432,
    role: "slave",
    status: "healthy",
    version: "16.4",
    uptime: 720000,
    connections: 12,
    maxConnections: 200,
    dataSize: "155.8 GB",
    timeline: 1,
    lastChecked: minutesAgo(1),
  },
  {
    id: "pg-slave-03",
    name: "pg-slave-03-dr",
    host: "10.0.0.50",
    port: 5432,
    role: "slave",
    status: "degraded",
    version: "16.4",
    uptime: 432000,
    connections: 8,
    maxConnections: 200,
    dataSize: "154.2 GB",
    timeline: 1,
    lastChecked: minutesAgo(5),
  },
];

export const mockReplicationSlots: ReplicationSlot[] = [
  {
    name: "slot_slave_01_az1",
    slotType: "physical",
    database: "postgres",
    active: true,
    walStatus: "reserved",
    lagBytes: 24576,
    restartLSN: "0/1A2B3C00",
    confirmedFlushLSN: "0/1A2B3C00",
  },
  {
    name: "slot_slave_02_az2",
    slotType: "physical",
    database: "postgres",
    active: true,
    walStatus: "reserved",
    lagBytes: 32768,
    restartLSN: "0/1A2B3B00",
    confirmedFlushLSN: "0/1A2B3B00",
  },
  {
    name: "slot_slave_03_dr",
    slotType: "physical",
    database: "postgres",
    active: true,
    walStatus: "reserved",
    lagBytes: 1048576,
    restartLSN: "0/1A2B3A00",
    confirmedFlushLSN: "0/1A2B3A00",
  },
];

export const mockReplicationStats: ReplicationStat[] = [
  {
    pid: 28471,
    usesysid: 16384,
    usename: "replicator",
    applicationName: "pg-slave-01-az1",
    clientAddr: "192.168.1.101",
    clientPort: 54132,
    backendStart: hoursAgo(336),
    state: "streaming",
    syncPriority: 1,
    syncState: "sync",
    replayLsn: "0/1A2B3C4C",
    replayLag: "00:00:00.142",
    writeLag: "00:00:00.085",
    flushLag: "00:00:00.101",
    sentLsn: "0/1A2B3C4D",
    writeLsn: "0/1A2B3C4D",
    flushLsn: "0/1A2B3C4C",
  },
  {
    pid: 28472,
    usesysid: 16384,
    usename: "replicator",
    applicationName: "pg-slave-02-az2",
    clientAddr: "192.168.1.102",
    clientPort: 54321,
    backendStart: hoursAgo(200),
    state: "streaming",
    syncPriority: 0,
    syncState: "potential",
    replayLsn: "0/1A2B3C4A",
    replayLag: "00:00:00.315",
    writeLag: "00:00:00.201",
    flushLag: "00:00:00.280",
    sentLsn: "0/1A2B3C4D",
    writeLsn: "0/1A2B3C4D",
    flushLsn: "0/1A2B3C4B",
  },
  {
    pid: 28473,
    usesysid: 16384,
    usename: "replicator",
    applicationName: "pg-slave-03-dr",
    clientAddr: "10.0.0.50",
    clientPort: 51234,
    backendStart: hoursAgo(120),
    state: "streaming",
    syncPriority: 0,
    syncState: "async",
    replayLsn: "0/1A2B3AFF",
    replayLag: "00:00:03.142",
    writeLag: "00:00:02.850",
    flushLag: "00:00:03.010",
    sentLsn: "0/1A2B3C4D",
    writeLsn: "0/1A2B3C4D",
    flushLsn: "0/1A2B3B00",
  },
];

export const mockFailoverEvents: FailoverEvent[] = [
  {
    id: "fo-001",
    timestamp: hoursAgo(720),
    type: "switchover",
    description: "Planned switchover to pg-slave-01 for maintenance",
    oldMaster: "pg-master-00-prod",
    newMaster: "pg-master-01-prod",
    status: "success",
    durationMs: 2847,
  },
  {
    id: "fo-002",
    timestamp: hoursAgo(168),
    type: "degradation",
    description: "High replication lag detected on pg-slave-03-dr (>5s)",
    oldMaster: "pg-master-01-prod",
    newMaster: "",
    status: "success",
  },
  {
    id: "fo-003",
    timestamp: hoursAgo(48),
    type: "recovery",
    description: "pg-slave-03-dr recovered from lag spike, back to normal",
    oldMaster: "",
    newMaster: "",
    status: "success",
  },
];

export const mockReplicationHistory: ReplicationLag[] = Array.from(
  { length: 60 },
  (_, i) => {
    const base = i < 30 ? 50 + Math.random() * 100 : 100 + Math.random() * 400;
    return {
      timestamp: minutesAgo(59 - i),
      replayLag: Math.round(base),
      writeLag: Math.round(base * 0.7),
      flushLag: Math.round(base * 0.85),
    };
  },
);

export const mockDatabaseMetrics: DatabaseMetric[] = [
  { label: "Database Size", master: "156.3 GB", slave: "156.1 GB", status: "synced" },
  { label: "Active Connections", master: 42, slave: 18, status: "synced" },
  { label: "Transaction Rate", master: "1,247/s", slave: "1,240/s", status: "synced" },
  { label: "Cache Hit Ratio", master: "99.2%", slave: "99.1%", status: "synced" },
  { label: "Index Scans", master: "84,231", slave: "84,129", status: "synced" },
  { label: "Sequential Scans", master: "3,421", slave: "3,419", status: "synced" },
  { label: "Temp Files Size", master: "0 B", slave: "0 B", status: "synced" },
  { label: "Deadlocks", master: "0", slave: "0", status: "synced" },
];

export const mockConfigSettings: ConfigSetting[] = [
  { key: "wal_level", value: "logical", description: "WAL log level for replication", category: "master", restartRequired: true },
  { key: "max_wal_senders", value: "10", description: "Max simultaneous WAL sender processes", category: "master", restartRequired: true },
  { key: "wal_keep_size", value: "1024", description: "Minimum size of WAL segments kept (MB)", category: "master", restartRequired: false },
  { key: "max_replication_slots", value: "10", description: "Max replication slots", category: "master", restartRequired: true },
  { key: "hot_standby", value: "on", description: "Allow queries on standby server", category: "slave", restartRequired: true },
  { key: "hot_standby_feedback", value: "on", description: "Send feedback to master about conflicts", category: "slave", restartRequired: false },
  { key: "primary_conninfo", value: "host=192.168.1.100 port=5432 user=replicator", description: "Connection string to master", category: "slave", restartRequired: false },
  { key: "primary_slot_name", value: "slot_slave_01_az1", description: "Replication slot name on master", category: "slave", restartRequired: false },
  { key: "synchronous_standby_names", value: "FIRST 1 (pg-slave-01-az1)", description: "Synchronous standby server list", category: "master", restartRequired: false },
  { key: "archive_mode", value: "on", description: "WAL archiving mode", category: "general", restartRequired: true },
  { key: "archive_command", value: "cp %p /wal_archive/%f", description: "Shell command to archive WAL files", category: "general", restartRequired: false },
  { key: "restore_command", value: "cp /wal_archive/%f %p", description: "Shell command to restore WAL files", category: "slave", restartRequired: false },
];
