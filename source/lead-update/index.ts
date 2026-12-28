import type { Kysely } from "kysely";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";
import { lockLead } from "@sharadox/lead-web-library/lead-query";
import type { Lead } from "@sharadox/lead-web-library/lead-query/type";
import { readLead } from "@sharadox/lead-web-library/lead-read";
import { inLeadTransaction } from "@sharadox/lead-web-library/lead-transaction";
import type { LeadUpdateInput } from "@sharadox/lead-web-library/lead-update/type";

/**
 * Changes an open lead: its message, its Party, its referral code, what it is about (only what is given); refuses a
 * lead that isn't there (`lead-not-found`) or is closed (`lead-closed`).
 *
 * @example
 * await updateLead(database, { leadId, partyId: party.id, itemTypeIds: [sofa.id] });
 */
export function updateLead(
  database: Kysely<LeadDatabase>,
  { leadId, messageText, partyId, referralCodeId, itemTypeIds }: LeadUpdateInput,
): Promise<Lead> {
  return inLeadTransaction(database, async (transaction) => {
    await lockLead(transaction, leadId, { open: true });
    if (messageText !== undefined) {
      await transaction.updateTable("lead").set({ message_text: messageText }).where("id", "=", leadId).execute();
    }
    if (partyId !== undefined) {
      await transaction.deleteFrom("lead_party").where("lead_id", "=", leadId).execute();
      if (partyId) await transaction.insertInto("lead_party").values({ lead_id: leadId, party_id: partyId }).execute();
    }
    if (referralCodeId !== undefined) {
      await transaction.deleteFrom("lead_referral_code").where("lead_id", "=", leadId).execute();
      if (referralCodeId) {
        await transaction
          .insertInto("lead_referral_code")
          .values({ lead_id: leadId, referral_code_id: referralCodeId })
          .execute();
      }
    }
    if (itemTypeIds !== undefined) {
      const kept = [...new Set(itemTypeIds)];
      let gone = transaction.deleteFrom("lead_item_type").where("lead_id", "=", leadId);
      if (kept.length > 0) gone = gone.where("item_type_id", "not in", kept);
      await gone.execute();
      for (const itemTypeId of kept) {
        await transaction
          .insertInto("lead_item_type")
          .values({ lead_id: leadId, item_type_id: itemTypeId })
          .onConflict((conflict) => conflict.columns(["lead_id", "item_type_id"]).doNothing())
          .execute();
      }
    }
    return readLead(transaction, { leadId });
  });
}
