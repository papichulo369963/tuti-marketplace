// The sentence to show for a failed request. The server already explains its own refusals.
import type { MessageKey } from "../i18n/es";

/** The server wants a signed-in person: ErrorState offers to sign in. */
export const NEEDS_ACCOUNT = "needs-account";

export function errorText(t: (key: MessageKey) => string, message: string): string {
  if (message === "offline") return t("error.offline");
  if (message === NEEDS_ACCOUNT) return t("error.needsAccount");
  if (!message || message === "generic") return t("error.generic");
  return message;
}
