import fs from "node:fs/promises";
import path from "node:path";

const DEFAULT_MAX_BYTES = 24_000;
const CONTEXT_FILES = [".mex/ROUTER.md", ".mex/HEARTBEAT.md"];
const CHANGE_FILES = ["proposal.md", "design.md", "tasks.md"];

export interface LoadedContextFile {
  path: string;
  contents: string;
  truncated: boolean;
}

export interface ActiveChangeContext {
  name: string;
  files: LoadedContextFile[];
}

export interface ProjectContext {
  files: LoadedContextFile[];
  activeChanges: ActiveChangeContext[];
}

function resolveInsideRoot(workspaceRoot: string, relativePath: string): string {
  const root = path.resolve(workspaceRoot);
  const resolved = path.resolve(root, relativePath);
  if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) {
    throw new Error(`Path escapes workspace root: ${relativePath}`);
  }

  return resolved;
}

async function readBoundedFile(
  workspaceRoot: string,
  relativePath: string,
  maxBytes: number
): Promise<LoadedContextFile | undefined> {
  const absolutePath = resolveInsideRoot(workspaceRoot, relativePath);
  try {
    const buffer = await fs.readFile(absolutePath);
    const truncated = buffer.byteLength > maxBytes;
    return {
      path: relativePath,
      contents: buffer.subarray(0, maxBytes).toString("utf8"),
      truncated,
    };
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}

async function loadChange(
  workspaceRoot: string,
  name: string,
  maxBytes: number
): Promise<ActiveChangeContext> {
  const files: LoadedContextFile[] = [];
  for (const fileName of CHANGE_FILES) {
    const relativePath = path.posix.join("openspec/changes", name, fileName);
    const file = await readBoundedFile(workspaceRoot, relativePath, maxBytes);
    if (file) {
      files.push(file);
    }
  }

  const specsRoot = path.join(resolveInsideRoot(workspaceRoot, "openspec/changes"), name, "specs");
  let specEntries: Array<{ name: string; isFile(): boolean }> = [];
  try {
    specEntries = await fs.readdir(specsRoot, { withFileTypes: true });
  } catch (error: unknown) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) {
      throw error;
    }
  }

  for (const entry of specEntries) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) {
      continue;
    }
    const relativePath = path.posix.join("openspec/changes", name, "specs", entry.name);
    const file = await readBoundedFile(workspaceRoot, relativePath, maxBytes);
    if (file) {
      files.push(file);
    }
  }

  return { name, files };
}

export async function loadProjectContext(
  workspaceRoot: string,
  options: { maxBytes?: number } = {}
): Promise<ProjectContext> {
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  if (!Number.isInteger(maxBytes) || maxBytes <= 0) {
    throw new Error("maxBytes must be a positive integer.");
  }

  const files: LoadedContextFile[] = [];
  for (const relativePath of CONTEXT_FILES) {
    const file = await readBoundedFile(workspaceRoot, relativePath, maxBytes);
    if (file) {
      files.push(file);
    }
  }

  const changesRoot = resolveInsideRoot(workspaceRoot, "openspec/changes");
  let changeEntries: Array<{ name: string; isDirectory(): boolean }> = [];
  try {
    changeEntries = await fs.readdir(changesRoot, { withFileTypes: true });
  } catch (error: unknown) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) {
      throw error;
    }
  }

  const activeChanges: ActiveChangeContext[] = [];
  for (const entry of changeEntries) {
    if (entry.isDirectory() && entry.name !== "archive") {
      activeChanges.push(await loadChange(workspaceRoot, entry.name, maxBytes));
    }
  }

  return { files, activeChanges };
}
