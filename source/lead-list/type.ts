import type { PageInput } from "@sharadox/interface-web-library/page/type";
import type { LeadState } from "@sharadox/lead-web-library/lead-query/type";

/** Which leads to list: one state's (every lead when left out), a page at a time. */
export interface LeadListInput extends PageInput {
  state?: LeadState;
}
