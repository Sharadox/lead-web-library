import { afterEach, beforeEach, expect, test } from "vitest";
import type { Kysely } from "kysely";
import { createLead } from "@sharadox/lead-web-library/lead-create";
import { loseLead } from "@sharadox/lead-web-library/lead-lose";
import { updateLead } from "@sharadox/lead-web-library/lead-update";
import { LeadRefusal } from "@sharadox/lead-web-library/lead-refusal";
import { createTestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

let database: Kysely<LeadDatabase>;
let close: () => Promise<void>;
beforeEach(async () => ({ database, close } = await createTestLeadDatabase()));
afterEach(() => close());

const PARTY = "01900000-0000-7000-8000-000000000001";
const OTHER_PARTY = "01900000-0000-7000-8000-000000000011";
const CODE = "01900000-0000-7000-8000-000000000002";
const SOFA = "01900000-0000-7000-8000-000000000003";
const CURTAIN = "01900000-0000-7000-8000-000000000004";

test("changes only what is given: the message, the Party, the code, what it is about", async () => {
  const { id } = await createLead(database, { source: "contact-form", messageText: "A sofa.", itemTypeIds: [SOFA] });
  let lead = await updateLead(database, { leadId: id, partyId: PARTY, referralCodeId: CODE });
  expect([lead.messageText, lead.partyId, lead.referralCodeId, lead.itemTypeIds]).toEqual([
    "A sofa.",
    PARTY,
    CODE,
    [SOFA],
  ]);
  lead = await updateLead(database, {
    leadId: id,
    messageText: "A sofa and curtains.",
    partyId: OTHER_PARTY,
    itemTypeIds: [CURTAIN, SOFA],
  });
  expect([lead.messageText, lead.partyId, lead.itemTypeIds.toSorted()]).toEqual([
    "A sofa and curtains.",
    OTHER_PARTY,
    [SOFA, CURTAIN].toSorted(),
  ]);
  lead = await updateLead(database, { leadId: id, partyId: null, referralCodeId: null, itemTypeIds: [] });
  expect([lead.partyId, lead.referralCodeId, lead.itemTypeIds]).toEqual([null, null, []]);
});

test("refuses a lead that isn't there, or is closed", async () => {
  await expect(
    updateLead(database, { leadId: "01900000-0000-7000-8000-000000000009", messageText: "x" }),
  ).rejects.toEqual(new LeadRefusal("lead-not-found"));
  const { id } = await createLead(database, { source: "manual", messageText: "A sofa." });
  await loseLead(database, { leadId: id, reasonText: "No." });
  await expect(updateLead(database, { leadId: id, messageText: "x" })).rejects.toEqual(new LeadRefusal("lead-closed"));
});
