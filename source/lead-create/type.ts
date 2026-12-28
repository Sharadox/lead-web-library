import type { LeadSource } from "@sharadox/lead-web-library/lead-query/type";

/** A new lead: where it came from and what the person wrote, and what is known already. */
export interface LeadCreateInput {
  source: LeadSource;
  messageText: string;
  /** The Party it is from, when one exists (the platform makes it at once from a contact form's name and email). */
  partyId?: string;
  /** The referral code it came with. */
  referralCodeId?: string;
  /** What it is about (item types); repeated ones count once. */
  itemTypeIds?: readonly string[];
}
