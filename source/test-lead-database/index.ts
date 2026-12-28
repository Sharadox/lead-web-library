import { sql } from "kysely";
import { createMemoryDatabase } from "@sharadox/database-web-library/memory-database";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";
import { migrateLead } from "@sharadox/lead-web-library/lead-migrate";
import type { TestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database/type";

/**
 * A Postgres in memory (PGlite) with the leads' tables migrated into `platform`, the connection looking there first,
 * and a stand-in for the account system's `account.application_account` (an id): for this library's tests, and for
 * any application's tests of leads without the account system. Needs `@electric-sql/pglite`.
 *
 * @example
 * const memory = await createTestLeadDatabase();
 * const lead = await createLead(memory.database, { source: "manual", messageText: "Cushions." });
 * await memory.close();
 */
export async function createTestLeadDatabase(): Promise<TestLeadDatabase> {
  const memory = await createMemoryDatabase<LeadDatabase>();
  const { database } = memory;
  await sql`create schema account;
    create table account.application_account (id uuid primary key default uuidv7())`.execute(database);
  await migrateLead(database);
  await sql`select set_config('search_path', 'platform, public', false)`.execute(database);
  return {
    ...memory,
    createActor: async () => {
      const { rows } = await sql<{
        id: string;
      }>`insert into account.application_account default values returning id`.execute(database);
      return rows[0]!.id;
    },
  };
}
