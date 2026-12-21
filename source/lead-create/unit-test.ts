import { afterEach, beforeEach, expect, test } from "vitest";
import type { Kysely } from "kysely";
import { createLead } from "@sharadox/lead-web-library/lead-create";
import { createTestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database";
import type { LeadDatabase } from "@sharadox/lead-web-library/lead-database/type";

let database: Kysely<LeadDatabase>;
let close: () => Promise<void>;
beforeEach(async () => ({ database, close } = await createTestLeadDatabase()));
afterEach(() => close());

const PARTY = "01900000-0000-7000-8000-000000000001";
const CODE = "01900000-0000-7000-8000-000000000002";
const SOFA = "01900000-0000-7000-8000-000000000003";
const CURTAIN = "01900000-0000-7000-8000-000000000004";

test("a lead from the contact form, with its Party and what it is about", async () => {
  const lead = await createLead(database, {
    source: "contact-form",
    messageText: "Two armchairs and the living room's curtains.",
    partyId: PARTY,
    itemTypeIds: [SOFA, CURTAIN, SOFA],
  });
  expect(lead).toEqual({
    id: expect.stringMatching(/^[0-9a-f-]{36}$/),
    messageText: "Two armchairs and the living room's curtains.",
    source: "contact-form",
    state: "new",
    partyId: PARTY,
    referralCodeId: null,
    itemTypeIds: [SOFA, CURTAIN],
    nextFollowUpId: null,
    nextFollowUpAt: null,
    quotedJobId: null,
    lostReasonText: null,
    createdAt: expect.any(Date),
    closedAt: null,
    followUps: [],
  });
});

test("a referred lead with its code, and a manual one with nothing else", async () => {
  const referred = await createLead(database, {
    source: "referral",
    messageText: "Sent by Ana.",
    referralCodeId: CODE,
  });
  expect([referred.source, referred.referralCodeId, referred.partyId]).toEqual(["referral", CODE, null]);
  const manual = await createLead(database, { source: "manual", messageText: "Phoned about cushions." });
  expect([manual.source, manual.itemTypeIds]).toEqual(["manual", []]);
});
