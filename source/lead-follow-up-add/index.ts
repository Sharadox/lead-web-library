import type { Kysely } from "kysely";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";
import type { LeadFollowUpAddInput } from "@sharadox/lead-web-library/lead-follow-up-add/type";
import { lockLead, selectFollowUps } from "@sharadox/lead-web-library/lead-query";
import type { LeadFollowUp } from "@sharadox/lead-web-library/lead-query/type";
import { inLeadTransaction } from "@sharadox/lead-web-library/lead-transaction";

/**
 * Plans a follow-up on an open lead (it is then "following up"); refuses a lead that isn't there (`lead-not-found`)
 * or is closed (`lead-closed`).
 *
 * @example
 * await addLeadFollowUp(database, { leadId, dueAt: new Date("2027-01-04T10:00Z"), noteText: "Call about the fabric." });
 */
export function addLeadFollowUp(
  database: Kysely<LeadDatabase>,
  { leadId, dueAt, noteText }: LeadFollowUpAddInput,
): Promise<LeadFollowUp> {
  return inLeadTransaction(database, async (transaction) => {
    await lockLead(transaction, leadId, { open: true });
    const { id } = await transaction
      .insertInto("lead_follow_up")
      .values({ lead_id: leadId, due_at: dueAt, note_text: noteText })
      .returning("id")
      .executeTakeFirstOrThrow();
    return selectFollowUps(transaction).where("lead_follow_up.id", "=", id).executeTakeFirstOrThrow();
  });
}
