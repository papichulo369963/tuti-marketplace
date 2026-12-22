// The sentence to show for a failed request. The server already explains its own refusals.
import type { MessageKey } from "../i18n/es";

export function errorText(t: (key: MessageKey) => string, message: string): string {
  if (message === "offline") return t("error.offline");
  if (!message || message === "generic") return t("error.generic");
  return message;
}
