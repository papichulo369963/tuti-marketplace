// Any address that does not exist: says so in the person's language and offers the way home.
import { useRouter } from "expo-router";
import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { Txt } from "../components/Txt";
import { useI18n } from "../i18n/LanguageProvider";

export default function NotFoundScreen() {
  const { t } = useI18n();
  const router = useRouter();
  const home = () => router.replace("/");
  return (
    <Screen title={t("notFound.title")} onBack={home}>
      <Txt variant="body-lg">{t("notFound.body")}</Txt>
      <Button label={t("notFound.home")} onPress={home} />
    </Screen>
  );
}
