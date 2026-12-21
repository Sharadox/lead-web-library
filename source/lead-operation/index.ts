import { z } from "zod";
import { isCursor } from "@sharadox/interface-web-library/page";
import { createLead } from "@sharadox/lead-web-library/lead-create";
import { addLeadFollowUp } from "@sharadox/lead-web-library/lead-follow-up-add";
import { finishLeadFollowUp } from "@sharadox/lead-web-library/lead-follow-up-finish";
import { listLeads } from "@sharadox/lead-web-library/lead-list";
import { loseLead } from "@sharadox/lead-web-library/lead-lose";
import type { LeadOperation } from "@sharadox/lead-web-library/lead-operation/type";
import { quoteLead } from "@sharadox/lead-web-library/lead-quote";
import { readLead } from "@sharadox/lead-web-library/lead-read";
import { updateLead } from "@sharadox/lead-web-library/lead-update";

const id = z.uuid();
const message = z.string().min(1).max(10_000);
const note = z.string().min(1).max(2_000);
const source = z.enum(["contact-form", "manual", "referral"]);
const state = z.enum(["new", "following-up", "quoted", "lost"]);

const followUp = z.object({ id, leadId: id, dueAt: z.date(), noteText: note, done: z.boolean(), createdAt: z.date() });
const summary = z.object({
  id,
  messageText: message,
  source,
  state,
  partyId: id.nullable(),
  referralCodeId: id.nullable(),
  itemTypeIds: z.array(id),
  nextFollowUpId: id.nullable(),
  nextFollowUpAt: z.date().nullable(),
  quotedJobId: id.nullable(),
  lostReasonText: note.nullable(),
  createdAt: z.date(),
  closedAt: z.date().nullable(),
});
const lead = summary.extend({ followUps: z.array(followUp) });

const operation = <Input extends z.ZodType, Output extends z.ZodType>(declared: LeadOperation<Input, Output>) =>
  declared;

/**
 * The lead operations, each declared once for an application's operation registry (its API routes, server actions,
 * OpenAPI and `llms.txt`), all of the `lead` Action: `lead-list`, `lead-read`, `lead-create`, `lead-update`,
 * `lead-follow-up-add`, `lead-follow-up-finish`, `lead-quote` and `lead-lose`. The application checks the way, parses
 * the input with `input`, and answers a thrown `LeadRefusal` as `{ "refused": reason }` (and a `PageInputError` as a
 * wrong cursor).
 *
 * @example
 * const operations = createLeadOperations();
 * const create = operations["lead-create"];
 * const created = await create.run(database, create.input.parse(body));
 */
export function createLeadOperations() {
  return {
    "lead-list": operation({
      name: "lead-list",
      way: "read",
      description: "Lists leads, of one state or all, a page at a time (100 at most).",
      input: z.object({
        state: state.optional(),
        cursor: z.string().refine(isCursor, "not a cursor").nullable().optional(),
        limit: z.number().int().min(1).max(100).optional(),
      }),
      output: z.object({ items: z.array(summary), nextCursor: z.string().nullable() }),
      run: (database, input) => listLeads(database, input),
    }),
    "lead-read": operation({
      name: "lead-read",
      way: "read",
      description: "Reads a lead with its follow-ups.",
      input: z.object({ leadId: id }),
      output: lead,
      run: (database, input) => readLead(database, input),
    }),
    "lead-create": operation({
      name: "lead-create",
      way: "create",
      description: "Makes a lead from the contact form, by hand or from a referral, with what is known already.",
      input: z.object({
        source,
        messageText: message,
        partyId: id.optional(),
        referralCodeId: id.optional(),
        itemTypeIds: z.array(id).max(100).optional(),
      }),
      output: lead,
      run: (database, input) => createLead(database, input),
    }),
    "lead-update": operation({
      name: "lead-update",
      way: "write",
      description: "Changes an open lead's message, Party, referral code or item types (only what is given).",
      input: z.object({
        leadId: id,
        messageText: message.optional(),
        partyId: id.nullable().optional(),
        referralCodeId: id.nullable().optional(),
        itemTypeIds: z.array(id).max(100).optional(),
      }),
      output: lead,
      run: (database, input) => updateLead(database, input),
    }),
    "lead-follow-up-add": operation({
      name: "lead-follow-up-add",
      way: "write",
      description: "Plans a follow-up on an open lead: when (an ISO time), and why.",
      input: z.object({ leadId: id, dueAt: z.iso.datetime({ offset: true }), noteText: note }),
      output: followUp,
      run: (database, { dueAt, ...input }) => addLeadFollowUp(database, { ...input, dueAt: new Date(dueAt) }),
    }),
    "lead-follow-up-finish": operation({
      name: "lead-follow-up-finish",
      way: "write",
      description: "Marks a lead's follow-up done.",
      input: z.object({ followUpId: id }),
      output: followUp,
      run: (database, input) => finishLeadFollowUp(database, input),
    }),
    "lead-quote": operation({
      name: "lead-quote",
      way: "write",
      description: "Records that a lead became a quotation, with the job made for it; its open follow-ups are done.",
      input: z.object({ leadId: id, jobId: id }),
      output: lead,
      run: (database, input) => quoteLead(database, input),
    }),
    "lead-lose": operation({
      name: "lead-lose",
      way: "write",
      description: "Records that a lead was lost, and why; its open follow-ups are done.",
      input: z.object({ leadId: id, reasonText: note }),
      output: lead,
      run: (database, input) => loseLead(database, input),
    }),
  } satisfies Record<string, LeadOperation>;
}
