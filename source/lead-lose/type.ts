/** A lead that was lost, and why. */
export interface LeadLoseInput {
  leadId: string;
  /** In the staff's words (1–2,000 characters). */
  reasonText: string;
}
