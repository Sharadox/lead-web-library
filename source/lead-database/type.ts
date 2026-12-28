import type { ColumnType, Generated } from "kysely";

/** Who made and last changed a row, and when: filled by the audit trigger, never written by hand. */
export interface AuditColumns {
  created_at: ColumnType<Date, Date | undefined, never>;
  created_by: ColumnType<string | null, string | null | undefined, never>;
  last_updated_at: ColumnType<Date | null, never, never>;
  last_updated_by: ColumnType<string | null, never, never>;
}

/** A table that gives a lead (or a follow-up) one type, or one fact, with no data of its own. */
export interface LeadTypeTable extends AuditColumns {
  id: Generated<string>;
  lead_id: string;
}

/** The lead library's tables, as Kysely sees them. */
export interface LeadDatabase {
  /** A request before a quotation: what the person wrote. */
  lead: AuditColumns & { id: Generated<string>; message_text: string };
  /** The Party the lead is from, once there is one (a thing of the party library: no foreign key here). */
  lead_party: AuditColumns & { id: Generated<string>; lead_id: string; party_id: string };
  /** Where it came from: exactly one of the three. */
  lead_contact_form: LeadTypeTable;
  lead_manual: LeadTypeTable;
  lead_referral: LeadTypeTable;
  /** The referral code it came with (a thing of the referral library). */
  lead_referral_code: AuditColumns & { id: Generated<string>; lead_id: string; referral_code_id: string };
  /** What it is about: item types (things of the work library), any number. */
  lead_item_type: AuditColumns & { id: Generated<string>; lead_id: string; item_type_id: string };
  /** When to get back to the person, and why. */
  lead_follow_up: AuditColumns & { id: Generated<string>; lead_id: string; due_at: Date; note_text: string };
  /** A follow-up that was done. */
  lead_follow_up_done: AuditColumns & { id: Generated<string>; lead_follow_up_id: string };
  /** The lead became a quotation: the job made for it (a thing of the work library). */
  lead_quoted: AuditColumns & { id: Generated<string>; lead_id: string; job_id: string };
  /** The lead was lost, and why. */
  lead_lost: AuditColumns & { id: Generated<string>; lead_id: string; reason_text: string };
}
