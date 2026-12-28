/** What changes on an open lead: only what is given; `null` takes a Party or a code away. */
export interface LeadUpdateInput {
  leadId: string;
  messageText?: string;
  partyId?: string | null;
  referralCodeId?: string | null;
  /** The whole new list of item types (repeated ones count once). */
  itemTypeIds?: readonly string[];
}
