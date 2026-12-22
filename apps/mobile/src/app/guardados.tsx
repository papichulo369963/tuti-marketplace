// Products I saved with the heart.
import { ProductGrid } from "../components/ProductGrid";
import { Ready, Screen } from "../components/Screen";
import { SignInFirst } from "../components/SignInFirst";
import { Txt } from "../components/Txt";
import { api } from "../data/api";
import { useLoad } from "../data/useLoad";
import { useI18n } from "../i18n/LanguageProvider";
import { useSession } from "../session/SessionProvider";
import { color } from "../theme/tokens";

export default function SavedScreen() {
  const { t } = useI18n();
  const { me } = useSession();
  return <Screen title={t("saved.title")} wide>{me ? <Saved /> : <SignInFirst why="you.signIn" next="/guardados" />}</Screen>;
}

function Saved() {
  const { t } = useI18n();
  const loaded = useLoad(() => api.saved(), []);
  return (
    <Ready loaded={loaded}>
      {(products) =>
        products.length ? <ProductGrid products={products} /> : <Txt variant="body-lg" color={color["on-surface-variant"]}>{t("saved.empty")}</Txt>
      }
    </Ready>
  );
}
