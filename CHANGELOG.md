# Changelog

What changed in each version of `@sharadox/lead-web-library`, newest first.

## 0.1.16

Documentation from its JSDoc: documentation.json, llms.txt and a short README, written by documentation-generate; a shorter agent guide.

## 0.1.15

Mark as Lost is a secondary button like Follow Up, never a bare word. interface-web-library 0.6.0.

## 0.1.14

interface-web-library 0.5.13: on a phone a card's buttons share the row even when drawn wide.

## 0.1.13

interface-web-library 0.5.12: a card's actions on one row, open lists never painted over.

## 0.1.12

One copy of each library: interface 0.5.11-development.80.

## 0.1.11

Titled cards and sections say what they are, in plain words (English and Portuguese); interface 0.5.10.

## 0.1.10

interface-web-library 0.5.9: notifications above dialogs.

## 0.1.9

A lead card's buttons come after its details: beside them where there is room, under them on a phone.

## 0.1.8

Built with interface-web-library 0.5.8-development.69.

## 0.1.7

Uses interface-web-library 0.5.7-development.66 (NumberField sends pasted and filled-in numbers at once; Select never wider than its box), so every library of the platform installs one copy of it.

## 0.1.6

Each lead change's notification says what was done: Quotation made., Follow-up added., Follow-up done., Marked as lost. (and in Portuguese), instead of Done.

## 0.1.5

Uses the newest development builds (web-library 0.12.1-development.75, interface-web-library 0.5.5-development.59 and the libraries below them), so the Luis Pires Decor sites install one copy of each.

## 0.1.4

Uses interface-web-library 0.5.4-development.56 (and money-web-library 0.1.4-development.17, file-web-library 0.1.7-development.25 where it uses them), so the platform installs one copy of each.

## 0.1.3

interface-web-library 0.5.3: one copy.

## 0.1.2

Moves to interface-web-library 0.5.2-development.50 (Card and EditablePanel wrap their actions on narrow screens; FilterBar wraps), the one interface build every site shares.

## 0.1.1

Pins the platform's shared development builds (database-web-library 0.8.0-development.56), so every platform library gets one copy of each.

## 0.1.0

- The lead tables as forward-only migrations for any schema (`createLeadMigrations`, `migrateLead`), built with
  database-web-library's helpers: sources as type tables, presence tables, follow-ups and the closing facts.
- `createLead`, `readLead`, `listLeads` (paged per state), `updateLead`, `addLeadFollowUp`, `finishLeadFollowUp`,
  `quoteLead` and `loseLead`, refusing with `LeadRefusal`.
- The operations `lead-list`, `lead-read`, `lead-create`, `lead-update`, `lead-follow-up-add`,
  `lead-follow-up-finish`, `lead-quote` and `lead-lose` (`createLeadOperations`).
- The screens: `LeadSection`, `LeadCard`, `LeadAdd` and their dialogs, in English and Portuguese.
- `createTestLeadDatabase` for tests.
