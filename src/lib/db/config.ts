import { promises as fs } from "fs";
import path from "path";

const CONFIG_DIR = path.join(process.cwd(), ".hotdrc");
const CONFIG_FILE = path.join(CONFIG_DIR, "connections.json");

export interface ServerConnection {
  id: string;
  name: string;
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  ssl: boolean;
  role: "master" | "slave";
}

export interface ConnectionConfig {
  master: ServerConnection | null;
  slaves: ServerConnection[];
}

const defaultConfig: ConnectionConfig = {
  master: null,
  slaves: [],
};

export async function loadConfig(): Promise<ConnectionConfig> {
  try {
    await fs.mkdir(CONFIG_DIR, { recursive: true });
    const data = await fs.readFile(CONFIG_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return defaultConfig;
  }
}

export async function saveConfig(config: ConnectionConfig): Promise<void> {
  await fs.mkdir(CONFIG_DIR, { recursive: true });
  await fs.writeFile(CONFIG_FILE, JSON.stringify(config, null, 2), "utf-8");
}

export function buildConnectionString(conn: ServerConnection): string {
  const ssl = conn.ssl ? "?sslmode=require" : "";
  return `postgresql://${conn.user}:${conn.password}@${conn.host}:${conn.port}/${conn.database}${ssl}`;
}

export function maskConnectionString(conn: ServerConnection): string {
  return `postgresql://${conn.user}:***@${conn.host}:${conn.port}/${conn.database}`;
}
