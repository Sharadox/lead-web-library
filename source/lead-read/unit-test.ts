import { afterEach, beforeEach, expect, test } from "vitest";
import type { Kysely } from "kysely";
import { createLead } from "@sharadox/lead-web-library/lead-create";
import { addLeadFollowUp } from "@sharadox/lead-web-library/lead-follow-up-add";
import { readLead } from "@sharadox/lead-web-library/lead-read";
import { LeadRefusal } from "@sharadox/lead-web-library/lead-refusal";
import { createTestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

let database: Kysely<LeadDatabase>;
let close: () => Promise<void>;
beforeEach(async () => ({ database, close } = await createTestLeadDatabase()));
afterEach(() => close());

test("reads a lead with its follow-ups in the order they are due", async () => {
  const { id } = await createLead(database, { source: "manual", messageText: "Cushions." });
  await addLeadFollowUp(database, { leadId: id, dueAt: new Date("2027-01-11T10:00Z"), noteText: "Second call." });
  await addLeadFollowUp(database, { leadId: id, dueAt: new Date("2027-01-04T10:00Z"), noteText: "First call." });
  const lead = await readLead(database, { leadId: id });
  expect(lead.state).toBe("following-up");
  expect(lead.nextFollowUpAt).toEqual(new Date("2027-01-04T10:00Z"));
  expect(lead.nextFollowUpId).toBe(lead.followUps[0]!.id);
  expect(lead.followUps.map(({ noteText, done, leadId }) => [noteText, done, leadId])).toEqual([
    ["First call.", false, id],
    ["Second call.", false, id],
  ]);
});

test("refuses a lead that isn't there", async () => {
  await expect(readLead(database, { leadId: "01900000-0000-7000-8000-000000000009" })).rejects.toEqual(
    new LeadRefusal("lead-not-found"),
  );
});
