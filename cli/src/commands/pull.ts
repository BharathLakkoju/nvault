import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { apiRequest } from "../lib/api-client";
import { resolveProject } from "../lib/resolve-project";
import { unlockVaultForThisCommand } from "../lib/vault-session";
import { resolveProjectKey } from "../lib/project-key";
import { decryptFile } from "../lib/vault-client";
import { promptConfirm } from "../lib/prompt";
import * as ui from "../lib/ui";
import type { DownloadedFileDto, FileDto, ProjectDto } from "../lib/types";

export interface PullOptions {
  yes?: boolean;
}

async function writeWithBackup(cwd: string, filename: string, content: Uint8Array, yes?: boolean): Promise<boolean> {
  const path = join(cwd, filename);
  if (existsSync(path)) {
    const existing = readFileSync(path);
    if (Buffer.compare(existing, Buffer.from(content)) === 0) {
      return false; // already up to date, nothing to do
    }
    if (!yes) {
      const overwrite = await promptConfirm(`${filename} already exists locally. Overwrite?`);
      if (!overwrite) return false;
    }
    const backupPath = `${path}.bak.${Date.now()}`;
    renameSync(path, backupPath);
    ui.indent(`(backed up existing ${filename} to ${backupPath.split("/").pop()})`);
  }
  writeFileSync(path, content);
  return true;
}

export async function pullCommand(
  projectNameOrProject: string | ProjectDto | undefined,
  filename: string | undefined,
  options: PullOptions,
): Promise<void> {
  const cwd = process.cwd();
  const project =
    typeof projectNameOrProject === "object" && projectNameOrProject !== null
      ? projectNameOrProject
      : await resolveProject(projectNameOrProject);
  const session = await unlockVaultForThisCommand();
  const projectKey = await resolveProjectKey(project, session);

  const { files } = await apiRequest<{ files: FileDto[] }>(`/projects/${project.id}/files`);
  const targets = filename ? [filename] : files.filter((f) => f.currentVersion).map((f) => f.filename);

  if (targets.length === 0) {
    ui.line(`No files to restore in ${project.name}.`);
    return;
  }

  ui.blank();
  ui.keyValuePanel("Pull", [
    { label: "Project", value: ui.bold(project.name) },
    { label: "Directory", value: cwd },
    { label: "Files", value: String(targets.length) },
  ]);
  ui.blank();

  const restore = ui.createSpinner("Decrypting and restoring…");
  restore.start();
  const outcomes: string[][] = [];
  let written = 0;

  try {
    for (const name of targets) {
      restore.update(`Restoring ${name}…`);
      const file = files.find((f) => f.filename === name);
      if (!file?.currentVersion) {
        outcomes.push([name, "not in project"]);
        continue;
      }
      const downloaded = await apiRequest<DownloadedFileDto>(
        `/projects/${project.id}/files/${file.id}/versions/${file.currentVersion.id}`,
      );
      const plaintext = await decryptFile(projectKey, downloaded.payload);
      const wrote = await writeWithBackup(cwd, name, plaintext, options.yes);
      if (wrote) {
        outcomes.push([name, "restored"]);
        written++;
      } else {
        outcomes.push([name, "skipped (unchanged)"]);
      }
    }
    restore.succeed(`${written} file(s) restored`);
  } catch (err) {
    restore.stop();
    throw err;
  }

  ui.blank();
  ui.boxedTable(
    project.name,
    [
      { header: "File", minWidth: 16 },
      { header: "Result", minWidth: 14, align: "right" },
    ],
    outcomes,
  );
}
