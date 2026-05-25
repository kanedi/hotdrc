import { NextResponse } from "next/server";
import { loadConfig } from "@/lib/db/config";
import { promoteSlave } from "@/lib/db/queries";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { slaveId: string };
    const config = await loadConfig();

    if (!body.slaveId) {
      return NextResponse.json({ error: "slaveId is required" }, { status: 400 });
    }

    const slave = config.slaves.find((s) => s.id === body.slaveId);
    if (!slave) {
      return NextResponse.json({ error: "Slave not found" }, { status: 404 });
    }

    const success = await promoteSlave(slave);

    if (success) {
      // After promote, swap roles: old master becomes slave candidate
      // This is a simplified approach — real failover is more complex
      return NextResponse.json({
        success: true,
        message: `Successfully promoted ${slave.name} to master`,
      });
    } else {
      return NextResponse.json(
        { error: "Failed to promote slave. Check server logs." },
        { status: 500 },
      );
    }
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 },
    );
  }
}
