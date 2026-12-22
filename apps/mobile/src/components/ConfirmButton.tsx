// A button for steps that move money or cannot be undone: the first tap explains what will
// happen, the second one does it.
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useI18n } from "../i18n/LanguageProvider";
import { color, space } from "../theme/tokens";
import { Button } from "./Button";
import { Card } from "./Card";
import { Txt } from "./Txt";

type Props = { label: string; explain: string; confirm: string; onConfirm: () => void; disabled?: boolean; primary?: boolean };

export function ConfirmButton({ label, explain, confirm, onConfirm, disabled, primary }: Props) {
  const { t } = useI18n();
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button label={label} variant={primary ? "primary" : "outline"} onPress={() => setAsking(true)} disabled={disabled} />;
  return (
    <Card style={styles.card}>
      <Txt variant="body-md">{explain}</Txt>
      <View style={styles.row}>
        <Button label={t("common.no")} variant="outline" onPress={() => setAsking(false)} style={styles.flex} />
        <Button
          label={confirm}
          onPress={() => {
            setAsking(false);
            onConfirm();
          }}
          disabled={disabled}
          style={styles.flex}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderColor: color.primary },
  row: { flexDirection: "row", gap: space.sm },
  flex: { flex: 1 },
});
