import type { Kysely } from "kysely";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";
import { selectFollowUps, selectLeads } from "@sharadox/lead-web-library/lead-query";
import type { Lead } from "@sharadox/lead-web-library/lead-query/type";
import type { LeadReadInput } from "@sharadox/lead-web-library/lead-read/type";
import { LeadRefusal } from "@sharadox/lead-web-library/lead-refusal";

/**
 * A lead with its follow-ups; refuses one that isn't there (`lead-not-found`).
 *
 * @example
 * const lead = await readLead(database, { leadId });
 */
export async function readLead(database: Kysely<LeadDatabase>, { leadId }: LeadReadInput): Promise<Lead> {
  const lead = await selectLeads(database).where("lead.id", "=", leadId).executeTakeFirst();
  if (!lead) throw new LeadRefusal("lead-not-found");
  const followUps = await selectFollowUps(database).where("lead_follow_up.lead_id", "=", leadId).execute();
  return { ...lead, followUps };
}
