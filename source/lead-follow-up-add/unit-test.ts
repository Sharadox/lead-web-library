import { afterEach, beforeEach, expect, test } from "vitest";
import type { Kysely } from "kysely";
import { createLead } from "@sharadox/lead-web-library/lead-create";
import { addLeadFollowUp } from "@sharadox/lead-web-library/lead-follow-up-add";
import { loseLead } from "@sharadox/lead-web-library/lead-lose";
import { LeadRefusal } from "@sharadox/lead-web-library/lead-refusal";
import { createTestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

let database: Kysely<LeadDatabase>;
let close: () => Promise<void>;
beforeEach(async () => ({ database, close } = await createTestLeadDatabase()));
afterEach(() => close());

test("adds a follow-up to an open lead", async () => {
  const { id } = await createLead(database, { source: "manual", messageText: "Cushions." });
  const followUp = await addLeadFollowUp(database, {
    leadId: id,
    dueAt: new Date("2027-01-04T10:00Z"),
    noteText: "Call about the fabric.",
  });
  expect(followUp).toEqual({
    id: expect.any(String),
    leadId: id,
    dueAt: new Date("2027-01-04T10:00Z"),
    noteText: "Call about the fabric.",
    done: false,
    createdAt: expect.any(Date),
  });
});

test("refuses a lead that isn't there, or is closed", async () => {
  const input = { dueAt: new Date("2027-01-04T10:00Z"), noteText: "Call." };
  await expect(addLeadFollowUp(database, { leadId: "01900000-0000-7000-8000-000000000009", ...input })).rejects.toEqual(
    new LeadRefusal("lead-not-found"),
  );
  const { id } = await createLead(database, { source: "manual", messageText: "Cushions." });
  await loseLead(database, { leadId: id, reasonText: "Bought elsewhere." });
  await expect(addLeadFollowUp(database, { leadId: id, ...input })).rejects.toEqual(new LeadRefusal("lead-closed"));
});
