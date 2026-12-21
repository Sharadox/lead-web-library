import type { Kysely } from "kysely";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";
import type { LeadFollowUpFinishInput } from "@sharadox/lead-web-library/lead-follow-up-finish/type";
import { selectFollowUps } from "@sharadox/lead-web-library/lead-query";
import type { LeadFollowUp } from "@sharadox/lead-web-library/lead-query/type";
import { LeadRefusal } from "@sharadox/lead-web-library/lead-refusal";
import { inLeadTransaction } from "@sharadox/lead-web-library/lead-transaction";

/**
 * Marks a follow-up done; refuses one that isn't there (`follow-up-not-found`) or is done already (`follow-up-done`).
 *
 * @example
 * await finishLeadFollowUp(database, { followUpId });
 */
export function finishLeadFollowUp(
  database: Kysely<LeadDatabase>,
  { followUpId }: LeadFollowUpFinishInput,
): Promise<LeadFollowUp> {
  return inLeadTransaction(database, async (transaction) => {
    const read = () =>
      selectFollowUps(transaction).where("lead_follow_up.id", "=", followUpId).forUpdate().executeTakeFirst();
    const followUp = await read();
    if (!followUp) throw new LeadRefusal("follow-up-not-found");
    if (followUp.done) throw new LeadRefusal("follow-up-done");
    await transaction.insertInto("lead_follow_up_done").values({ lead_follow_up_id: followUpId }).execute();
    return { ...followUp, done: true };
  });
}
