"use client";
import { useState, type FormEvent } from "react";
import { Button } from "@sharadox/interface-web-library/button";
import { DateTimeField } from "@sharadox/interface-web-library/date-time-field";
import { Dialog } from "@sharadox/interface-web-library/dialog";
import { TextArea } from "@sharadox/interface-web-library/text-area";
import type { LeadFollowUpDialogProperties } from "@sharadox/lead-web-library/lead-follow-up-dialog/type";
import styles from "./index.module.scss";

/**
 * Plans a follow-up on a lead: a date and time (company time) and a note, then Save or Cancel. Save waits with a
 * spinner, and the dialog closes once saved.
 *
 * @example
 * <LeadFollowUpDialog open={open} onClose={close} locale="en" words={LEAD_WORDS.en} defaultDueAt="2027-01-05T10:00" onSave={save} />
 */
export function LeadFollowUpDialog({
  open,
  onClose,
  locale,
  words,
  defaultDueAt,
  onSave,
}: LeadFollowUpDialogProperties) {
  const [dueAt, setDueAt] = useState(defaultDueAt);
  const [saving, setSaving] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const noteText = String(new FormData(event.currentTarget).get("noteText")).trim();
    if (!dueAt || !noteText) return;
    setSaving(true);
    const done = await onSave(dueAt, noteText);
    setSaving(false);
    if (done) onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} title={words.followUp} closeLabel={words.close}>
      <form className={styles.form} onSubmit={(event) => void submit(event)}>
        <DateTimeField
          label={words.date}
          timeLabel={words.time}
          words={words}
          locale={locale}
          value={dueAt}
          onChange={setDueAt}
        />
        <TextArea label={words.note} name="noteText" required maxLength={2000} disabled={saving} />
        <div className={styles.buttons}>
          <Button type="button" look="secondary" onClick={onClose} disabled={saving}>
            {words.cancel}
          </Button>
          <Button type="submit" look="primary" pending={saving}>
            {words.save}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
