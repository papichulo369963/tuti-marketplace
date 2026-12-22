// My conversations, newest first.
import { router } from "expo-router";
import { ListRow } from "../components/ListRow";
import { Ready, Screen } from "../components/Screen";
import { SignInFirst } from "../components/SignInFirst";
import { Txt } from "../components/Txt";
import { api } from "../data/api";
import { useLoad } from "../data/useLoad";
import { useI18n } from "../i18n/LanguageProvider";
import { useSession } from "../session/SessionProvider";
import { color } from "../theme/tokens";

export default function ChatsScreen() {
  const { t } = useI18n();
  const { me } = useSession();
  return <Screen title={t("chats.title")}>{me ? <Chats /> : <SignInFirst why="you.signIn" next="/chats" />}</Screen>;
}

function Chats() {
  const { t } = useI18n();
  const loaded = useLoad(() => api.threads(), [], 8000);
  return (
    <Ready loaded={loaded}>
      {(threads) =>
        threads.length === 0 ? (
          <Txt variant="body-lg" color={color["on-surface-variant"]}>{t("chats.empty")}</Txt>
        ) : (
          <>
            {threads.map((c) => (
              <ListRow
                key={c.id}
                image={c.product_image}
                title={c.counterpart.name}
                detail={`${c.product_title}\n${c.last_preview}`}
                dot={c.unread}
                onPress={() => router.push({ pathname: "/chat/[threadId]", params: { threadId: c.id } })}
              />
            ))}
          </>
        )
      }
    </Ready>
  );
}
