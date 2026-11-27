import { apiRequest } from "../lib/api-client";
import * as ui from "../lib/ui";

export async function whoamiCommand(): Promise<void> {
  const me = await apiRequest<{ user: { email: string; name: string | null } }>("/auth/me");
  ui.line(me.user.name ? `${me.user.name} <${me.user.email}>` : me.user.email);
}
