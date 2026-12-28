import { sql, type Kysely } from "kysely";
import { readPage } from "@sharadox/interface-web-library/page";
import type { Page, PageKey } from "@sharadox/interface-web-library/page/type";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";
import type { LeadListInput } from "@sharadox/lead-web-library/lead-list/type";
import { CLOSED_AT, LEAD_STATE, NEXT_FOLLOW_UP_AT, selectLeads } from "@sharadox/lead-web-library/lead-query";
import type { LeadState, LeadSummary } from "@sharadox/lead-web-library/lead-query/type";

const NEWEST: PageKey[] = [
  { expression: sql`lead.created_at`, direction: "desc", type: "timestamp" },
  { expression: sql`lead.id`, direction: "desc", type: "uuid" },
];

/** Each state's order: the soonest follow-up first while following up, the latest closed first once closed. */
const ORDER: Record<LeadState, PageKey[]> = {
  new: NEWEST,
  "following-up": [
    { expression: NEXT_FOLLOW_UP_AT, direction: "asc", type: "timestamp" },
    { expression: sql`lead.id`, direction: "asc", type: "uuid" },
  ],
  quoted: [{ expression: CLOSED_AT, direction: "desc", type: "timestamp" }, NEWEST[1]!],
  lost: [{ expression: CLOSED_AT, direction: "desc", type: "timestamp" }, NEWEST[1]!],
};

/**
 * One page of leads: one state's (New and every lead newest first, Following Up by the soonest follow-up, Quoted
 * and Lost by the latest closed), at most `limit` (100), after `cursor`. Throws interface-web-library's
 * `PageInputError` for a wrong limit or cursor.
 *
 * @example
 * const page = await listLeads(database, { state: "following-up", cursor });
 */
export function listLeads(
  database: Kysely<LeadDatabase>,
  { state, cursor, limit }: LeadListInput,
): Promise<Page<LeadSummary>> {
  let query = selectLeads(database);
  if (state) query = query.where(LEAD_STATE, "=", state);
  return readPage(query, state ? ORDER[state] : NEWEST, { cursor, limit });
}
