// The reason something could not be done, under its button.
import { color } from "../theme/tokens";
import { Txt } from "./Txt";

export function ErrorLine({ children }: { children: string | null }) {
  return children ? <Txt variant="body-md" color={color.error} accessibilityLiveRegion="polite">{children}</Txt> : null;
}
