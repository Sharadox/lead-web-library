import type { ScreenAnswer } from "@sharadox/interface-web-library/screen-action/type";
import type { LeadLocale, LeadWords } from "@sharadox/lead-web-library/lead-words/type";

/** An item type a lead may be about, with its name in the reader's language. */
export interface LeadItemTypeOption {
  id: string;
  name: string;
}

export interface LeadAddProperties {
  locale: LeadLocale;
  words?: LeadWords;
  /** The item types to choose from. */
  itemTypes: readonly LeadItemTypeOption[];
  /** Makes the lead by hand (`lead-create` with the source `manual`): null once done, or why not. */
  create: (input: { messageText: string; itemTypeIds: string[] }) => Promise<ScreenAnswer>;
}
