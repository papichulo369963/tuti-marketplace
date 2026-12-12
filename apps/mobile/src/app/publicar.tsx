// List a product (Stitch 07.1): real photos from the camera, title, category,
// condition, price, area and description. Checked like the server before sending.
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { ChoiceChips } from "../components/ChoiceChips";
import { ErrorState } from "../components/ErrorState";
import { Field } from "../components/Field";
import { Icon } from "../components/Icon";
import { ScreenHeader } from "../components/ScreenHeader";
import { Txt } from "../components/Txt";
import { rules } from "../config/rules";
import { api } from "../data/api";
import { useLoad } from "../data/useLoad";
import type { MessageKey } from "../i18n/es";
import { useI18n } from "../i18n/LanguageProvider";
import { calculateOrderAmounts } from "../money/amounts";
import { formatBsExact } from "../money/formatBs";
import { CONDITIONS, listingProblems, needsDefect, parsePrice, type Condition, type ListingProblem } from "../sell/listing";
import { useSession } from "../session/SessionProvider";
import { color, radius, space } from "../theme/tokens";

const PROBLEM_TEXT: Record<ListingProblem, MessageKey> = {
  photos: "publish.problem.photos",
  title: "publish.problem.title",
  category: "publish.problem.category",
  price: "publish.problem.price",
  zone: "publish.problem.zone",
  defect: "publish.problem.defect",
  description: "publish.problem.description",
  contact: "publish.problem.contact",
};

export default function PublishScreen() {
  const { t } = useI18n();
  const options = useLoad(async () => {
    const [categories, zones] = await Promise.all([api.categories(), api.zones()]);
    return { categories, zones };
  }, []);

  return (
    <View style={styles.screen}>
      <ScreenHeader title={t("publish.title")} />
      {options.loading && !options.data && <ActivityIndicator style={styles.loading} color={color.primary} />}
      {options.error && <ErrorState error={options.error} onRetry={options.reload} />}
      {options.data && <PublishForm categories={options.data.categories} zones={options.data.zones} />}
    </View>
  );
}

