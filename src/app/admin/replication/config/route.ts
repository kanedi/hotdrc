import { NextResponse } from "next/server";
import { loadConfig } from "@/lib/db/config";
import { fetchConfigSettings } from "@/lib/db/queries";
import { mockConfigSettings } from "@/lib/mock-data";

export async function GET() {
  try {
    const config = await loadConfig();

    if (!config.master) {
      return NextResponse.json({
        configSettings: mockConfigSettings,
        configReady: false,
      });
    }

    const settings = await fetchConfigSettings(config.master).catch(
      () => mockConfigSettings,
    );

    return NextResponse.json({
      configSettings: settings,
      configReady: true,
    });
  } catch (error) {
    return NextResponse.json(
      { configSettings: mockConfigSettings, configReady: false, error: String(error) },
      { status: 500 },
    );
  }
}
