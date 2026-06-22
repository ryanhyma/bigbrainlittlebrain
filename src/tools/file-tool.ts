import fs from "node:fs/promises";
import path from "node:path";

export class WorkspacePathError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WorkspacePathError";
  }
}

function resolveWorkspacePath(workspaceRoot: string, relativePath: string): string {
  if (!relativePath || relativePath.trim() === "") {
    throw new WorkspacePathError("Path is required.");
  }

  if (path.isAbsolute(relativePath)) {
    throw new WorkspacePathError("Absolute paths are not allowed.");
  }

  const root = path.resolve(workspaceRoot);
  const resolved = path.resolve(root, relativePath);
  const rootWithSeparator = root.endsWith(path.sep) ? root : `${root}${path.sep}`;

  if (resolved !== root && !resolved.startsWith(rootWithSeparator)) {
    throw new WorkspacePathError("Path must stay inside the workspace root.");
  }

  return resolved;
}

export function createWorkspaceFileTool(workspaceRoot: string) {
  return {
    async readFile(relativePath: string): Promise<string> {
      const resolved = resolveWorkspacePath(workspaceRoot, relativePath);
      return fs.readFile(resolved, "utf8");
    },
    async writeFile(relativePath: string, contents: string): Promise<void> {
      const resolved = resolveWorkspacePath(workspaceRoot, relativePath);
      await fs.mkdir(path.dirname(resolved), { recursive: true });
      await fs.writeFile(resolved, contents, "utf8");
    },
  };
}

export function getWorkspacePathForTest(workspaceRoot: string, relativePath: string): string {
  return resolveWorkspacePath(workspaceRoot, relativePath);
}
