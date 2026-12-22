// Loads data for a screen: when it opens, each time the person comes back to it and,
// with pollMs, every few seconds while it is in view. Old data stays while new data arrives.
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

export type Loaded<T> = { data: T | null; error: string | null; reload: () => void };

export function useLoad<T>(load: () => Promise<T>, deps: unknown[], pollMs = 0): Loaded<T> {
  const [state, setState] = useState<{ data: T | null; error: string | null }>({ data: null, error: null });
  const latest = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(load, deps);

  const fetchNow = useCallback(() => {
    const turn = ++latest.current; // only the newest answer counts
    run()
      .then((data) => turn === latest.current && setState({ data, error: null }))
      .catch((e: Error) => turn === latest.current && setState((s) => ({ data: s.data, error: e.message })));
  }, [run]);

  // Different thing to show (another product, another search): forget the old one.
  const first = useRef(true);
  useEffect(() => {
    if (!first.current) setState({ data: null, error: null });
    first.current = false;
  }, [run]);

  useFocusEffect(
    useCallback(() => {
      fetchNow();
      const timer = pollMs ? setInterval(fetchNow, pollMs) : undefined;
      return () => clearInterval(timer);
    }, [fetchNow, pollMs]),
  );

  return { ...state, reload: fetchNow };
}
