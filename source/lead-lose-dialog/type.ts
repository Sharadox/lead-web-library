import type { LeadWords } from "@sharadox/lead-web-library/lead-words/type";

export interface LeadLoseDialogProperties {
  open: boolean;
  onClose: () => void;
  words: LeadWords;
  /** Saves why the lead was lost: true once done, so the dialog closes. */
  onSave: (reasonText: string) => Promise<boolean>;
}
