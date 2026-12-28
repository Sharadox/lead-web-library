import type { Kysely } from "kysely";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";
import type { LeadCreateInput } from "@sharadox/lead-web-library/lead-create/type";
import type { Lead } from "@sharadox/lead-web-library/lead-query/type";
import { readLead } from "@sharadox/lead-web-library/lead-read";
import { inLeadTransaction } from "@sharadox/lead-web-library/lead-transaction";

/** Each source's table. */
const SOURCE_TABLE = {
  "contact-form": "lead_contact_form",
  manual: "lead_manual",
  referral: "lead_referral",
} as const;

/**
 * Makes a lead (from the contact form, by hand, or from a referral) with what is known already, in one transaction.
 *
 * @example
 * const lead = await createLead(database, { source: "contact-form", messageText, partyId, itemTypeIds });
 */
export function createLead(
  database: Kysely<LeadDatabase>,
  { source, messageText, partyId, referralCodeId, itemTypeIds = [] }: LeadCreateInput,
): Promise<Lead> {
  return inLeadTransaction(database, async (transaction) => {
    const { id } = await transaction
      .insertInto("lead")
      .values({ message_text: messageText })
      .returning("id")
      .executeTakeFirstOrThrow();
    await transaction.insertInto(SOURCE_TABLE[source]).values({ lead_id: id }).execute();
    if (partyId) await transaction.insertInto("lead_party").values({ lead_id: id, party_id: partyId }).execute();
    if (referralCodeId) {
      await transaction
        .insertInto("lead_referral_code")
        .values({ lead_id: id, referral_code_id: referralCodeId })
        .execute();
    }
    for (const itemTypeId of new Set(itemTypeIds)) {
      await transaction.insertInto("lead_item_type").values({ lead_id: id, item_type_id: itemTypeId }).execute();
    }
    return readLead(transaction, { leadId: id });
  });
}
