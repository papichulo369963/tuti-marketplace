import { useI18n } from "../i18n/LanguageProvider";
import { splitDuration } from "./duration";

/** Gives a function that writes a number of minutes in the chosen language. */
export function useDuration(): (minutes: number) => string {
  const { t } = useI18n();
  return (minutes) => {
    const { unit, count } = splitDuration(minutes);
    return t(count === 1 ? `time.${unit}` : `time.${unit}s`, { count });
  };
}
