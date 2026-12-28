import type { LeadRefusalReason } from "@sharadox/lead-web-library/lead-refusal/type";
import type { LeadSource, LeadState } from "@sharadox/lead-web-library/lead-query/type";

/** The languages the lead screens speak. */
export type LeadLocale = "en" | "pt";

/** Every word of the lead screens, in one language. */
export interface LeadWords {
  /** Each state, as a section heading and a badge. */
  states: Record<LeadState, string>;
  /** What the leads of each state are, under its heading, in plain words. */
  stateTexts: Record<LeadState, string>;
  /** What a section says when it has no lead. */
  empty: Record<LeadState, string>;
  sources: Record<LeadSource, string>;
  refusals: Record<LeadRefusalReason, string>;
  noParty: string;
  loading: string;
  overdue: string;
  followUpOn: string;
  quote: string;
  followUp: string;
  followUpFinish: string;
  lose: string;
  add: string;
  message: string;
  about: string;
  note: string;
  reason: string;
  date: string;
  time: string;
  chooseDate: string;
  previousMonth: string;
  nextMonth: string;
  save: string;
  cancel: string;
  close: string;
  done: string;
  /** Said once Make a Quotation is done. */
  quoted: string;
  /** Said once a follow-up is added. */
  followUpAdded: string;
  /** Said once a follow-up is done. */
  followUpFinished: string;
  /** Said once a lead is marked as lost. */
  lost: string;
  failed: string;
  /** Refusals the screens don't know (another library's). */
  refused: string;
}
