import type { LeadSummary } from "@sharadox/lead-web-library/lead-query/type";
import type { LeadLocale, LeadWords } from "@sharadox/lead-web-library/lead-words/type";

/** A lead as a screen shows it: the application adds the names of what other libraries own. */
export interface LeadView extends LeadSummary {
  /** The Party's name (the application reads it from the party library). */
  partyName?: string | null;
  /** The item types' names, in the reader's language. */
  itemTypeNames?: readonly string[];
}

export interface LeadCardProperties {
  lead: LeadView;
  locale: LeadLocale;
  words: LeadWords;
  /** The company's time zone, for the times shown and planned. */
  timeZone: string;
  /** The page's time (the injected clock): a follow-up due before it is overdue. */
  now: Date;
  /** Its change is on its way: the buttons wait. */
  pending?: boolean;
  /** Each button shows only with its handler (the account may write leads). */
  onQuote?: () => void;
  onFollowUp?: (dueAt: string, noteText: string) => Promise<boolean>;
  onFollowUpFinish?: () => void;
  onLose?: (reasonText: string) => Promise<boolean>;
}
