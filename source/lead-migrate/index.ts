import { sql, type Kysely } from "kysely";
import { checkIdentifier } from "@sharadox/database-web-library/identifier";
import { migrate } from "@sharadox/database-web-library/migration";
import { createLeadMigrations, LEAD_MIGRATION_TABLE } from "@sharadox/lead-web-library/lead-migration";
import type { LeadMigrationOptions } from "@sharadox/lead-web-library/lead-migration/type";

/**
 * Creates or updates the lead tables on their own, in their schema (`platform` by default, made when missing),
 * recorded in `lead_migration`, then puts the connection's search path back. Returns the names applied. An
 * application composing several libraries (platform-web-library's `migratePlatform`) applies `createLeadMigrations`
 * itself instead.
 *
 * @example
 * await migrateLead(database, { schema: "platform" });
 */
export async function migrateLead<Schema>(
  database: Kysely<Schema>,
  options: LeadMigrationOptions = {},
): Promise<string[]> {
  const schema = checkIdentifier(options.schema ?? "platform", "schema");
  return database.connection().execute(async (connection) => {
    const { rows } = await sql<{ path: string }>`select current_setting('search_path') as path`.execute(connection);
    try {
      await sql`create schema if not exists ${sql.id(schema)}`.execute(connection);
      await sql`select set_config('search_path', ${`${schema}, public`}, false)`.execute(connection);
      return await migrate(connection, createLeadMigrations({ ...options, schema }), { table: LEAD_MIGRATION_TABLE });
    } finally {
      await sql`select set_config('search_path', ${rows[0]!.path}, false)`.execute(connection);
    }
  });
}
