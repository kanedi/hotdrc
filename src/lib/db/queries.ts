import type { ServerConnection } from "./config";
import { dbPool } from "./pool";
import type {
  PostgresServer,
  ReplicationSlot,
  ReplicationStat,
  ReplicationLag,
  DatabaseMetric,
  ConfigSetting,
} from "@/lib/types";

// ─── Helper: convert bytes to human readable ───
function formatBytes(bytes: number): string {
  if (bytes >= 1 << 30) return `${(bytes / (1 << 30)).toFixed(1)} GB`;
  if (bytes >= 1 << 20) return `${(bytes / (1 << 20)).toFixed(1)} MB`;
  if (bytes >= 1 << 10) return `${(bytes / (1 << 10)).toFixed(1)} KB`;
  return `${bytes} B`;
}

// ─── Server Info ───
export async function fetchServerInfo(
  conn: ServerConnection,
): Promise<PostgresServer> {
  const res = await dbPool.query(conn, `
    SELECT
      version(),
      pg_postmaster_start_time() AS start_time,
      pg_is_in_recovery() AS in_recovery,
      pg_database_size(current_database()) AS db_size,
      (SELECT count(*) FROM pg_stat_activity WHERE state IS NOT NULL) AS connections,
      (SELECT setting::int FROM pg_settings WHERE name = 'max_connections') AS max_connections,
      (SELECT setting FROM pg_settings WHERE name = 'server_version') AS server_version
  `);
  const row = res.rows[0];
  const inRecovery = row.in_recovery;
  const uptime = Math.floor(
    (Date.now() - new Date(row.start_time).getTime()) / 1000,
  );
  const dataSize = formatBytes(Number(row.db_size));

  // Try to get current WAL LSN
  let walLocation: string | undefined;
  try {
    if (!inRecovery) {
      const wal = await dbPool.query(conn, "SELECT pg_current_wal_lsn() AS lsn");
      walLocation = wal.rows[0]?.lsn;
    } else {
      const wal = await dbPool.query(
        conn,
        "SELECT pg_last_wal_receive_lsn() AS lsn",
      );
      walLocation = wal.rows[0]?.lsn;
    }
  } catch {
    walLocation = undefined;
  }

  return {
    id: conn.id,
    name: conn.name,
    host: conn.host,
    port: conn.port,
    role: inRecovery ? "slave" : "master",
    status: "healthy",
    version: row.server_version || "unknown",
    uptime,
    connections: Number(row.connections),
    maxConnections: Number(row.max_connections),
    dataSize,
    walLocation,
    timeline: 1,
    lastChecked: new Date().toISOString(),
  };
}

// ─── Replication Slots (run on master) ───
export async function fetchReplicationSlots(
  conn: ServerConnection,
): Promise<ReplicationSlot[]> {
  const res = await dbPool.query(conn, `
    SELECT
      slot_name,
      slot_type,
      database,
      active,
      CASE
        WHEN wal_status = 'reserved' THEN 'reserved'
        WHEN wal_status = 'unreserved' THEN 'unreserved'
        ELSE 'extreme'
      END AS wal_status,
      pg_wal_lsn_diff(
        COALESCE(pg_current_wal_lsn(), '0/0'),
        COALESCE(restart_lsn, '0/0')
      ) AS lag_bytes,
      restart_lsn,
      confirmed_flush_lsn
    FROM pg_replication_slots
  `);

  return res.rows.map((row) => ({
    name: row.slot_name,
    slotType: row.slot_type as "physical" | "logical",
    database: row.database || "postgres",
    active: row.active,
    walStatus: row.wal_status as "reserved" | "extreme" | "unreserved",
    lagBytes: Number(row.lag_bytes),
    restartLSN: row.restart_lsn,
    confirmedFlushLSN: row.confirmed_flush_lsn,
  }));
}

// ─── Replication Stats (run on master) ───
export async function fetchReplicationStats(
  conn: ServerConnection,
): Promise<ReplicationStat[]> {
  const res = await dbPool.query(conn, `
    SELECT
      pid,
      usesysid,
      usename,
      application_name,
      client_addr::text,
      client_port,
      backend_start,
      state,
      sync_priority,
      sync_state,
      COALESCE(replay_lsn::text, '') AS replay_lsn,
      COALESCE(
        pg_wal_lsn_diff(
          COALESCE(pg_current_wal_lsn(), '0/0'),
          COALESCE(replay_lsn, '0/0')
        )::text,
        '0'
      ) AS replay_lag_bytes,
      write_lag::text,
      flush_lag::text,
      sent_lsn::text,
      write_lsn::text,
      flush_lsn::text
    FROM pg_stat_replication
  `);

  return res.rows.map((row) => {
    const lagMs = Number(row.replay_lag_bytes) / (1024 * 1024); // rough estimate
    const fmtLag = `00:00:${String(Math.floor(lagMs / 1000)).padStart(2, "0")}.${String(Math.floor((lagMs % 1000) / 100))}`;

    return {
      pid: row.pid,
      usesysid: row.usesysid,
      usename: row.usename,
      applicationName: row.application_name,
      clientAddr: String(row.client_addr),
      clientPort: row.client_port,
      backendStart: row.backend_start,
      state: row.state,
      syncPriority: row.sync_priority,
      syncState: row.sync_state,
      replayLsn: row.replay_lsn || "0/0",
      replayLag: row.write_lag || fmtLag,
      writeLag: row.write_lag || "00:00:00.000",
      flushLag: row.flush_lag || "00:00:00.000",
      sentLsn: row.sent_lsn || "0/0",
      writeLsn: row.write_lsn || "0/0",
      flushLsn: row.flush_lsn || "0/0",
    };
  });
}

