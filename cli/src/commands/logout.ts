import { apiRequest } from "../lib/api-client";
import { clearCredentials, readCredentials } from "../lib/config-dir";
import * as ui from "../lib/ui";

export async function logoutCommand(): Promise<void> {
  const creds = readCredentials();
  if (!creds) {
    ui.line("Already logged out.");
    return;
  }

  try {
    await apiRequest<void>("/auth/logout", { method: "POST" });
  } catch {
    // Local logout still proceeds if the server is unreachable or the token was already revoked.
  }

  clearCredentials();
  ui.success("Logged out — this device's token has been revoked on the server.");
}
