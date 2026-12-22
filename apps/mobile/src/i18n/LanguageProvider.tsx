// Holds the chosen language (Spanish by default) and gives screens a t() function.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { en } from "./en";
import { es, type MessageKey } from "./es";
import { serverText } from "./serverText";

export type Language = "es" | "en";
type Vars = Record<string, string | number>;
type LanguageContextValue = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: MessageKey, vars?: Vars) => string;
  /** Categories, conditions and dates written by the server, in the chosen language. */
  fixed: (text: string) => string;
};

const STORAGE_KEY = "tuti.language";
const messages: Record<Language, Record<MessageKey, string>> = { es, en };
const LanguageContext = createContext<LanguageContextValue | null>(null);

function fill(text: string, vars?: Vars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ""));
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("es");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === "es" || saved === "en") setLanguageState(saved);
      })
      .catch(() => undefined);
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    AsyncStorage.setItem(STORAGE_KEY, lang).catch(() => undefined);
  }, []);

  const t = useCallback((key: MessageKey, vars?: Vars) => fill(messages[language][key], vars), [language]);
  const fixed = useCallback((text: string) => serverText(language, text), [language]);
  const value = useMemo(() => ({ language, setLanguage, t, fixed }), [language, setLanguage, t, fixed]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useI18n must be used inside LanguageProvider");
  return ctx;
}
