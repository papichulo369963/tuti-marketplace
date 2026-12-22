// Public profile of a person: stars, comments and what they sell. Never the phone.
import { useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Card } from "../../components/Card";
import { ProductGrid } from "../../components/ProductGrid";
import { Ready, Screen } from "../../components/Screen";
import { Stars } from "../../components/Stars";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { color, space } from "../../theme/tokens";

export default function PersonScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const { t, fixed } = useI18n();
  const loaded = useLoad(() => api.person(handle), [handle]);
  return (
    <Screen title={loaded.data?.user.short_name ?? t("common.loading")} wide>
      <Ready loaded={loaded}>
        {({ user, listings, ratings }) => (
          <>
            <Card>
              <Txt variant="title-lg">{user.name}</Txt>
              <Txt variant="body-md" color={color["on-surface-variant"]}>{user.zone}, {user.city} · {t("person.since", { date: fixed(user.member_since) })}</Txt>
              <View style={styles.row}>
                {user.rating !== null && <Stars value={Math.round(user.rating)} />}
                <Txt variant="body-md">
                  {user.rating === null ? t("person.new") : `${user.rating.toFixed(1)} (${user.rating_count})`} · {t("person.sales", { count: user.sales_count })} · {t("person.purchases", { count: user.purchases_count })}
                </Txt>
              </View>
            </Card>
            {ratings.map((r, i) => (
              <Card key={i}>
                <Stars value={r.stars} size={16} />
                {r.comment ? <Txt variant="body-lg">{r.comment}</Txt> : null}
                <Txt variant="label-md" color={color["on-surface-variant"]}>{r.by} · {fixed(r.at)}</Txt>
              </Card>
            ))}
            {listings.length > 0 && <Txt variant="title-md">{t("person.listings")}</Txt>}
            <ProductGrid products={listings} />
          </>
        )}
      </Ready>
    </Screen>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", alignItems: "center", gap: space.sm, flexWrap: "wrap" } });
