// Help: how the protected payment works, in questions and answers. Times come from the server.
import { Card } from "../components/Card";
import { Ready, Screen } from "../components/Screen";
import { Txt } from "../components/Txt";
import { api } from "../data/api";
import { useLoad } from "../data/useLoad";
import { useI18n } from "../i18n/LanguageProvider";
import { useDuration } from "../time/useDuration";

const TOPICS = ["protected", "code", "late", "claim", "appeal", "fee", "outside", "test"] as const;

export default function HelpScreen() {
  const { t } = useI18n();
  const duration = useDuration();
  const meta = useLoad(() => api.meta(), []);
  return (
    <Screen title={t("help.title")}>
      <Ready loaded={meta}>
        {({ rules }) => {
          const times = {
            handover: duration(rules.handover_minutes),
            answer: duration(rules.claim_answer_minutes),
            appeal: duration(rules.appeal_minutes),
          };
          return TOPICS.map((topic) => (
            <Card key={topic}>
              <Txt variant="title-md">{t(`help.${topic}.q`)}</Txt>
              <Txt variant="body-lg">{t(`help.${topic}.a`, times)}</Txt>
            </Card>
          ));
        }}
      </Ready>
    </Screen>
  );
}
