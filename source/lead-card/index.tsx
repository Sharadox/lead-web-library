"use client";
import { useState } from "react";
import { Button } from "@sharadox/interface-web-library/button";
import { Card } from "@sharadox/interface-web-library/card";
import { StatusBadge } from "@sharadox/interface-web-library/status-badge";
import type { LeadCardProperties } from "@sharadox/lead-web-library/lead-card/type";
import { LeadFollowUpDialog } from "@sharadox/lead-web-library/lead-follow-up-dialog";
import { LeadLoseDialog } from "@sharadox/lead-web-library/lead-lose-dialog";
import { formatLeadTime, nextDayAt } from "@sharadox/lead-web-library/lead-time";
import styles from "./index.module.scss";

/** When a new follow-up starts: the next day at this time. */
const FOLLOW_UP_TIME = "10:00";

/**
 * One lead's card: who it is from (or "No Client Yet"), what they wrote, where it came from, what it is about, its next
 * follow-up (marked overdue once past), why it was lost; then its buttons (beside the details, centered on the card's
 * height, or under them on a phone): Make a Quotation, Follow Up (a dialog), Follow-Up Done and Mark as Lost (a
 * dialog), each only with its handler and only while the lead is open.
 *
 * @example
 * <LeadCard lead={lead} locale="en" words={LEAD_WORDS.en} timeZone="Europe/Lisbon" now={now} onQuote={quote} />
 */
export function LeadCard({
  lead,
  locale,
  words,
  timeZone,
  now,
  pending = false,
  onQuote,
  onFollowUp,
  onFollowUpFinish,
  onLose,
}: LeadCardProperties) {
  const [dialog, setDialog] = useState<"follow-up" | "lose" | null>(null);
  const [opened, setOpened] = useState(0);
  const show = (which: "follow-up" | "lose") => {
    setOpened((count) => count + 1);
    setDialog(which);
  };
  const open = lead.state === "new" || lead.state === "following-up";
  const overdue = lead.nextFollowUpAt !== null && lead.nextFollowUpAt < now;
  const buttons = open && (
    <div className={styles.buttons}>
      {onQuote && (
        <Button look="primary" icon="document-check" disabled={pending} onClick={onQuote}>
          {words.quote}
        </Button>
      )}
      {onFollowUp && (
        <Button look="secondary" icon="calendar" disabled={pending} onClick={() => show("follow-up")}>
          {words.followUp}
        </Button>
      )}
      {onFollowUpFinish && lead.nextFollowUpId && (
        <Button look="secondary" icon="check" disabled={pending} onClick={onFollowUpFinish}>
          {words.followUpFinish}
        </Button>
      )}
      {onLose && (
        <Button look="secondary" disabled={pending} onClick={() => show("lose")}>
          {words.lose}
        </Button>
      )}
    </div>
  );
  return (
    <article className={styles.lead} aria-busy={pending || undefined}>
      {/* Its buttons after its details: beside them, centered on the card's height, where there is room; under them
      on a phone (never between its heading and its details, as a card's own action would be). */}
      <Card>
        <div className={styles.layout}>
          <div className={styles.body}>
            <h2 className={styles.title}>{lead.partyName ?? words.noParty}</h2>
            {lead.messageText && <div className={styles.description}>{lead.messageText}</div>}
            <div className={styles.facts}>
              <StatusBadge>{words.sources[lead.source]}</StatusBadge>
              {overdue && <StatusBadge tone="danger">{words.overdue}</StatusBadge>}
              {lead.itemTypeNames && lead.itemTypeNames.length > 0 && (
                <span className={styles.about}>{lead.itemTypeNames.join(", ")}</span>
              )}
              {lead.nextFollowUpAt && (
                <span className={styles.about}>
                  {words.followUpOn} {formatLeadTime(lead.nextFollowUpAt, locale, timeZone)}
                </span>
              )}
              {lead.lostReasonText && <span className={styles.about}>{lead.lostReasonText}</span>}
            </div>
          </div>
          {buttons}
        </div>
      </Card>
      {onFollowUp && (
        <LeadFollowUpDialog
          // A new key each time it opens: it starts again from the next day.
          key={opened}
          open={dialog === "follow-up"}
          onClose={() => setDialog(null)}
          locale={locale}
          words={words}
          defaultDueAt={nextDayAt(now, timeZone, FOLLOW_UP_TIME)}
          onSave={onFollowUp}
        />
      )}
      {onLose && (
        <LeadLoseDialog
          key={-opened}
          open={dialog === "lose"}
          onClose={() => setDialog(null)}
          words={words}
          onSave={onLose}
        />
      )}
    </article>
  );
}
