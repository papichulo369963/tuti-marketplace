// Who is using the app on this device: whether they saw the welcome screens and,
// once they sign in, their name and zone. Saved on the device only.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Profile = { phone: string; name: string; zone: string };

type SessionValue = {
  ready: boolean;
  seenWelcome: boolean;
  profile: Profile | null;
  markWelcomeSeen: () => void;
  signIn: (profile: Profile) => void;
  signOut: () => void;
};

const WELCOME_KEY = "tuti.welcomeSeen";
const PROFILE_KEY = "tuti.profile";
const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [seenWelcome, setSeenWelcome] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    Promise.all([AsyncStorage.getItem(WELCOME_KEY), AsyncStorage.getItem(PROFILE_KEY)])
      .then(([welcome, saved]) => {
        setSeenWelcome(welcome === "1");
        if (saved) setProfile(JSON.parse(saved) as Profile);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  const markWelcomeSeen = useCallback(() => {
    setSeenWelcome(true);
    AsyncStorage.setItem(WELCOME_KEY, "1").catch(() => undefined);
  }, []);

  const signIn = useCallback((p: Profile) => {
    setProfile(p);
    setSeenWelcome(true);
    AsyncStorage.multiSet([[PROFILE_KEY, JSON.stringify(p)], [WELCOME_KEY, "1"]]).catch(() => undefined);
  }, []);

  const signOut = useCallback(() => {
    setProfile(null);
    AsyncStorage.removeItem(PROFILE_KEY).catch(() => undefined);
  }, []);

  const value = useMemo(
    () => ({ ready, seenWelcome, profile, markWelcomeSeen, signIn, signOut }),
    [ready, seenWelcome, profile, markWelcomeSeen, signIn, signOut],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
