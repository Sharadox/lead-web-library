import type { Page } from "@sharadox/interface-web-library/page/type";
import type { PageRead } from "@sharadox/interface-web-library/paged-list/type";
import type { ScreenAnswer } from "@sharadox/interface-web-library/screen-action/type";
import type { LeadView } from "@sharadox/lead-web-library/lead-card/type";
import type { LeadState } from "@sharadox/lead-web-library/lead-query/type";
import type { LeadLocale, LeadWords } from "@sharadox/lead-web-library/lead-words/type";

/**
 * The server actions a lead section's buttons call, each answering null once done or why not (`ScreenAnswer`). A
 * button shows only with its action (the application leaves out what the account may not do).
 */
export interface LeadActions {
  /** Makes the client and the draft job, and quotes the lead (the application's "Make a Quotation"). */
  quote?: (leadId: string) => Promise<ScreenAnswer>;
  /** Plans a follow-up: the moment in company time (`yyyy-mm-ddThh:mm`), the application turning it into an instant. */
  followUpAdd?: (leadId: string, dueAt: string, noteText: string) => Promise<ScreenAnswer>;
  followUpFinish?: (followUpId: string) => Promise<ScreenAnswer>;
  lose?: (leadId: string, reasonText: string) => Promise<ScreenAnswer>;
}

export interface LeadSectionProperties {
  /** The state whose leads it shows: its heading, its words when empty, and its heading's id (`lead-<state>`), for the area's side menu. */
  state: LeadState;
  locale: LeadLocale;
  /** The screens' words; the library's own for the locale by default. */
  words?: LeadWords;
  timeZone: string;
  /** The page's time (the injected clock). */
  now: Date;
  /** The first page, on its way (not awaited: the section shows at once). */
  leads: Promise<Page<LeadView>>;
  /** Reads the next page as the list's end scrolls near. */
  readLeadPage?: PageRead<LeadView>;
  actions?: LeadActions;
}
