import { afterEach, beforeEach, expect, test } from "vitest";
import type { Kysely } from "kysely";
import { createLead } from "@sharadox/lead-web-library/lead-create";
import { addLeadFollowUp } from "@sharadox/lead-web-library/lead-follow-up-add";
import { listLeads } from "@sharadox/lead-web-library/lead-list";
import { loseLead } from "@sharadox/lead-web-library/lead-lose";
import { quoteLead } from "@sharadox/lead-web-library/lead-quote";
import { createTestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

let database: Kysely<LeadDatabase>;
let close: () => Promise<void>;
beforeEach(async () => ({ database, close } = await createTestLeadDatabase()));
afterEach(() => close());

const messages = async (state?: Parameters<typeof listLeads>[1]["state"], limit?: number, cursor?: string | null) => {
  const page = await listLeads(database, { ...(state ? { state } : {}), ...(limit ? { limit } : {}), cursor });
  return { messages: page.items.map(({ messageText }) => messageText), nextCursor: page.nextCursor };
};

test("each state's leads in its own order, a page at a time", async () => {
  const first = await createLead(database, { source: "manual", messageText: "first" });
  const second = await createLead(database, { source: "manual", messageText: "second" });
  const third = await createLead(database, { source: "manual", messageText: "third" });
  const fourth = await createLead(database, { source: "manual", messageText: "fourth" });
  await createLead(database, { source: "manual", messageText: "fifth" });
  // Following up: the soonest follow-up first.
  await addLeadFollowUp(database, { leadId: first.id, dueAt: new Date("2027-01-11T10:00Z"), noteText: "Later." });
  await addLeadFollowUp(database, { leadId: second.id, dueAt: new Date("2027-01-04T10:00Z"), noteText: "Sooner." });
  await quoteLead(database, { leadId: third.id, jobId: "01900000-0000-7000-8000-000000000005" });
  await loseLead(database, { leadId: fourth.id, reasonText: "No." });

  expect((await messages("new")).messages).toEqual(["fifth"]);
  expect((await messages("following-up")).messages).toEqual(["second", "first"]);
  expect((await messages("quoted")).messages).toEqual(["third"]);
  expect((await messages("lost")).messages).toEqual(["fourth"]);
  expect((await messages()).messages).toEqual(["fifth", "fourth", "third", "second", "first"]);

  const page = await messages(undefined, 2);
  expect(page.messages).toEqual(["fifth", "fourth"]);
  expect((await messages(undefined, 2, page.nextCursor)).messages).toEqual(["third", "second"]);
  const following = await messages("following-up", 1);
  expect((await messages("following-up", 1, following.nextCursor)).messages).toEqual(["first"]);
  const quoted = await messages("quoted", 1);
  expect(quoted.nextCursor).toBeNull();
});
