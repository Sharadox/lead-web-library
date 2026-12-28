import type { LeadLocale, LeadWords } from "@sharadox/lead-web-library/lead-words/type";

export interface LeadFollowUpDialogProperties {
  open: boolean;
  onClose: () => void;
  locale: LeadLocale;
  words: LeadWords;
  /** Where the date and time start (`yyyy-mm-ddThh:mm`, company time): the next day at 10:00, for example. */
  defaultDueAt: string;
  /** Saves it (the moment in company time, and the note): true once done, so the dialog closes. */
  onSave: (dueAt: string, noteText: string) => Promise<boolean>;
}
