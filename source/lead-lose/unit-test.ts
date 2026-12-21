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

test("losing a lead keeps the reason and finishes its open follow-ups", async () => {
  const { id } = await createLead(database, { source: "manual", messageText: "A sofa." });
  await addLeadFollowUp(database, { leadId: id, dueAt: new Date("2027-01-04T10:00Z"), noteText: "Call." });
  const lead = await loseLead(database, { leadId: id, reasonText: "Too far away." });
  expect([lead.state, lead.lostReasonText, lead.nextFollowUpAt]).toEqual(["lost", "Too far away.", null]);
  expect(lead.followUps.every(({ done }) => done)).toBe(true);
  await expect(loseLead(database, { leadId: id, reasonText: "Again." })).rejects.toEqual(
    new LeadRefusal("lead-closed"),
  );
});
