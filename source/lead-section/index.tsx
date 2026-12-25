"use client";
import { Suspense, use, useMemo } from "react";
import { Card } from "@sharadox/interface-web-library/card";
import { EmptyState } from "@sharadox/interface-web-library/empty-state";
import { useOptimisticList } from "@sharadox/interface-web-library/optimistic-list";
import { usePagedList } from "@sharadox/interface-web-library/paged-list";
import { useScreenAction } from "@sharadox/interface-web-library/screen-action";
import { SkeletonValue } from "@sharadox/interface-web-library/skeleton-value";
import { LeadCard } from "@sharadox/lead-web-library/lead-card";
import type { LeadSectionProperties } from "@sharadox/lead-web-library/lead-section/type";
import { LEAD_WORDS, explainRefusal } from "@sharadox/lead-web-library/lead-words";
import type { LeadWords } from "@sharadox/lead-web-library/lead-words/type";
import styles from "./index.module.scss";

/** A lead's card while the list is on its way: its shape, no data, nothing to press. */
function SkeletonCard({ words, first }: { words: LeadWords; first: boolean }) {
  return (
    <li className={styles.item}>
      <Card title={undefined} description={<SkeletonValue width="32ch" {...(first ? { label: words.loading } : {})} />}>
        <SkeletonValue width="12ch" />
      </Card>
    </li>
  );
}

/** The leads once the first page is there, a page at a time, each change shown at once. */
function LoadedLeads({
  state,
  locale,
  words,
  timeZone,
  now,
  leads,
  readLeadPage,
  actions = {},
}: LeadSectionProperties & { words: LeadWords }) {
  const pages = usePagedList(use(leads), readLeadPage, ({ id }) => id);
  const list = useOptimisticList(pages.items!, ({ id }) => id);
  const screenWords = useMemo(
    () => ({
      done: words.done,
      failed: words.failed,
      explain: ({ reason }: { reason: string }) => explainRefusal(words, reason),
    }),
    [words],
  );
  const run = useScreenAction(screenWords);
  if (list.items.length === 0 && pages.complete) return <EmptyState icon="users" title={words.empty[state]} compact />;
  const { quote, followUpAdd, followUpFinish, lose } = actions;
  return (
    <ul className={styles.list}>
      {list.items.map(({ item: lead, pending }) => (
        <li key={lead.id} className={styles.item}>
          <LeadCard
            lead={lead}
            locale={locale}
            words={words}
            timeZone={timeZone}
            now={now}
            pending={pending}
            {...(quote
              ? { onQuote: () => void list.remove(lead.id, () => run(() => quote(lead.id), words.quoted)) }
              : {})}
            {...(followUpAdd
              ? {
                  onFollowUp: (dueAt: string, noteText: string) => {
                    const add = () => run(() => followUpAdd(lead.id, dueAt, noteText), words.followUpAdded);
                    // A new lead moves to Following Up; one followed up already stays here.
                    return lead.state === "new" ? list.remove(lead.id, add) : add();
                  },
                }
              : {})}
            {...(followUpFinish && lead.nextFollowUpId
              ? { onFollowUpFinish: () => void run(() => followUpFinish(lead.nextFollowUpId!), words.followUpFinished) }
              : {})}
            {...(lose
              ? {
                  onLose: (reasonText: string) =>
                    list.remove(lead.id, () => run(() => lose(lead.id, reasonText), words.lost)),
                }
              : {})}
          />
        </li>
      ))}
      {pages.loading && <SkeletonCard words={words} first />}
      {pages.sentinel}
    </ul>
  );
}

/**
 * One state's leads on the Leads area (New, Following Up, Quoted, Lost): its heading at once, a skeleton card per
 * lead while they are on their way, then a card per lead, a page at a time. A change shows at once (a quoted or lost
 * lead leaves the section with a loader, and comes back if the server refuses), and its result as a notification
 * that says what was done ("Quotation made.", "Follow-up added.", "Follow-up done.", "Marked as lost.").
 * Needs interface-web-library's `ToastProvider` above it.
 *
 * @example
 * <LeadSection state="new" locale="en" timeZone="Europe/Lisbon" now={now} leads={listLeadViews("new")} actions={actions} />
 */
export function LeadSection(properties: LeadSectionProperties) {
  const { state, locale } = properties;
  const words = properties.words ?? LEAD_WORDS[locale];
  return (
    <section className={styles.section} aria-labelledby={`lead-${state}`}>
      <h2 id={`lead-${state}`} className={styles.title}>
        {words.states[state]}
      </h2>
      <p className={styles.description}>{words.stateTexts[state]}</p>
      <Suspense
        fallback={
          <ul className={styles.list} aria-busy="true">
            {[0, 1, 2].map((row) => (
              <SkeletonCard key={row} words={words} first={row === 0} />
            ))}
          </ul>
        }
      >
        <LoadedLeads {...properties} words={words} />
      </Suspense>
    </section>
  );
}
