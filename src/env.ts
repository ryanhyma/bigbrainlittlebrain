import fs from "node:fs/promises";
import path from "node:path";

function unquote(value: string): string {
  if (value.length >= 2) {
    const first = value[0];
    const last = value[value.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return value.slice(1, -1);
    }
  }

  return value;
}

export function parseEnvFile(contents: string): Record<string, string> {
  const entries: Record<string, string> = {};
  const lines = contents.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const exportPrefix = line.startsWith("export ") ? line.slice("export ".length).trim() : line;
    const separatorIndex = exportPrefix.indexOf("=");
    if (separatorIndex === -1) {
      continue;
    }

    const key = exportPrefix.slice(0, separatorIndex).trim();
    if (!key) {
      continue;
    }

    const rawValue = exportPrefix.slice(separatorIndex + 1).trim();
    entries[key] = unquote(rawValue);
  }

  return entries;
}

export async function loadEnvFile(envFilePath = path.resolve(process.cwd(), ".env")): Promise<boolean> {
  try {
    const contents = await fs.readFile(envFilePath, "utf8");
    const entries = parseEnvFile(contents);

    for (const [key, value] of Object.entries(entries)) {
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }

    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && (error as NodeJS.ErrnoException).code === "ENOENT") {
      return false;
    }

    throw error;
  }
}
