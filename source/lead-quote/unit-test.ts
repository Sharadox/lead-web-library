import { afterEach, beforeEach, expect, test } from "vitest";
import type { Kysely } from "kysely";
import { createLead } from "@sharadox/lead-web-library/lead-create";
import { addLeadFollowUp } from "@sharadox/lead-web-library/lead-follow-up-add";
import { quoteLead } from "@sharadox/lead-web-library/lead-quote";
import { LeadRefusal } from "@sharadox/lead-web-library/lead-refusal";
import { createTestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

let database: Kysely<LeadDatabase>;
let close: () => Promise<void>;
beforeEach(async () => ({ database, close } = await createTestLeadDatabase()));
afterEach(() => close());

const JOB = "01900000-0000-7000-8000-000000000005";

test("quoting a lead links its job and finishes its open follow-ups", async () => {
  const { id } = await createLead(database, { source: "manual", messageText: "A sofa." });
  await addLeadFollowUp(database, { leadId: id, dueAt: new Date("2027-01-04T10:00Z"), noteText: "Call." });
  const lead = await quoteLead(database, { leadId: id, jobId: JOB });
  expect([lead.state, lead.quotedJobId, lead.nextFollowUpAt]).toEqual(["quoted", JOB, null]);
  expect(lead.closedAt).toBeInstanceOf(Date);
  expect(lead.followUps.map(({ done }) => done)).toEqual([true]);
});

test("refuses a lead that isn't there, or is closed", async () => {
  await expect(quoteLead(database, { leadId: "01900000-0000-7000-8000-000000000009", jobId: JOB })).rejects.toEqual(
    new LeadRefusal("lead-not-found"),
  );
  const { id } = await createLead(database, { source: "manual", messageText: "A sofa." });
  await quoteLead(database, { leadId: id, jobId: JOB });
  await expect(quoteLead(database, { leadId: id, jobId: JOB })).rejects.toEqual(new LeadRefusal("lead-closed"));
});