// ─── Database Size Comparison ───
export async function fetchDatabaseMetrics(
  masterConn: ServerConnection,
  slaveConns: ServerConnection[],
): Promise<DatabaseMetric[]> {
  const metrics: DatabaseMetric[] = [];

  // Master DB size
  let masterSize = 0;
  try {
    const res = await dbPool.query(masterConn, "SELECT pg_database_size(current_database()) AS size");
    masterSize = Number(res.rows[0]?.size || 0);
  } catch {
    masterSize = 0;
  }

  // Slave sizes
  const slaveSizes = await Promise.all(
    slaveConns.map(async (conn) => {
      try {
        const res = await dbPool.query(conn, "SELECT pg_database_size(current_database()) AS size");
        return Number(res.rows[0]?.size || 0);
      } catch {
        return 0;
      }
    }),
  );

  const maxSlaveSize = Math.max(...slaveSizes, 0);

  metrics.push({
    label: "Database Size",
    master: formatBytes(masterSize),
    slave: formatBytes(maxSlaveSize),
    status: Math.abs(masterSize - maxSlaveSize) < 1048576 ? "synced" : "lagging",
  });

  // Active connections
  try {
    const [mRes, ...sRes] = await Promise.all([
      dbPool.query(masterConn, "SELECT count(*) AS c FROM pg_stat_activity WHERE state IS NOT NULL"),
      ...slaveConns.map((c) =>
        dbPool.query(c, "SELECT count(*) AS c FROM pg_stat_activity WHERE state IS NOT NULL").catch(() => ({ rows: [{ c: 0 }] })),
      ),
    ]);
    const slaveConnsCount = sRes.length > 0
      ? Math.max(...sRes.map((r: { rows: { c: number }[] }) => Number(r.rows[0]?.c || 0)))
      : 0;
    metrics.push({
      label: "Active Connections",
      master: Number(mRes.rows[0]?.c || 0),
      slave: slaveConnsCount,
      status: "synced",
    });
  } catch {
    metrics.push({ label: "Active Connections", master: "?", slave: "?", status: "synced" });
  }

  return metrics;
}

// ─── Lag History (approximate from pg_stat_replication) ───
export async function fetchCurrentReplicationLags(
  conn: ServerConnection,
): Promise<ReplicationLag[]> {
  // Returns the current replication lag for each connected standby.
  // For historical data, use an extension like pg_stat_monitor or a monitoring tool.
  const res = await dbPool.query(conn, `
    SELECT
      application_name,
      COALESCE(
        pg_wal_lsn_diff(pg_current_wal_lsn(), COALESCE(replay_lsn, '0/0')),
        0
      ) AS replay_lag_bytes,
      COALESCE(
        pg_wal_lsn_diff(pg_current_wal_lsn(), COALESCE(write_lsn, '0/0')),
        0
      ) AS write_lag_bytes,
      COALESCE(
        pg_wal_lsn_diff(pg_current_wal_lsn(), COALESCE(flush_lsn, '0/0')),
        0
      ) AS flush_lag_bytes
    FROM pg_stat_replication
  `);

  const now = new Date().toISOString();
  return res.rows.map((row) => ({
    timestamp: now,
    replayLag: Number(row.replay_lag_bytes),
    writeLag: Number(row.write_lag_bytes),
    flushLag: Number(row.flush_lag_bytes),
  }));
}

// ─── Config Settings ───
export async function fetchConfigSettings(
  conn: ServerConnection,
): Promise<ConfigSetting[]> {
  const relevantSettings = [
    "wal_level",
    "max_wal_senders",
    "wal_keep_size",
    "max_replication_slots",
    "hot_standby",
    "hot_standby_feedback",
    "primary_conninfo",
    "primary_slot_name",
    "synchronous_standby_names",
    "archive_mode",
    "archive_command",
    "restore_command",
  ];

  const placeholders = relevantSettings.map((_, i) => `$${i + 1}`).join(",");
  const res = await dbPool.query(
    conn,
    `SELECT name, setting, pending_restart FROM pg_settings WHERE name IN (${placeholders})`,
    relevantSettings,
  );

  const settingMap = new Map(res.rows.map((r) => [r.name, r]));

  return relevantSettings.map((key) => {
    const row = settingMap.get(key);
    return {
      key,
      value: row?.setting ?? "not set",
      description: "", // pg_settings doesn't expose description easily, we can add static mapping
      category: ["wal_level", "max_wal_senders", "wal_keep_size", "max_replication_slots", "synchronous_standby_names"].includes(key)
        ? "master"
        : ["hot_standby", "hot_standby_feedback", "primary_conninfo", "primary_slot_name", "restore_command"].includes(key)
          ? "slave"
          : "general",
      restartRequired: row?.pending_restart ?? false,
    };
  });
}

// ─── Promote Slave to Master ───
export async function promoteSlave(conn: ServerConnection): Promise<boolean> {
  try {
    await dbPool.query(conn, "SELECT pg_promote()");
    return true;
  } catch (error) {
    console.error("Promote failed:", error);
    return false;
  }
}
