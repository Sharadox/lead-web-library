import type { Kysely } from "kysely";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

/**
 * Runs `work` in a transaction: the caller's when `database` already is one (the platform runs a lead change with
 * everything it causes), a new one otherwise.
 *
 * @example
 * await inLeadTransaction(database, (transaction) => transaction.insertInto("lead_lost").values(row).execute());
 */
export function inLeadTransaction<Result>(
  database: Kysely<LeadDatabase>,
  work: (transaction: Kysely<LeadDatabase>) => Promise<Result>,
): Promise<Result> {
  return database.isTransaction ? work(database) : database.transaction().execute(work);
}
