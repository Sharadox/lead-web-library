import type { Kysely } from "kysely";
import { closeLead } from "@sharadox/lead-web-library/lead-close";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";
import type { Lead } from "@sharadox/lead-web-library/lead-query/type";
import type { LeadQuoteInput } from "@sharadox/lead-web-library/lead-quote/type";

/**
 * The lead became a quotation: records the job made for it (one lead per job) and finishes its open follow-ups;
 * refuses a lead that isn't there (`lead-not-found`) or is closed (`lead-closed`). The platform's "Make a Quotation"
 * makes the client and the draft job, then calls it in the same transaction.
 *
 * @example
 * const lead = await quoteLead(transaction, { leadId, jobId: job.id });
 */
export function quoteLead(database: Kysely<LeadDatabase>, { leadId, jobId }: LeadQuoteInput): Promise<Lead> {
  return closeLead(database, leadId, (transaction) =>
    transaction.insertInto("lead_quoted").values({ lead_id: leadId, job_id: jobId }).execute(),
  );
}
