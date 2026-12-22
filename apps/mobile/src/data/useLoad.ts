// Loads data for a screen: when it opens, each time the person comes back to it and,
// with pollMs, every few seconds while it is in view. Old data stays while new data arrives.
// It waits until the saved session is back, and starts again when someone signs in or out.
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "../session/SessionProvider";
import { NEEDS_ACCOUNT } from "./errorText";
import { ApiError } from "./http";

export type Loaded<T> = { data: T | null; error: string | null; reload: () => void };

export function useLoad<T>(load: () => Promise<T>, deps: unknown[], pollMs = 0): Loaded<T> {
  const { ready, me } = useSession();
  const who = me?.handle;
  const [state, setState] = useState<{ data: T | null; error: string | null }>({ data: null, error: null });
  const latest = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(load, [...deps, who]);

  const fetchNow = useCallback(() => {
    const turn = ++latest.current; // only the newest answer counts
    run()
      .then((data) => turn === latest.current && setState({ data, error: null }))
      .catch((e: Error) => {
        if (turn !== latest.current) return;
        const signedOut = e instanceof ApiError && e.status === 401;
        setState((s) => ({ data: signedOut ? null : s.data, error: signedOut ? NEEDS_ACCOUNT : e.message }));
      });
  }, [run]);

  // Different thing to show (another product, another search): forget the old one.
  const first = useRef(true);
  useEffect(() => {
    if (!first.current) setState({ data: null, error: null });
    first.current = false;
  }, [run]);

  useFocusEffect(
    useCallback(() => {
      if (!ready) return;
      fetchNow();
      const timer = pollMs ? setInterval(fetchNow, pollMs) : undefined;
      return () => clearInterval(timer);
    }, [ready, fetchNow, pollMs]),
  );

  return { ...state, reload: fetchNow };
}
