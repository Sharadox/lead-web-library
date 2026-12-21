import { afterEach, beforeEach, expect, test } from "vitest";
import { PageInputError } from "@sharadox/interface-web-library/page";
import { createLeadOperations } from "@sharadox/lead-web-library/lead-operation";
import { LeadRefusal } from "@sharadox/lead-web-library/lead-refusal";
import { createTestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database";
import type { TestLeadDatabase } from "@sharadox/lead-web-library/test-lead-database/type";

let memory: TestLeadDatabase;
beforeEach(async () => (memory = await createTestLeadDatabase()));
afterEach(() => memory.close());

const PARTY = "01900000-0000-7000-8000-000000000001";
const SOFA = "01900000-0000-7000-8000-000000000003";
const JOB = "01900000-0000-7000-8000-000000000005";
const operations = createLeadOperations();
type Name = keyof typeof operations;

/** Calls an operation as the registry does: input parsed, run, output checked. */
async function call(name: Name, input: unknown) {
  const { input: schema, output, run } = operations[name];
  const result = await (run as (database: unknown, input: unknown) => Promise<unknown>)(
    memory.database,
    schema.parse(input),
  );
  return output.parse(result) as Record<string, unknown> & { id: string };
}

test("declares the plan's operations once, each named as its key, with its way and description", () => {
  expect(Object.values(operations).map(({ name, way }) => [name, way])).toEqual([
    ["lead-list", "read"],
    ["lead-read", "read"],
    ["lead-create", "create"],
    ["lead-update", "write"],
    ["lead-follow-up-add", "write"],
    ["lead-follow-up-finish", "write"],
    ["lead-quote", "write"],
    ["lead-lose", "write"],
  ]);
  for (const [key, { name, description }] of Object.entries(operations)) {
    expect(name).toBe(key);
    expect(description).toMatch(/^[A-Z].*\.$/);
  }
});

test("a lead's life through the API, as an agent would call it", async () => {
  const created = await call("lead-create", {
    source: "contact-form",
    messageText: "Two armchairs.",
    partyId: PARTY,
    itemTypeIds: [SOFA],
  });
  const leadId = created.id;
  expect(created).toMatchObject({ state: "new", partyId: PARTY, itemTypeIds: [SOFA], followUps: [] });
  expect(await call("lead-update", { leadId, messageText: "Two armchairs and a sofa." })).toMatchObject({
    messageText: "Two armchairs and a sofa.",
  });
  const followUp = await call("lead-follow-up-add", {
    leadId,
    dueAt: "2027-01-04T10:00:00.000Z",
    noteText: "Call about the fabric.",
  });
  expect(followUp).toMatchObject({ leadId, dueAt: new Date("2027-01-04T10:00:00.000Z"), done: false });
  expect(await call("lead-list", { state: "following-up" })).toMatchObject({
    items: [{ id: leadId, nextFollowUpId: followUp.id }],
    nextCursor: null,
  });
  expect(await call("lead-follow-up-finish", { followUpId: followUp.id })).toMatchObject({ done: true });
  expect(await call("lead-read", { leadId })).toMatchObject({ state: "new" });
  expect(await call("lead-quote", { leadId, jobId: JOB })).toMatchObject({ state: "quoted", quotedJobId: JOB });
  await expect(call("lead-lose", { leadId, reasonText: "No." })).rejects.toEqual(new LeadRefusal("lead-closed"));
  const other = await call("lead-create", { source: "manual", messageText: "Cushions." });
  expect(await call("lead-lose", { leadId: other.id, reasonText: "No." })).toMatchObject({
    state: "lost",
    lostReasonText: "No.",
  });
});

test("refusals are thrown for the application to answer", async () => {
  await expect(call("lead-read", { leadId: JOB })).rejects.toEqual(new LeadRefusal("lead-not-found"));
  // A cursor of another list: three keys where leads have two.
  const cursor = Buffer.from(JSON.stringify(["a", "b", "c"])).toString("base64url");
  await expect(call("lead-list", { cursor })).rejects.toBeInstanceOf(PageInputError);
});

test("refuses input that isn't right before anything runs", () => {
  const refused = (name: Name, input: unknown) => !operations[name].input.safeParse(input).success;
  expect(refused("lead-create", { source: "phone", messageText: "a" })).toBe(true);
  expect(refused("lead-create", { source: "manual", messageText: "" })).toBe(true);
  expect(refused("lead-update", { leadId: "x" })).toBe(true);
  expect(refused("lead-follow-up-add", { leadId: PARTY, dueAt: "tomorrow", noteText: "a" })).toBe(true);
  expect(refused("lead-list", { limit: 101 })).toBe(true);
  expect(refused("lead-list", { cursor: "not a cursor!" })).toBe(true);
  expect(refused("lead-list", {})).toBe(false);
});
