import { apiRequest } from "../lib/api-client";
import { resolveProject } from "../lib/resolve-project";
import * as ui from "../lib/ui";
import type { FileDto } from "../lib/types";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export async function filesCommand(projectName?: string): Promise<void> {
  const project = await resolveProject(projectName);
  const { files } = await apiRequest<{ files: FileDto[] }>(`/projects/${project.id}/files`);

  if (files.length === 0) {
    ui.line(`No files in ${project.name} yet.`);
    return;
  }

  ui.boxedTable(
    project.name,
    [
      { header: "File", minWidth: 14 },
      { header: "Version", minWidth: 7, align: "right" },
      { header: "Size", minWidth: 8, align: "right" },
    ],
    files.map((file) => {
      const v = file.currentVersion;
      return [
        file.filename,
        v ? `v${v.versionNumber}` : "—",
        v ? formatBytes(v.plaintextSize) : "—",
      ];
    }),
  );
}
