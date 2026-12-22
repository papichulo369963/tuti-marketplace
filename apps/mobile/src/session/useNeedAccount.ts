// Browsing is open to everyone; buying, saving or writing needs an account.
// Gives a function that runs an action, or first takes the person to sign in and back here.
import { router, usePathname } from "expo-router";
import { useSession } from "./SessionProvider";

export function useNeedAccount(): (action: () => void, comeBackTo?: string) => void {
  const { me, seenWelcome } = useSession();
  const here = usePathname();
  return (action, comeBackTo) => {
    if (me) return action();
    router.push({ pathname: seenWelcome ? "/ingresar" : "/bienvenida", params: { next: comeBackTo ?? here } });
  };
}
