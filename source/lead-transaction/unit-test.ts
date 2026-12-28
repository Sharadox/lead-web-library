import { afterEach, beforeEach, expect, test } from "vitest";
import type { Kysely } from "kysely";
import { inLeadTransaction } from "@sharadox/lead-web-library/lead-transaction";
import { createTestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

let database: Kysely<LeadDatabase>;
let close: () => Promise<void>;
beforeEach(async () => ({ database, close } = await createTestLeadDatabase()));
afterEach(() => close());

test("opens a transaction, or works in the caller's", async () => {
  expect(await inLeadTransaction(database, async (transaction) => transaction.isTransaction)).toBe(true);
  await database.transaction().execute(async (outer) => {
    expect(await inLeadTransaction(outer, async (transaction) => transaction === outer)).toBe(true);
  });
});
