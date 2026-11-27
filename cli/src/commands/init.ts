import { apiRequest } from "../lib/api-client";
import { detectGitRemote } from "../lib/git";
import { appendEnvIgnoreRules, isEnvIgnored } from "../lib/gitignore";
import { promptConfirm } from "../lib/prompt";
import * as ui from "../lib/ui";
import { pullCommand } from "./pull";
import type { ProjectDto } from "../lib/types";

export async function initCommand(): Promise<void> {
  const cwd = process.cwd();
  const remote = detectGitRemote(cwd);

  if (!remote) {
    ui.line("No git remote detected in this directory. Run `nvault pull <project>` and specify a project by name instead.");
    return;
  }

  ui.blank();
  ui.keyValuePanel("Repository", [{ label: "Git remote", value: remote }]);
  ui.blank();

  const { project } = await apiRequest<{ project: ProjectDto | null }>(
    `/projects/by-git-remote?url=${encodeURIComponent(remote)}`,
  );

  if (!project) {
    ui.line("No matching nvault project found for this repository.");
    ui.line("Link this repository to a project in the web app (Projects → open your project → Git repository).");
    return;
  }

  ui.keyValuePanel("nvault project", [{ label: "Name", value: ui.bold(project.name) }]);
  ui.blank();

  const restore = await promptConfirm("Restore its environment files here?", true);
  if (!restore) return;

  await pullCommand(project, undefined, {});

  if (!isEnvIgnored(cwd)) {
    ui.blank();
    ui.warn(".env is not listed in .gitignore.");
    const addIgnore = await promptConfirm("Add environment files to .gitignore?", true);
    if (addIgnore) {
      appendEnvIgnoreRules(cwd);
      ui.success("Updated .gitignore");
    }
  }

  ui.blank();
  ui.line("Environment restored successfully.");
}
