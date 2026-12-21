"use client";
import { useState, type FormEvent } from "react";
import { Button } from "@sharadox/interface-web-library/button";
import { Dialog } from "@sharadox/interface-web-library/dialog";
import { TextArea } from "@sharadox/interface-web-library/text-area";
import type { LeadLoseDialogProperties } from "@sharadox/lead-web-library/lead-lose-dialog/type";
import styles from "./index.module.scss";

/**
 * Marks a lead as lost: why, then Save or Cancel. Save waits with a spinner, and the dialog closes once saved.
 *
 * @example
 * <LeadLoseDialog open={open} onClose={close} words={LEAD_WORDS.en} onSave={lose} />
 */
export function LeadLoseDialog({ open, onClose, words, onSave }: LeadLoseDialogProperties) {
  const [saving, setSaving] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reasonText = String(new FormData(event.currentTarget).get("reasonText")).trim();
    if (!reasonText) return;
    setSaving(true);
    const done = await onSave(reasonText);
    setSaving(false);
    if (done) onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} title={words.lose} closeLabel={words.close}>
      <form className={styles.form} onSubmit={(event) => void submit(event)}>
        <TextArea label={words.reason} name="reasonText" required maxLength={2000} disabled={saving} />
        <div className={styles.buttons}>
          <Button type="button" look="secondary" onClick={onClose} disabled={saving}>
            {words.cancel}
          </Button>
          <Button type="submit" look="danger" pending={saving}>
            {words.save}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
