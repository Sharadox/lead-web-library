import type { MemoryDatabase } from "@sharadox/database-web-library/memory-database/type";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

/** A migrated leads' database in memory, with a stand-in for the account system's actor table. */
export interface TestLeadDatabase extends MemoryDatabase<LeadDatabase> {
  /** Adds a row to the stand-in `account.application_account` (whoever acts, for the audit columns), returning its id. */
  createActor: () => Promise<string>;
}
