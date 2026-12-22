// One conversation about one product: messages, offers and the button to buy.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View, type ScrollViewInstance } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ErrorLine } from "../../components/ErrorLine";
import { Field } from "../../components/Field";
import { ListRow } from "../../components/ListRow";
import { Ready, Screen } from "../../components/Screen";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import type { Message, OfferStatus, Product, Thread } from "../../data/types";
import { useAction } from "../../data/useAction";
import { useLoad } from "../../data/useLoad";
import type { MessageKey } from "../../i18n/es";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatBsCard } from "../../money/formatBs";
import { parsePrice } from "../../sell/listing";
import { useSession } from "../../session/SessionProvider";
import { color, radius, space } from "../../theme/tokens";

const OFFER: Record<OfferStatus, MessageKey> = {
  Pendiente: "offer.pending",
  Aceptada: "offer.accepted",
  Rechazada: "offer.rejected",
  Contraoferta: "offer.countered",
};
type Data = { thread: Thread; messages: Message[]; product: Product };

export default function ChatScreen() {
  const { threadId } = useLocalSearchParams<{ threadId: string }>();
  const { t } = useI18n();
  const { refresh } = useSession();
  const loaded = useLoad(() => api.thread(threadId), [threadId], 3000);
  const scroll = useRef<ScrollViewInstance>(null);
  const count = loaded.data?.messages.length;
  useEffect(() => {
    if (count !== undefined) refresh(); // these messages are read now
  }, [count, refresh]);

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "web" ? undefined : "padding"}>
      <Screen
        title={loaded.data?.thread.counterpart.name ?? t("chats.title")}
        scrollRef={scroll}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
        bottom={loaded.data && <Compose data={loaded.data} onSent={loaded.reload} />}
      >
        <Ready loaded={loaded}>{(data) => <Conversation data={data} onChange={loaded.reload} />}</Ready>
      </Screen>
    </KeyboardAvoidingView>
  );
}

function Conversation({ data, onChange }: { data: Data; onChange: () => void }) {
  const { t } = useI18n();
  const { product, thread, messages } = data;
  const canBuy = thread.role === "buyer" && (product.status === "Activo" || product.reserved_for_me);
  return (
    <>
      <ListRow
        image={product.images[0]}
        title={product.title}
        detail={formatBsCard(product.price_for_me_bob)}
        onPress={() => router.push({ pathname: "/producto/[id]", params: { id: product.id } })}
      />
      <Txt variant="label-md" color={color["on-surface-variant"]} style={styles.center}>
        {t(thread.paid ? "chat.paid" : "chat.safety")}
      </Txt>
      {messages.map((m) => <Bubble key={m.id} message={m} mine={m.sender !== thread.counterpart.handle} threadId={thread.id} onChange={onChange} />)}
      {canBuy && (
        <Card style={product.reserved_for_me ? styles.accepted : undefined}>
          {product.reserved_for_me && <Txt variant="title-md" color={color.tertiary}>{t("product.offerAccepted")}</Txt>}
          <Button
            label={`${t("product.buy")} · ${formatBsCard(product.price_for_me_bob)}`}
            onPress={() => router.push({ pathname: "/comprar/[id]", params: { id: product.id } })}
          />
        </Card>
      )}
    </>
  );
}

function Bubble({ message: m, mine, threadId, onChange }: { message: Message; mine: boolean; threadId: string; onChange: () => void }) {
  const { t } = useI18n();
  const { busy, error, run } = useAction();
  const respond = async (action: "accept" | "reject") => {
    if (await run(() => api.answerOffer(threadId, m.id, action))) onChange();
  };
  return (
    <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
      {m.type === "text" ? (
        <Txt variant="body-lg">{m.text}</Txt>
      ) : (
        <>
          <Txt variant="title-md">{t("offer.title", { amount: formatBsCard(m.amount_bob) })}</Txt>
          <Txt variant="label-md" color={color["on-surface-variant"]}>{t(OFFER[m.status])}</Txt>
          {!mine && m.status === "Pendiente" && (
            <View style={styles.row}>
              <Button label={t("offer.accept")} onPress={() => respond("accept")} disabled={busy} />
              <Button label={t("offer.reject")} variant="outline" onPress={() => respond("reject")} disabled={busy} />
            </View>
          )}
          <ErrorLine>{error}</ErrorLine>
        </>
      )}
      <Txt variant="label-md" color={color["on-surface-variant"]}>{m.at.split(", ").pop()}</Txt>
    </View>
  );
}

function Compose({ data, onSent }: { data: Data; onSent: () => void }) {
  const { t } = useI18n();
  const { busy, error, setError, run } = useAction();
  const [text, setText] = useState("");
  const [offering, setOffering] = useState(false);
  const { thread, product, messages } = data;

  const pending = messages.find((m) => m.type === "offer" && m.status === "Pendiente");
  const pendingIsTheirs = pending?.sender === thread.counterpart.handle;
  const canOffer = product.accepts_offers && product.status === "Activo" && (pending ? pendingIsTheirs : thread.role === "buyer");

  const send = async () => {
    const value = text.trim();
    if (!value) return;
    const amount = parsePrice(value);
    if (offering && amount === null) return setError(t("offer.invalid"));
    const ok = await run(() => (offering && amount !== null ? api.offer(thread.id, amount) : api.sendMessage(thread.id, value)));
    if (!ok) return;
    setText("");
    setOffering(false);
    onSent();
  };
  const switchMode = () => {
    setOffering(!offering);
    setText("");
    setError(null);
  };

  return (
    <View style={styles.compose}>
      <ErrorLine>{error}</ErrorLine>
      <Field
        label={t(offering ? "offer.amount" : "chat.write")}
        value={text}
        onChangeText={(v) => setText(offering ? v.replace(/[^\d,.]/g, "") : v)}
        keyboardType={offering ? "decimal-pad" : "default"}
        maxLength={offering ? 7 : 600}
        onSubmitEditing={send}
        submitBehavior="submit"
      />
      <View style={styles.row}>
        {(canOffer || offering) && (
          <Button label={t(offering ? "common.no" : pending ? "offer.counter" : "offer.make")} variant="outline" onPress={switchMode} style={styles.flex} />
        )}
        <Button label={t(offering ? "offer.send" : "chat.send")} onPress={send} disabled={busy || !text.trim()} style={styles.flex} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  center: { textAlign: "center" },
  accepted: { borderColor: color.tertiary },
  row: { flexDirection: "row", gap: space.sm, flexWrap: "wrap" },
  compose: { gap: space.sm },
  bubble: { maxWidth: "82%", padding: space.md, borderRadius: radius.md, gap: 4 },
  mine: { alignSelf: "flex-end", backgroundColor: color["surface-container-high"] },
  theirs: { alignSelf: "flex-start", backgroundColor: color["surface-container-lowest"], borderWidth: 1, borderColor: color["outline-variant"] },
});
