import { sql, type Kysely } from "kysely";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";
import { lockLead } from "@sharadox/lead-web-library/lead-query";
import type { Lead } from "@sharadox/lead-web-library/lead-query/type";
import { readLead } from "@sharadox/lead-web-library/lead-read";
import { inLeadTransaction } from "@sharadox/lead-web-library/lead-transaction";

/**
 * Closes an open lead with its fact (`write` inserts it), finishing its open follow-ups in the same transaction;
 * refuses a lead that isn't there (`lead-not-found`) or is closed already (`lead-closed`). What `quoteLead` and
 * `loseLead` share.
 *
 * @example
 * await closeLead(database, leadId, (transaction) => transaction.insertInto("lead_lost").values(row).execute());
 */
export function closeLead(
  database: Kysely<LeadDatabase>,
  leadId: string,
  write: (transaction: Kysely<LeadDatabase>) => Promise<unknown>,
): Promise<Lead> {
  return inLeadTransaction(database, async (transaction) => {
    await lockLead(transaction, leadId, { open: true });
    await transaction
      .insertInto("lead_follow_up_done")
      .columns(["lead_follow_up_id"])
      .expression(
        transaction
          .selectFrom("lead_follow_up")
          .select("lead_follow_up.id")
          .where("lead_follow_up.lead_id", "=", leadId)
          .where(
            sql<boolean>`not exists (select 1 from lead_follow_up_done d where d.lead_follow_up_id = lead_follow_up.id)`,
          ),
      )
      .execute();
    await write(transaction);
    return readLead(transaction, { leadId });
  });
}
