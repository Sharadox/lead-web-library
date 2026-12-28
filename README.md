# @sharadox/lead-web-library

Leads for web applications: requests before a quotation (from the contact form, added by hand, or from a referral),
their follow-ups, until they are quoted or lost. Tables, functions, API operations and screens, depending on no other
domain library.

## Install

```sh
pnpm add @sharadox/lead-web-library kysely zod
pnpm add -D @electric-sql/pglite   # for createTestLeadDatabase in tests
```

The screens need `react`, `next` and `@sharadox/interface-web-library`'s `ToastProvider` above them.

## Tables

In the application's schema (`platform` by default), by the workspace's Database rules (UUIDv7 ids, the audit columns
on every table, one table per type, presence tables, facts named in the past tense):

| Table                                               | Columns                             | Notes                                                   |
| --------------------------------------------------- | ----------------------------------- | ------------------------------------------------------- |
| `lead`                                              | message_text (1–10,000)             |                                                         |
| `lead_contact_form`, `lead_manual`, `lead_referral` | lead_id (unique)                    | Exactly one source per lead, checked at commit          |
| `lead_party`                                        | lead_id (unique), party_id          | Presence                                                |
| `lead_referral_code`                                | lead_id (unique), referral_code_id  | Presence                                                |
| `lead_item_type`                                    | lead_id, item_type_id (unique pair) | Any number                                              |
| `lead_follow_up`                                    | lead_id, due_at, note_text          | A closed lead takes no new one (trigger: `lead-closed`) |
| `lead_follow_up_done`                               | lead_follow_up_id (unique)          | Fact                                                    |
| `lead_quoted`                                       | lead_id (unique), job_id (unique)   | Fact                                                    |
| `lead_lost`                                         | lead_id (unique), reason_text       | Fact; at most one of quoted and lost                    |

`party_id`, `referral_code_id`, `item_type_id` and `job_id` name things of other libraries, so they have no foreign
key here: `LEAD_OUTSIDE_REFERENCES` lists them for an application that has those tables to add the keys.

**States**, from the facts: `quoted` (`lead_quoted`), `lost` (`lead_lost`), `following-up` (a follow-up not done),
otherwise `new`. Quoting or losing a lead marks its open follow-ups done in the same transaction.

## API

Each export has its own entry point (`@sharadox/lead-web-library/<name>`); types are in `…/<name>/type`. Every
function takes a Kysely database or transaction (it works inside the caller's transaction) and throws `LeadRefusal`
(`lead-not-found`, `lead-closed`, `follow-up-not-found`, `follow-up-done`) when it refuses.

### Tables

- `lead-migration`: `createLeadMigrations({ schema?, actorTable? })` → `Migration[]` (`0001-lead`, with the schema's
  audit and type-count functions); `LEAD_MIGRATION_TABLE` (`lead_migration`); `LEAD_OUTSIDE_REFERENCES`.
- `lead-migrate`: `migrateLead(database, options?)`: on its own, the schema made when missing, the search path put
  back.
- `lead-database/type`: `LeadDatabase`, the Kysely types.
- `test-lead-database`: `createTestLeadDatabase()` → `{ database, close, createActor }`, PGlite for tests.

### Functions

| Module                  | Export                                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `lead-create`           | `createLead(database, { source, messageText, partyId?, referralCodeId?, itemTypeIds? })` → `Lead`                              |
| `lead-read`             | `readLead(database, { leadId })` → `Lead` (with its follow-ups)                                                                |
| `lead-list`             | `listLeads(database, { state?, cursor?, limit? })` → `Page<LeadSummary>`                                                       |
| `lead-update`           | `updateLead(database, { leadId, messageText?, partyId?, referralCodeId?, itemTypeIds? })` → `Lead` (`null` takes a value away) |
| `lead-follow-up-add`    | `addLeadFollowUp(database, { leadId, dueAt, noteText })` → `LeadFollowUp`                                                      |
| `lead-follow-up-finish` | `finishLeadFollowUp(database, { followUpId })` → `LeadFollowUp`                                                                |
| `lead-quote`            | `quoteLead(database, { leadId, jobId })` → `Lead`                                                                              |
| `lead-lose`             | `loseLead(database, { leadId, reasonText })` → `Lead`                                                                          |
| `lead-query`            | `selectLeads`, `selectFollowUps`, `lockLead`, `LEAD_STATE`, `NEXT_FOLLOW_UP_AT`, `CLOSED_AT`                                   |
| `lead-refusal`          | `LeadRefusal`, `isLeadRefusal`                                                                                                 |
| `lead-transaction`      | `inLeadTransaction(database, work)`                                                                                            |

Lists are ordered per state: New (and all) newest first, Following Up by the soonest follow-up, Quoted and Lost by the
latest closed.

```ts
const lead = await createLead(database, { source: "contact-form", messageText, partyId: party.id });
await addLeadFollowUp(database, { leadId: lead.id, dueAt: new Date("2027-01-04T10:00Z"), noteText: "Call back." });
await quoteLead(transaction, { leadId: lead.id, jobId: job.id });
```

### Operations (agent-first)

`createLeadOperations()` → a record of operations `{ name, way, description, input, output, run }` (zod schemas), all
of the `lead` Action, for the application's registry (API routes, server actions, OpenAPI, `llms.txt`): `lead-list`,
`lead-read` (read), `lead-create` (create), `lead-update`, `lead-follow-up-add`, `lead-follow-up-finish`, `lead-quote`,
`lead-lose` (write). The application checks the way, parses with `input`, and answers a thrown `LeadRefusal` as
`{ "refused": reason }`.

```ts
const create = createLeadOperations()["lead-create"];
const lead = await create.run(database, create.input.parse(body));
```

### Screens

- `lead-section`: `<LeadSection state locale timeZone now leads readLeadPage? actions? words? />`: one state's leads
  (its heading `lead-<state>` for the area's side menu), skeleton cards while on their way, a page at a time; quoting
  or losing removes the card at once (back if refused), results as notifications saying what was done (the words'
  `quoted`, `followUpAdded`, `followUpFinished`, `lost`). `actions` are server actions
  answering a `ScreenAnswer`: `quote(leadId)`, `followUpAdd(leadId, dueAt "yyyy-mm-ddThh:mm" in company time, note)`,
  `followUpFinish(followUpId)`, `lose(leadId, reason)`; a button shows only with its action.
- `lead-card`: `<LeadCard lead … />` and `LeadView` (a `LeadSummary` with `partyName` and `itemTypeNames`, which the
  application adds). Its buttons come after its details: beside them where there is room, under them on a phone.
- `lead-add`: `<LeadAdd locale itemTypes create />`: the Add Lead button and its dialog.
- `lead-follow-up-dialog`, `lead-lose-dialog`: the dialogs.
- `lead-words`: `LEAD_WORDS` (English and Portuguese), `explainRefusal`.
- `lead-time`: `formatLeadTime`, `nextDayAt`.
- `lead-test-view`: `testLeadView(changes)`, a `LeadView` for tests.

## License

Licença de Código Aberto Sharadox (Sharadox Open Source License), versão 0.3.0. See [LICENSE.md](LICENSE.md): the [Portuguese text](source/license/portuguese.md) is the binding one, the [English translation](source/license/english.md) is for convenience.
