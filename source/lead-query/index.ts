import { sql, type Kysely } from "kysely";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";
import type { LeadSource, LeadState } from "@sharadox/lead-web-library/lead-query/type";
import { LeadRefusal } from "@sharadox/lead-web-library/lead-refusal";

/** The earliest follow-up of the lead not done yet. */
export const NEXT_FOLLOW_UP_AT = sql<Date | null>`(select min(f.due_at) from lead_follow_up f
  where f.lead_id = lead.id
  and not exists (select 1 from lead_follow_up_done d where d.lead_follow_up_id = f.id))`;

/** When the lead was quoted or lost. */
export const CLOSED_AT = sql<Date | null>`coalesce(
  (select q.created_at from lead_quoted q where q.lead_id = lead.id),
  (select l.created_at from lead_lost l where l.lead_id = lead.id))`;

/** The lead's state, from its facts. */
export const LEAD_STATE = sql<LeadState>`case
  when exists (select 1 from lead_quoted q where q.lead_id = lead.id) then 'quoted'
  when exists (select 1 from lead_lost l where l.lead_id = lead.id) then 'lost'
  when ${NEXT_FOLLOW_UP_AT} is not null then 'following-up'
  else 'new' end`;

/**
 * The query every lead read starts from: each lead as a `LeadSummary` (its source, state, Party, code, item types,
 * next follow-up, closing facts), to filter and order further.
 *
 * @example
 * const leads = await selectLeads(database).where(LEAD_STATE, "=", "new").execute();
 */
export function selectLeads(database: Kysely<LeadDatabase>) {
  return database.selectFrom("lead").select([
    "lead.id",
    "lead.message_text as messageText",
    sql<LeadSource>`case
      when exists (select 1 from lead_contact_form s where s.lead_id = lead.id) then 'contact-form'
      when exists (select 1 from lead_referral s where s.lead_id = lead.id) then 'referral'
      else 'manual' end`.as("source"),
    LEAD_STATE.as("state"),
    sql<string | null>`(select p.party_id from lead_party p where p.lead_id = lead.id)`.as("partyId"),
    sql<string | null>`(select c.referral_code_id from lead_referral_code c where c.lead_id = lead.id)`.as(
      "referralCodeId",
    ),
    sql<string[]>`coalesce((select array_agg(t.item_type_id order by t.created_at, t.id)
      from lead_item_type t where t.lead_id = lead.id), '{}')`.as("itemTypeIds"),
    sql<string | null>`(select f.id from lead_follow_up f
      where f.lead_id = lead.id
      and not exists (select 1 from lead_follow_up_done d where d.lead_follow_up_id = f.id)
      order by f.due_at, f.id limit 1)`.as("nextFollowUpId"),
    NEXT_FOLLOW_UP_AT.as("nextFollowUpAt"),
    sql<string | null>`(select q.job_id from lead_quoted q where q.lead_id = lead.id)`.as("quotedJobId"),
    sql<string | null>`(select l.reason_text from lead_lost l where l.lead_id = lead.id)`.as("lostReasonText"),
    "lead.created_at as createdAt",
    CLOSED_AT.as("closedAt"),
  ]);
}

/**
 * A lead's follow-ups, in the order they are due.
 *
 * @example
 * const followUps = await selectFollowUps(database).where("lead_follow_up.lead_id", "=", leadId).execute();
 */
export function selectFollowUps(database: Kysely<LeadDatabase>) {
  return database
    .selectFrom("lead_follow_up")
    .select([
      "lead_follow_up.id",
      "lead_follow_up.lead_id as leadId",
      "lead_follow_up.due_at as dueAt",
      "lead_follow_up.note_text as noteText",
      sql<boolean>`exists (select 1 from lead_follow_up_done d where d.lead_follow_up_id = lead_follow_up.id)`.as(
        "done",
      ),
      "lead_follow_up.created_at as createdAt",
    ])
    .orderBy("lead_follow_up.due_at")
    .orderBy("lead_follow_up.id");
}

/**
 * The lead, locked for the rest of the transaction, and whether it is still open; refuses one that isn't there
 * (`lead-not-found`), or, when `open` is asked, one quoted or lost (`lead-closed`).
 *
 * @example
 * await lockLead(transaction, leadId, { open: true });
 */
export async function lockLead(database: Kysely<LeadDatabase>, leadId: string, { open = false } = {}): Promise<void> {
  const lead = await database
    .selectFrom("lead")
    .select(LEAD_STATE.as("state"))
    .where("id", "=", leadId)
    .forUpdate()
    .executeTakeFirst();
  if (!lead) throw new LeadRefusal("lead-not-found");
  if (open && (lead.state === "quoted" || lead.state === "lost")) throw new LeadRefusal("lead-closed");
}
