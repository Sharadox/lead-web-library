import type { LeadView } from "@sharadox/lead-web-library/lead-card/type";

/**
 * For tests: a lead as a screen shows it, new and from the contact form unless `changes` say otherwise.
 *
 * @example
 * const lead = testLeadView({ state: "following-up", nextFollowUpAt: new Date("2027-01-04T10:00Z") });
 */
export function testLeadView(changes: Partial<LeadView> = {}): LeadView {
  return {
    id: "01900000-0000-7000-8000-000000000001",
    messageText: "Two armchairs to reupholster.",
    source: "contact-form",
    state: "new",
    partyId: "01900000-0000-7000-8000-0000000000a1",
    referralCodeId: null,
    itemTypeIds: [],
    nextFollowUpId: null,
    nextFollowUpAt: null,
    quotedJobId: null,
    lostReasonText: null,
    createdAt: new Date("2027-01-02T10:00:00Z"),
    closedAt: null,
    partyName: "Ana Costa",
    ...changes,
  };
}
