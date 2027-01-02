# lead-web-library: agent guide

Read the workspace guide first, [`../sharadox-tool/AGENTS.md`](https://github.com/Sharadox/sharadox-tool/blob/index/AGENTS.md): its rules are never broken, and its topic files in `../sharadox-tool/agent/topic/` (`library.md` and `engineering-standard.md` here) hold the details. This file holds only what is particular to this repository.

## What it is for

Leads for web applications: requests before a quotation, their source and their follow-ups, until they are quoted or lost.

- The tables are migrations for any schema (`createLeadMigrations`), built with database-web-library's helpers and following the workspace's Database rules; a migration once merged is never edited (its checksum is recorded), changes are new migrations.
- Things of other libraries (a Party, a referral code, an item type, a job) are ids without foreign keys (`LEAD_OUTSIDE_REFERENCES`): keep this library free of other domain libraries; the platform adds the keys.
- Operations follow the platform's shape (`{ name, way, description, input, output, run }`, zod); refusals are thrown `LeadRefusal`s.
- Database tests run on PGlite (`createTestLeadDatabase`), which takes a few seconds per test: the timeouts are 120 s. Screen tests choose happy-dom in their first line.

## Commands

`pnpm install`, then `pnpm verify` runs every quick check (format, lint, type check, unit tests, build); `ship` runs it before pushing. Also:

- **Test:** `pnpm test:unit` (Vitest, 100% coverage), `pnpm test:benchmark`.
- **Build:** `pnpm build`.
- **Documentation:** `pnpm documentation:build` (`documentation-generate`: `documentation.json`, `llms.txt` and the README from the JSDoc and `source/guide/index.md`; never edit those three by hand, `pnpm lint` fails while they are stale).

## Specialist

An agent opened here is this repository's specialist (the workspace guide's "Agents and worktrees"): it changes only this repository, ships with `ship`, `check` and `merge`, and reports back to the orchestrator.

## License

Sharadox Open Source License (Licença de Código Aberto Sharadox), version 0.3.0 (`LICENSE.md`; see `license.md`).
