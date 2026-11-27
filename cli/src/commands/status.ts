import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { apiRequest } from "../lib/api-client";
import { detectGitRemote } from "../lib/git";
import { fileFingerprintHex } from "../lib/vault-client";
import { resolveProjectKey } from "../lib/project-key";
import { unlockVaultForThisCommand } from "../lib/vault-session";
import { symbols } from "../lib/colors";
import * as ui from "../lib/ui";
import type { FileDto, ProjectDto } from "../lib/types";

export async function statusCommand(): Promise<void> {
  const cwd = process.cwd();
  const remote = detectGitRemote(cwd);

  if (!remote) {
    ui.line("Not in a git repository with a detectable remote. Use `nvault files <project>` instead.");
    return;
  }

  const { project } = await apiRequest<{ project: ProjectDto | null }>(
    `/projects/by-git-remote?url=${encodeURIComponent(remote)}`,
  );
  if (!project) {
    ui.line(`No nvault project matches this repository (${remote}).`);
    return;
  }

  ui.line(`Project: ${ui.bold(project.name)}`);
  ui.blank();
  const { files } = await apiRequest<{ files: FileDto[] }>(`/projects/${project.id}/files`);

  if (files.length === 0) {
    ui.line("No files stored in this project yet.");
    return;
  }

  const session = await unlockVaultForThisCommand();
  const projectKey = await resolveProjectKey(project, session);

  for (const file of files) {
    const localPath = join(cwd, file.filename);
    if (!existsSync(localPath)) {
      ui.indent(`${symbols.warn} ${file.filename}  (not present locally — run \`nvault pull\`)`);
      continue;
    }
    if (!file.currentVersion) continue;
    const localFingerprint = await fileFingerprintHex(
      projectKey,
      new Uint8Array(readFileSync(localPath)),
    );
    if (localFingerprint === file.currentVersion.plaintextFingerprint) {
      ui.indent(`${symbols.check} ${file.filename}  up to date`);
    } else {
      ui.indent(`${symbols.warn} ${file.filename}  differs from the latest stored version`);
    }
  }
}
