// Notices: what happened with my orders, offers and claims. Opening this marks them as read.
import { router, type Href } from "expo-router";
import { useEffect } from "react";
import { ListRow } from "../components/ListRow";
import { Ready, Screen } from "../components/Screen";
import { SignInFirst } from "../components/SignInFirst";
import { Txt } from "../components/Txt";
import { api } from "../data/api";
import { useLoad } from "../data/useLoad";
import { useI18n } from "../i18n/LanguageProvider";
import { useSession } from "../session/SessionProvider";
import { color } from "../theme/tokens";

export default function NoticesScreen() {
  const { t } = useI18n();
  const { me } = useSession();
  return <Screen title={t("notices.title")}>{me ? <Notices /> : <SignInFirst why="you.signIn" next="/avisos" />}</Screen>;
}

function Notices() {
  const { t, fixed } = useI18n();
  const { refresh } = useSession();
  const loaded = useLoad(() => api.notices(), []);
  const arrived = loaded.data !== null;
  useEffect(() => {
    if (arrived) api.readNotices().then(refresh).catch(() => undefined);
  }, [arrived, refresh]);

  return (
    <Ready loaded={loaded}>
      {(notices) =>
        notices.length === 0 ? (
          <Txt variant="body-lg" color={color["on-surface-variant"]}>{t("notices.empty")}</Txt>
        ) : (
          <>
            {notices.map((n) => (
              <ListRow key={n.id} title={n.title} detail={`${n.body}\n${fixed(n.at)}`} dot={!n.read} onPress={() => router.push(n.href as Href)} />
            ))}
          </>
        )
      }
    </Ready>
  );
}
