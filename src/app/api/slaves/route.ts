import { NextResponse } from "next/server";
import { loadConfig } from "@/lib/db/config";
import { fetchServerInfo, fetchReplicationStats } from "@/lib/db/queries";
import { mockSlaves, mockReplicationStats } from "@/lib/mock-data";

export async function GET() {
  try {
    const config = await loadConfig();

    if (!config.master || config.slaves.length === 0) {
      return NextResponse.json({
        slaves: mockSlaves,
        replicationStats: mockReplicationStats,
        configReady: false,
      });
    }

    const slaves = await Promise.all(
      config.slaves.map(async (conn) => {
        try {
          return await fetchServerInfo(conn);
        } catch {
          return {
            id: conn.id,
            name: conn.name,
            host: conn.host,
            port: conn.port,
            role: "slave" as const,
            status: "down" as const,
            version: "unknown",
            uptime: 0,
            connections: 0,
            maxConnections: 0,
            dataSize: "0 B",
            timeline: 0,
            lastChecked: new Date().toISOString(),
          };
        }
      }),
    );

    let replicationStats = mockReplicationStats;
    try {
      const stats = await fetchReplicationStats(config.master);
      if (stats.length > 0) {
        replicationStats = stats;
      }
    } catch {
      // fallback
    }

    return NextResponse.json({
      slaves,
      replicationStats,
      configReady: true,
    });
  } catch (error) {
    return NextResponse.json(
      { slaves: mockSlaves, replicationStats: mockReplicationStats, configReady: false, error: String(error) },
      { status: 500 },
    );
  }
}
