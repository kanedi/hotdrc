import { NextResponse } from "next/server";
import { loadConfig } from "@/lib/db/config";
import { fetchServerInfo, fetchReplicationSlots } from "@/lib/db/queries";
import { mockMaster, mockReplicationSlots } from "@/lib/mock-data";

export async function GET() {
  try {
    const config = await loadConfig();

    if (!config.master) {
      return NextResponse.json({
        master: mockMaster,
        slots: mockReplicationSlots,
        configReady: false,
      });
    }

    const master = await fetchServerInfo(config.master);

    let slots = mockReplicationSlots;
    try {
      slots = await fetchReplicationSlots(config.master);
    } catch {
      // fallback
    }

    return NextResponse.json({
      master,
      slots,
      configReady: true,
    });
  } catch (error) {
    return NextResponse.json(
      { master: mockMaster, slots: mockReplicationSlots, configReady: false, error: String(error) },
      { status: 500 },
    );
  }
}