function PublishForm({ categories, zones }: { categories: string[]; zones: string[] }) {
  const { t } = useI18n();
  const { profile } = useSession();
  const [photos, setPhotos] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [condition, setCondition] = useState<Condition>("Usado · buen estado");
  const [price, setPrice] = useState("");
  const [zone, setZone] = useState<string | null>(profile?.zone && zones.includes(profile.zone) ? profile.zone : null);
  const [defect, setDefect] = useState("");
  const [description, setDescription] = useState("");
  // Problems show after the first try to publish, then update as the seller fixes them.
  const [tried, setTried] = useState(false);
  const [cameraDenied, setCameraDenied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const draft = { photos, title, category: category ?? "", condition, price, zone: zone ?? "", defect, description };
  const problems = tried ? listingProblems(draft) : [];
  const show = (p: ListingProblem) => (problems.includes(p) ? t(PROBLEM_TEXT[p], { min: p === "photos" ? rules.photosMin : rules.priceMinBob, max: rules.priceMaxBob }) : null);
  const priceValue = parsePrice(price);
  const youGet = priceValue && priceValue >= rules.priceMinBob && priceValue <= rules.priceMaxBob
    ? calculateOrderAmounts(priceValue).seller_gets_bob
    : null;

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setCameraDenied(true);
      return;
    }
    setCameraDenied(false);
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.7 });
    if (!result.canceled && result.assets[0]) {
      setPhotos((p) => [...p, result.assets[0].uri].slice(0, rules.photosMax));
    }
  };

  const publish = async () => {
    setTried(true);
    if (listingProblems(draft).length > 0) return;
    setBusy(true);
    setError(null);
    try {
      const product = await api.publishProduct(draft);
      router.replace({ pathname: "/producto/[id]", params: { id: product.id } });
    } catch (e) {
      const m = (e as Error).message;
      setError(m === "offline" ? t("error.offline") : m === "generic" ? t("error.generic") : m);
      setBusy(false);
    }
  };

  return (
    <>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Txt variant="title-md">{t("publish.photos")}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]}>
          {t("publish.photos.hint", { min: rules.photosMin, max: rules.photosMax })}
        </Txt>
        <View style={styles.photos}>
          {photos.map((uri, i) => (
            <View key={uri} style={styles.photo}>
              <Image source={uri} style={styles.photoImage} contentFit="cover" />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("publish.photos.remove")}
                onPress={() => setPhotos((p) => p.filter((_, j) => j !== i))}
                style={styles.remove}
                hitSlop={8}
              >
                <Icon name="close" size={16} color={color["on-primary"]} />
              </Pressable>
            </View>
          ))}
          {photos.length < rules.photosMax && (
            <Pressable accessibilityRole="button" onPress={takePhoto} style={({ pressed }) => [styles.photo, styles.add, pressed && styles.pressed]}>
              <Icon name="photo_camera" size={28} color={color.primary} />
              <Txt variant="label-md" color={color.primary}>{t("publish.photos.add")}</Txt>
            </Pressable>
          )}
        </View>
        {cameraDenied && <Txt variant="label-md" color={color.error}>{t("publish.photos.denied")}</Txt>}
        {show("photos") && <Txt variant="label-md" color={color.error}>{show("photos")}</Txt>}

        <Field
          label={t("publish.name")}
          value={title}
          onChangeText={setTitle}
          placeholder={t("publish.name.placeholder")}
          maxLength={60}
          error={show("title")}
        />

        <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("publish.category")}</Txt>
        <ChoiceChips label={t("publish.category")} options={categories} selected={category} onSelect={setCategory} />
        {show("category") && <Txt variant="label-md" color={color.error}>{show("category")}</Txt>}

        <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("publish.condition")}</Txt>
        <ChoiceChips label={t("publish.condition")} options={CONDITIONS} selected={condition} onSelect={(c) => setCondition(c as Condition)} />

        {needsDefect(condition) && (
          <Field
            label={t("publish.defect")}
            value={defect}
            onChangeText={setDefect}
            placeholder={t("publish.defect.placeholder")}
            error={show("defect")}
          />
        )}

        <Field
          label={t("publish.price", { min: rules.priceMinBob, max: rules.priceMaxBob })}
          value={price}
          onChangeText={(v) => setPrice(v.replace(/[^\d,.]/g, ""))}
          keyboardType="decimal-pad"
          placeholder="190"
          error={show("price")}
        />
        {youGet !== null && (
          <Txt variant="body-md" color={color.tertiary}>{t("publish.youGet", { amount: formatBsExact(youGet) })}</Txt>
        )}

        <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("publish.zone")}</Txt>
        <ChoiceChips label={t("publish.zone")} options={zones} selected={zone} onSelect={setZone} />
        {show("zone") && <Txt variant="label-md" color={color.error}>{show("zone")}</Txt>}

        <Field
          label={t("publish.description")}
          value={description}
          onChangeText={setDescription}
          placeholder={t("publish.description.placeholder")}
          multiline
          maxLength={1000}
          style={styles.description}
          error={show("description")}
        />

        <Card>
          <Txt variant="body-md" color={color["on-surface-variant"]}>{t("publish.inHandOnly")}</Txt>
        </Card>
        {show("contact") && <Txt variant="body-md" color={color.error}>{show("contact")}</Txt>}
        {error && <Txt variant="body-md" color={color.error}>{error}</Txt>}
      </ScrollView>
      <SafeAreaView edges={["bottom"]} style={styles.bar}>
        <Button label={t("publish.submit")} onPress={publish} disabled={busy} />
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  loading: { marginTop: space.section },
  body: { padding: space["page-margin"], gap: space.sm, width: "100%", maxWidth: 560, alignSelf: "center" },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  photo: { width: 96, height: 96, borderRadius: radius.md, overflow: "hidden" },
  photoImage: { width: "100%", height: "100%" },
  add: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.primary,
    backgroundColor: color["surface-container-lowest"],
  },
  pressed: { opacity: 0.85 },
  remove: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: radius.full,
    backgroundColor: color.scrim,
    alignItems: "center",
    justifyContent: "center",
  },
  description: { minHeight: 120, paddingTop: space.sm, textAlignVertical: "top" },
  bar: {
    backgroundColor: color["surface-container-lowest"],
    borderTopWidth: 1,
    borderTopColor: color["outline-variant"],
    padding: space.md,
  },
});
