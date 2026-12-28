import { auditMigration } from "@sharadox/database-web-library/audit-migration";
import type { Migration } from "@sharadox/database-web-library/migration/type";
import { createTypeCheck } from "@sharadox/database-web-library/type-check-create";
import { typeCountMigration } from "@sharadox/database-web-library/type-count-migration";
import { createTypeTable } from "@sharadox/database-web-library/type-table-create";
import type { LeadMigrationOptions, LeadOutsideReference } from "@sharadox/lead-web-library/lead-migration/type";

/** The table that records which lead migrations a database has applied, when they run on their own. */
export const LEAD_MIGRATION_TABLE = "lead_migration";

/**
 * The columns naming things of other libraries (a Party, a referral code, an item type, a job). The lead library
 * depends on none of them, so it gives these no foreign key; an application that has those tables too (the platform)
 * adds the keys in its own link migrations.
 */
export const LEAD_OUTSIDE_REFERENCES: readonly LeadOutsideReference[] = [
  { table: "lead_party", column: "party_id", references: "party" },
  { table: "lead_referral_code", column: "referral_code_id", references: "referral_code" },
  { table: "lead_item_type", column: "item_type_id", references: "item_type" },
  { table: "lead_quoted", column: "job_id", references: "job" },
];

/** A table of the schema with an id, a lead and the audit columns, plus its own columns. */
const leadTable = (table: string, columns: string) => `
      create table ${table} (
        id uuid primary key default uuidv7() check (uuid_extract_version(id) = 7),
        lead_id uuid not null references lead (id) on delete cascade,
        ${columns}
      );
      select audit_columns('${table}');`;

/**
 * The lead tables, forward only, for a schema (the migrations run with it first in the search path), by the
 * workspace's Database rules: `lead` (the message), its source (exactly one of `lead_contact_form`, `lead_manual`,
 * `lead_referral`, at commit), `lead_party` and `lead_referral_code` (presence), `lead_item_type` (any number),
 * `lead_follow_up` with its fact `lead_follow_up_done`, and the closing facts `lead_quoted` and `lead_lost` (at most
 * one; a closed lead takes no new follow-up). The first migration also writes the schema's audit and type-count
 * functions (`create or replace`).
 *
 * @example
 * const migrations = createLeadMigrations({ schema: "platform", actorTable: "account.application_account" });
 */
export function createLeadMigrations({
  schema = "platform",
  actorTable = "account.application_account",
}: LeadMigrationOptions = {}): Migration[] {
  return [
    {
      name: "0001-lead",
      sql: `
      ${auditMigration({ schema, actorTable })}
      ${typeCountMigration(schema)}
      create table lead (
        id uuid primary key default uuidv7() check (uuid_extract_version(id) = 7),
        message_text text not null check (length(message_text) between 1 and 10000)
      );
      select audit_columns('lead');
      ${createTypeTable("lead_contact_form", "lead")}
      ${createTypeTable("lead_manual", "lead")}
      ${createTypeTable("lead_referral", "lead")}
      ${createTypeCheck("lead", ["lead_contact_form", "lead_manual", "lead_referral"], "exactly-one")}
      ${leadTable("lead_party", "party_id uuid not null, unique (lead_id)")}
      create index lead_party_party_id on lead_party (party_id);
      ${leadTable("lead_referral_code", "referral_code_id uuid not null, unique (lead_id)")}
      ${leadTable("lead_item_type", "item_type_id uuid not null, unique (lead_id, item_type_id)")}
      ${leadTable("lead_follow_up", "due_at timestamptz not null, note_text text not null check (length(note_text) between 1 and 2000)")}
      create index lead_follow_up_lead_id on lead_follow_up (lead_id, due_at);
      ${createTypeTable("lead_follow_up_done", "lead_follow_up")}
      ${leadTable("lead_quoted", "job_id uuid not null unique, unique (lead_id)")}
      ${leadTable("lead_lost", "reason_text text not null check (length(reason_text) between 1 and 2000), unique (lead_id)")}
      ${createTypeCheck("lead", ["lead_quoted", "lead_lost"], "at-most-one")}
      create function lead_open_check() returns trigger
      language plpgsql set search_path = ${schema} as $$
      begin
        if exists (select 1 from lead_quoted where lead_id = new.lead_id)
          or exists (select 1 from lead_lost where lead_id = new.lead_id) then
          raise exception 'lead-closed' using errcode = '23514';
        end if;
        return new;
      end $$;
      create trigger lead_follow_up_open before insert on lead_follow_up
        for each row execute function lead_open_check();`,
    },
  ];
}
