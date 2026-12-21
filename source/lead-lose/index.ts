import type { Kysely } from "kysely";
import { closeLead } from "@sharadox/lead-web-library/lead-close";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";
import type { LeadLoseInput } from "@sharadox/lead-web-library/lead-lose/type";
import type { Lead } from "@sharadox/lead-web-library/lead-query/type";

/**
 * The lead was lost: records why and finishes its open follow-ups; refuses a lead that isn't there
 * (`lead-not-found`) or is closed (`lead-closed`).
 *
 * @example
 * await loseLead(database, { leadId, reasonText: "Bought elsewhere." });
 */
export function loseLead(database: Kysely<LeadDatabase>, { leadId, reasonText }: LeadLoseInput): Promise<Lead> {
  return closeLead(database, leadId, (transaction) =>
    transaction.insertInto("lead_lost").values({ lead_id: leadId, reason_text: reasonText }).execute(),
  );
}
