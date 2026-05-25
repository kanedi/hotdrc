import { NextResponse } from "next/server";
import { loadConfig } from "@/lib/db/config";
import {
  fetchReplicationStats,
  fetchReplicationSlots,
  fetchCurrentReplicationLags,
} from "@/lib/db/queries";
import {
  mockReplicationStats,
  mockReplicationSlots,
  mockReplicationHistory,
} from "@/lib/mock-data";

export async function GET() {
  try {
    const config = await loadConfig();

    if (!config.master) {
      return NextResponse.json({
        replicationStats: mockReplicationStats,
        replicationSlots: mockReplicationSlots,
        replicationHistory: mockReplicationHistory,
        configReady: false,
      });
    }

    const [stats, slots, lagData] = await Promise.all([
      fetchReplicationStats(config.master).catch(() => mockReplicationStats),
      fetchReplicationSlots(config.master).catch(() => mockReplicationSlots),
      fetchCurrentReplicationLags(config.master).catch(() => mockReplicationHistory),
    ]);

    return NextResponse.json({
      replicationStats: stats,
      replicationSlots: slots,
      replicationHistory: lagData.length > 0 ? lagData : mockReplicationHistory,
      configReady: true,
    });
  } catch (error) {
    return NextResponse.json(
      {
        replicationStats: mockReplicationStats,
        replicationSlots: mockReplicationSlots,
        replicationHistory: mockReplicationHistory,
        configReady: false,
        error: String(error),
      },
      { status: 500 },
    );
  }
}
