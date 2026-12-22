// Who is using the app on this device. The server gives a session when someone signs in;
// the device remembers it, so nobody types the PIN each time.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, setSession, whenSessionEnds } from "../data/api";
import type { Me } from "../data/types";

type Unread = { chats: number; notices: number };
type SessionValue = {
  ready: boolean;
  seenWelcome: boolean;
  me: Me | null;
  unread: Unread;
  markWelcomeSeen: () => void;
  signIn: (session: { token: string; user: Me }) => void;
  signOut: () => void;
  /** Asks the server again for the profile and what is unread. */
  refresh: () => void;
};

const WELCOME_KEY = "tuti.welcomeSeen";
const SESSION_KEY = "tuti.session";
const CHECK_EVERY_MS = 20_000;
const NOTHING_UNREAD: Unread = { chats: 0, notices: 0 };
const SessionContext = createContext<SessionValue | null>(null);

const forget = () => AsyncStorage.removeItem(SESSION_KEY).catch(() => undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [seenWelcome, setSeenWelcome] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [unread, setUnread] = useState<Unread>(NOTHING_UNREAD);
  const signedIn = me !== null;

  const signOut = useCallback(() => {
    setSession(null);
    setMe(null);
    setUnread(NOTHING_UNREAD);
    forget();
  }, []);

  useEffect(() => {
    whenSessionEnds(signOut);
    Promise.all([AsyncStorage.getItem(WELCOME_KEY), AsyncStorage.getItem(SESSION_KEY)])
      .then(([welcome, saved]) => {
        setSeenWelcome(welcome === "1");
        if (!saved) return;
        const session = JSON.parse(saved) as { token: string; user: Me };
        setSession(session.token);
        setMe(session.user);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, [signOut]);

  const refresh = useCallback(() => {
    api.me()
      .then((r) => {
        setMe(r.user);
        setUnread({ chats: r.unread_chats, notices: r.unread_notifications });
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    refresh();
    const timer = setInterval(refresh, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [signedIn, refresh]);

  const markWelcomeSeen = useCallback(() => {
    setSeenWelcome(true);
    AsyncStorage.setItem(WELCOME_KEY, "1").catch(() => undefined);
  }, []);

  const signIn = useCallback((session: { token: string; user: Me }) => {
    setSession(session.token);
    setMe(session.user);
    setUnread(NOTHING_UNREAD);
    markWelcomeSeen();
    AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session)).catch(() => undefined);
  }, [markWelcomeSeen]);

  const value = useMemo(
    () => ({ ready, seenWelcome, me, unread, markWelcomeSeen, signIn, signOut, refresh }),
    [ready, seenWelcome, me, unread, markWelcomeSeen, signIn, signOut, refresh],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
