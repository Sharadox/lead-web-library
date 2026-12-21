/** A follow-up to plan on a lead. */
export interface LeadFollowUpAddInput {
  leadId: string;
  dueAt: Date;
  /** Why, in the staff's words (1–2,000 characters). */
  noteText: string;
}
