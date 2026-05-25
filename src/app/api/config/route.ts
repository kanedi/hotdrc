import { NextResponse } from "next/server";
import { loadConfig, saveConfig, type ConnectionConfig } from "@/lib/db/config";
import { dbPool } from "@/lib/db/pool";
import type { ServerConnection } from "@/lib/db/config";

export async function GET() {
  const config = await loadConfig();
  // Mask passwords in response
  const masked = {
    master: config.master
      ? { ...config.master, password: "***" }
      : null,
    slaves: config.slaves.map((s) => ({ ...s, password: "***" })),
  };
  return NextResponse.json(masked);
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as ConnectionConfig;

    // Validate
    if (!body.master || !body.master.host) {
      return NextResponse.json(
        { error: "Master connection is required" },
        { status: 400 },
      );
    }

    // Merge with existing config to preserve passwords not sent from client
    const existing = await loadConfig();

    function mergePassword(incoming: ServerConnection, existingConn?: ServerConnection | null): ServerConnection {
      if (!incoming.password || incoming.password === "***") {
        return { ...incoming, password: existingConn?.password || incoming.password };
      }
      return incoming;
    }

    const merged: ConnectionConfig = {
      master: mergePassword(body.master, existing.master),
      slaves: body.slaves.map((s, i) => mergePassword(s, existing.slaves[i])),
    };

    await saveConfig(merged);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ServerConnection;
    const result = await dbPool.testConnection(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: String(error) },
      { status: 500 },
    );
  }
}
