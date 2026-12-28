/** Where a lead came from. */
export type LeadSource = "contact-form" | "manual" | "referral";

/** Where a lead is: new, being followed up (an open follow-up), quoted (a job made for it) or lost. */
export type LeadState = "new" | "following-up" | "quoted" | "lost";

/** A lead as lists show it. Values another library owns are ids (`null` when there is none). */
export interface LeadSummary {
  id: string;
  messageText: string;
  source: LeadSource;
  state: LeadState;
  partyId: string | null;
  referralCodeId: string | null;
  itemTypeIds: string[];
  /** The earliest follow-up not done yet, and when it is due. */
  nextFollowUpId: string | null;
  nextFollowUpAt: Date | null;
  quotedJobId: string | null;
  lostReasonText: string | null;
  createdAt: Date;
  /** When it was quoted or lost. */
  closedAt: Date | null;
}

/** When to get back to the person, and why. */
export interface LeadFollowUp {
  id: string;
  leadId: string;
  dueAt: Date;
  noteText: string;
  done: boolean;
  createdAt: Date;
}

/** A lead with its follow-ups, in the order they are due. */
export interface Lead extends LeadSummary {
  followUps: LeadFollowUp[];
}
