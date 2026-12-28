import { sql, type Kysely } from "kysely";
import { afterEach, beforeEach, expect, test } from "vitest";
import {
  LEAD_MIGRATION_TABLE,
  LEAD_OUTSIDE_REFERENCES,
  createLeadMigrations,
} from "@sharadox/lead-web-library/lead-migration";
import { migrateLead } from "@sharadox/lead-web-library/lead-migrate";
import { createTestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

let database: Kysely<LeadDatabase>;
let close: () => Promise<void>;
let createActor: () => Promise<string>;
beforeEach(async () => ({ database, close, createActor } = await createTestLeadDatabase()));
afterEach(() => close());

const PARTY = "01900000-0000-7000-8000-000000000001";
const JOB = "01900000-0000-7000-8000-000000000002";

/** A lead made in one transaction with its source (and anything else `more` adds). */
const addLead = (
  source: "lead_contact_form" | "lead_manual" | "lead_referral" | null = "lead_manual",
  more: (transaction: Kysely<LeadDatabase>, id: string) => Promise<unknown> = async () => {},
) =>
  database.transaction().execute(async (transaction) => {
    const { id } = await transaction
      .insertInto("lead")
      .values({ message_text: "A sofa to reupholster." })
      .returning("id")
      .executeTakeFirstOrThrow();
    if (source) await transaction.insertInto(source).values({ lead_id: id }).execute();
    await more(transaction, id);
    return id;
  });

test("names its migrations, applies them once in their own record table, and lists its outside references", async () => {
  expect(createLeadMigrations().map(({ name }) => name)).toEqual(["0001-lead"]);
  expect(await migrateLead(database)).toEqual([]);
  // The connection's search path is put back after migrating.
  const { rows: path } = await sql<{ path: string }>`select current_setting('search_path') as path`.execute(database);
  expect(path[0]!.path).toBe("platform, public");
  const { rows } = await sql<{ name: string }>`select name from ${sql.table(LEAD_MIGRATION_TABLE)}`.execute(database);
  expect(rows).toEqual([{ name: "0001-lead" }]);
  expect(LEAD_OUTSIDE_REFERENCES).toEqual([
    { table: "lead_party", column: "party_id", references: "party" },
    { table: "lead_referral_code", column: "referral_code_id", references: "referral_code" },
    { table: "lead_item_type", column: "item_type_id", references: "item_type" },
    { table: "lead_quoted", column: "job_id", references: "job" },
  ]);
  expect(() => createLeadMigrations({ schema: "x y" })).toThrow();
  await expect(migrateLead(database, { schema: "x y" })).rejects.toThrow();
  expect(await migrateLead(database, { schema: "elsewhere", actorTable: "account.application_account" })).toEqual([
    "0001-lead",
  ]);
});

test("a lead has a UUIDv7 id, audit columns naming who acts, and a message", async () => {
  const actor = await createActor();
  const id = await database.transaction().execute(async (transaction) => {
    await sql`select set_config('platform.actor', ${actor}, true)`.execute(transaction);
    const { id: leadId } = await transaction
      .insertInto("lead")
      .values({ message_text: "A sofa." })
      .returning("id")
      .executeTakeFirstOrThrow();
    await transaction.insertInto("lead_manual").values({ lead_id: leadId }).execute();
    return leadId;
  });
  const row = await database.selectFrom("lead").selectAll().where("id", "=", id).executeTakeFirstOrThrow();
  await database.updateTable("lead").set({ message_text: "A sofa and cushions." }).where("id", "=", id).execute();
  const updated = await database.selectFrom("lead").selectAll().where("id", "=", id).executeTakeFirstOrThrow();
  expect(updated.last_updated_at).toBeInstanceOf(Date);
  expect(updated.last_updated_by).toBeNull();
  expect(row.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7/);
  expect(row.created_by).toBe(actor);
  expect(row.last_updated_at).toBeNull();
  await expect(database.insertInto("lead").values({ message_text: "" }).execute()).rejects.toThrow(/check constraint/);
});

test("a lead has exactly one source, checked at commit", async () => {
  await expect(addLead(null)).rejects.toThrow(/lead has 0 type rows/);
  await expect(
    addLead("lead_manual", (transaction, id) =>
      transaction.insertInto("lead_referral").values({ lead_id: id }).execute(),
    ),
  ).rejects.toThrow(/lead has 2 type rows/);
  await addLead("lead_contact_form");
  await addLead("lead_referral");
});

test("a lead is quoted or lost, never both, and once", async () => {
  const id = await addLead();
  await database.insertInto("lead_quoted").values({ lead_id: id, job_id: JOB }).execute();
  await expect(database.insertInto("lead_quoted").values({ lead_id: id, job_id: PARTY }).execute()).rejects.toThrow(
    /duplicate key/,
  );
  await expect(
    database.insertInto("lead_lost").values({ lead_id: id, reason_text: "Too expensive." }).execute(),
  ).rejects.toThrow(/type rows/);
  const other = await addLead();
  await expect(database.insertInto("lead_quoted").values({ lead_id: other, job_id: JOB }).execute()).rejects.toThrow(
    /duplicate key/,
  );
});

test("a closed lead takes no new follow-up", async () => {
  const id = await addLead();
  await database
    .insertInto("lead_follow_up")
    .values({ lead_id: id, due_at: new Date("2027-01-04T10:00Z"), note_text: "Call back." })
    .execute();
  await database.insertInto("lead_lost").values({ lead_id: id, reason_text: "No answer." }).execute();
  await expect(
    database
      .insertInto("lead_follow_up")
      .values({ lead_id: id, due_at: new Date("2027-01-05T10:00Z"), note_text: "Again." })
      .execute(),
  ).rejects.toThrow(/lead-closed/);
});

test("its party, referral code and item types, once each; everything goes with the lead", async () => {
  const ITEM_TYPE = "01900000-0000-7000-8000-000000000003";
  const id = await addLead("lead_referral", async (transaction, lead) => {
    await transaction.insertInto("lead_party").values({ lead_id: lead, party_id: PARTY }).execute();
    await transaction.insertInto("lead_referral_code").values({ lead_id: lead, referral_code_id: JOB }).execute();
    await transaction.insertInto("lead_item_type").values({ lead_id: lead, item_type_id: ITEM_TYPE }).execute();
  });
  await expect(
    database.insertInto("lead_item_type").values({ lead_id: id, item_type_id: ITEM_TYPE }).execute(),
  ).rejects.toThrow(/duplicate key/);
  await expect(database.insertInto("lead_party").values({ lead_id: id, party_id: JOB }).execute()).rejects.toThrow(
    /duplicate key/,
  );
  const followUp = await database
    .insertInto("lead_follow_up")
    .values({ lead_id: id, due_at: new Date("2027-01-04T10:00Z"), note_text: "Call back." })
    .returning("id")
    .executeTakeFirstOrThrow();
  await database.insertInto("lead_follow_up_done").values({ lead_follow_up_id: followUp.id }).execute();
  await database.deleteFrom("lead").where("id", "=", id).execute();
  for (const table of [
    "lead_party",
    "lead_referral_code",
    "lead_item_type",
    "lead_follow_up",
    "lead_follow_up_done",
  ] as const) {
    expect(await database.selectFrom(table).select("id").execute()).toEqual([]);
  }
});
