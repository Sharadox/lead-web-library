"use client";
import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@sharadox/interface-web-library/button";
import { Checkbox } from "@sharadox/interface-web-library/checkbox";
import { Dialog } from "@sharadox/interface-web-library/dialog";
import { useScreenAction } from "@sharadox/interface-web-library/screen-action";
import { TextArea } from "@sharadox/interface-web-library/text-area";
import type { LeadAddProperties } from "@sharadox/lead-web-library/lead-add/type";
import { LEAD_WORDS, explainRefusal } from "@sharadox/lead-web-library/lead-words";
import styles from "./index.module.scss";

/**
 * The Leads area's Add Lead button, before any list: a dialog with the message and what it is about, then Save or
 * Cancel. Save waits with a spinner; the dialog closes once the lead is made, and a notification says so. Needs
 * interface-web-library's `ToastProvider` above it.
 *
 * @example
 * <LeadAdd locale="en" itemTypes={[{ id: sofa.id, name: "Sofa" }]} create={createManualLead} />
 */
export function LeadAdd({ locale, itemTypes, create, ...properties }: LeadAddProperties) {
  const words = properties.words ?? LEAD_WORDS[locale];
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const screenWords = useMemo(
    () => ({
      done: words.done,
      failed: words.failed,
      explain: ({ reason }: { reason: string }) => explainRefusal(words, reason),
    }),
    [words],
  );
  const run = useScreenAction(screenWords);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const messageText = String(form.get("messageText")).trim();
    if (!messageText) return;
    setSaving(true);
    const done = await run(() => create({ messageText, itemTypeIds: form.getAll("itemTypeId").map(String) }));
    setSaving(false);
    if (done) setOpen(false);
  };
  return (
    <>
      <Button look="primary" icon="plus" onClick={() => setOpen(true)}>
        {words.add}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={words.add} closeLabel={words.close}>
        <form className={styles.form} onSubmit={(event) => void submit(event)}>
          <TextArea label={words.message} name="messageText" required maxLength={10_000} disabled={saving} />
          {itemTypes.length > 0 && (
            <fieldset className={styles.choices}>
              <legend className={styles.legend}>{words.about}</legend>
              {itemTypes.map(({ id, name }) => (
                <Checkbox key={id} name="itemTypeId" value={id} label={name} disabled={saving} />
              ))}
            </fieldset>
          )}
          <div className={styles.buttons}>
            <Button type="button" look="secondary" onClick={() => setOpen(false)} disabled={saving}>
              {words.cancel}
            </Button>
            <Button type="submit" look="primary" pending={saving}>
              {words.save}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
