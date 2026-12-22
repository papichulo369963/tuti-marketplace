// Runs what a button does: blocks a second tap while it works and keeps the error to show.
import { useCallback, useRef, useState } from "react";
import { useI18n } from "../i18n/LanguageProvider";
import { errorText } from "./errorText";

export function useAction() {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);

  const run = useCallback(async (work: () => Promise<unknown>): Promise<boolean> => {
    if (running.current) return false;
    running.current = true;
    setBusy(true);
    setError(null);
    try {
      await work();
      return true;
    } catch (e) {
      setError(errorText(t, (e as Error).message));
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, [t]);

  return { busy, error, setError, run };
}
