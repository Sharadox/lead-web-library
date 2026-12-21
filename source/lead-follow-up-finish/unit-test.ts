import { afterEach, beforeEach, expect, test } from "vitest";
import type { Kysely } from "kysely";
import { createLead } from "@sharadox/lead-web-library/lead-create";
import { addLeadFollowUp } from "@sharadox/lead-web-library/lead-follow-up-add";
import { finishLeadFollowUp } from "@sharadox/lead-web-library/lead-follow-up-finish";
import { readLead } from "@sharadox/lead-web-library/lead-read";
import { LeadRefusal } from "@sharadox/lead-web-library/lead-refusal";
import { createTestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

let database: Kysely<LeadDatabase>;
let close: () => Promise<void>;
beforeEach(async () => ({ database, close } = await createTestLeadDatabase()));
afterEach(() => close());

test("a follow-up done once; the lead is new again when none is left", async () => {
  const { id } = await createLead(database, { source: "manual", messageText: "Cushions." });
  const followUp = await addLeadFollowUp(database, {
    leadId: id,
    dueAt: new Date("2027-01-04T10:00Z"),
    noteText: "Call.",
  });
  expect(await finishLeadFollowUp(database, { followUpId: followUp.id })).toEqual({ ...followUp, done: true });
  await expect(finishLeadFollowUp(database, { followUpId: followUp.id })).rejects.toEqual(
    new LeadRefusal("follow-up-done"),
  );
  const lead = await readLead(database, { leadId: id });
  expect([lead.state, lead.nextFollowUpAt]).toEqual(["new", null]);
});

test("refuses a follow-up that isn't there", async () => {
  await expect(finishLeadFollowUp(database, { followUpId: "01900000-0000-7000-8000-000000000009" })).rejects.toEqual(
    new LeadRefusal("follow-up-not-found"),
  );
});
