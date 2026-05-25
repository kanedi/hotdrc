import { NextResponse } from "next/server";
import { loadConfig } from "@/lib/db/config";
import {
  fetchServerInfo,
  fetchReplicationStats,
  fetchCurrentReplicationLags,
  fetchDatabaseMetrics,
} from "@/lib/db/queries";
import {
  mockMaster,
  mockSlaves,
  mockReplicationStats,
  mockDatabaseMetrics,
  mockReplicationHistory,
} from "@/lib/mock-data";

export async function GET() {
  try {
    const config = await loadConfig();

    if (!config.master) {
      // No config — return mock data
      return NextResponse.json({
        master: mockMaster,
        slaves: mockSlaves,
        replicationStats: mockReplicationStats,
        databaseMetrics: mockDatabaseMetrics,
        replicationHistory: mockReplicationHistory,
        configReady: false,
      });
    }

    // Fetch real data
    const master = await fetchServerInfo(config.master);
    const slaves: typeof mockSlaves = [];
    const allReplicationStats: typeof mockReplicationStats = [];

    // Fetch replication stats from master
    try {
      const stats = await fetchReplicationStats(config.master);
      allReplicationStats.push(...stats);
    } catch {
      // master might be unreachable
    }

    // Fetch each slave info
    for (const slaveConn of config.slaves) {
      try {
        const info = await fetchServerInfo(slaveConn);
        slaves.push(info);
      } catch {
        slaves.push({
          id: slaveConn.id,
          name: slaveConn.name,
          host: slaveConn.host,
          port: slaveConn.port,
          role: "slave",
          status: "down",
          version: "unknown",
          uptime: 0,
          connections: 0,
          maxConnections: 0,
          dataSize: "0 B",
          timeline: 0,
          lastChecked: new Date().toISOString(),
        });
      }
    }

    // Database metrics
    let databaseMetrics = mockDatabaseMetrics;
    try {
      databaseMetrics = await fetchDatabaseMetrics(config.master, config.slaves);
    } catch {
      // fallback to mock
    }

    // Lag history
    let replicationHistory = mockReplicationHistory;
    try {
      const lagData = await fetchCurrentReplicationLags(config.master);
      if (lagData.length > 0) {
        replicationHistory = lagData;
      }
    } catch {
      // fallback to mock
    }

    return NextResponse.json({
      master,
      slaves,
      replicationStats: allReplicationStats.length > 0 ? allReplicationStats : mockReplicationStats,
      databaseMetrics,
      replicationHistory,
      configReady: true,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json(
      {
        master: mockMaster,
        slaves: mockSlaves,
        replicationStats: mockReplicationStats,
        databaseMetrics: mockDatabaseMetrics,
        replicationHistory: mockReplicationHistory,
        configReady: false,
        error: String(error),
      },
      { status: 500 },
    );
  }
}
