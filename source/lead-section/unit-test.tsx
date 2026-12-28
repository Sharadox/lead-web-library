// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ToastProvider } from "@sharadox/interface-web-library/toast";
import type { Page } from "@sharadox/interface-web-library/page/type";
import { LeadSection } from "@sharadox/lead-web-library/lead-section";
import type { LeadActions } from "@sharadox/lead-web-library/lead-section/type";
import type { LeadView } from "@sharadox/lead-web-library/lead-card/type";
import { testLeadView } from "@sharadox/lead-web-library/lead-test-view";
import { LEAD_WORDS } from "@sharadox/lead-web-library/lead-words";

afterEach(cleanup);

const NOW = new Date("2027-01-05T12:00:00Z");
const ANA = testLeadView();
const RUI = testLeadView({ id: "01900000-0000-7000-8000-000000000002", partyName: "Rui Matos" });

function show(
  leads: Promise<Page<LeadView>>,
  actions: LeadActions = {},
  more: Partial<Parameters<typeof LeadSection>[0]> = {},
) {
  return render(
    <ToastProvider label="Notifications" dismissLabel="Dismiss">
      <LeadSection
        state="new"
        locale="en"
        timeZone="Europe/Lisbon"
        now={NOW}
        leads={leads}
        actions={actions}
        {...more}
      />
    </ToastProvider>,
  );
}

const names = () =>
  [...document.querySelectorAll("article h2")]
    .filter((heading) => !heading.closest("dialog"))
    .map((heading) => heading.textContent);

test("its heading at once, skeleton cards while the leads are on their way", () => {
  show(new Promise(() => {}));
  expect(screen.getByRole("heading", { name: "New" }).id).toBe("lead-new");
  // Under the heading, what the leads in it are.
  expect(screen.getByRole("heading", { name: "New" }).nextElementSibling!.textContent).toBe(
    "People who just asked for something and haven't had an answer yet. Answer them first.",
  );
  expect(screen.getAllByRole("status", { name: "Loading…" })).toHaveLength(1);
  expect(document.querySelectorAll("[aria-busy='true'] li")).toHaveLength(3);
});

test("no lead: the state's empty words", async () => {
  await act(async () => show(Promise.resolve({ items: [], nextCursor: null }), {}, { state: "lost", locale: "pt" }));
  expect(screen.getByRole("heading", { name: "Perdidos" })).toBeTruthy();
  expect(screen.getByText("Sem Pedidos Perdidos")).toBeTruthy();
});

test("a lead quoted leaves the section at once, with a notification once done", async () => {
  const quote = vi.fn(async () => null);
  await act(async () => show(Promise.resolve({ items: [ANA, RUI], nextCursor: null }), { quote }));
  expect(names()).toEqual(["Ana Costa", "Rui Matos"]);
  await act(async () => fireEvent.click(screen.getAllByRole("button", { name: "Make a Quotation" })[0]!));
  expect(quote).toHaveBeenCalledWith(ANA.id);
  expect(names()).toEqual(["Rui Matos"]);
  expect(screen.getByRole("status").textContent).toBe("Quotation made.");
});

test("each change says what was done, in the reader's language", async () => {
  const done = vi.fn(async () => null);
  await act(async () =>
    show(
      Promise.resolve({ items: [ANA, RUI], nextCursor: null }),
      { quote: done, lose: done, followUpAdd: done },
      { locale: "pt" },
    ),
  );
  await act(async () => fireEvent.click(screen.getAllByRole("button", { name: "Fazer Orçamento" })[0]!));
  expect(screen.getAllByRole("status").map((toast) => toast.textContent)).toEqual(["Orçamento feito."]);
  fireEvent.click(screen.getByRole("button", { name: "Marcar como Perdido" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Motivo" }), { target: { value: "Sem resposta." } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Guardar" })));
  expect(screen.getAllByRole("status").map((toast) => toast.textContent)).toEqual([
    "Orçamento feito.",
    "Marcado como perdido.",
  ]);
});

test("a refused change comes back, with why", async () => {
  const lose = vi.fn(async () => ({ reason: "lead-closed" }));
  await act(async () => show(Promise.resolve({ items: [ANA], nextCursor: null }), { lose }, { words: LEAD_WORDS.en }));
  fireEvent.click(screen.getByRole("button", { name: "Mark as Lost" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Reason" }), { target: { value: "No answer." } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(lose).toHaveBeenCalledWith(ANA.id, "No answer.");
  expect(names()).toEqual(["Ana Costa"]);
  expect(screen.getByText("This lead is closed already.")).toBeTruthy();
});

test("a new lead followed up moves on; one followed up already stays; its follow-up can be done", async () => {
  const followUpAdd = vi.fn(async () => null);
  const followUpFinish = vi.fn(async () => null);
  const following = testLeadView({
    id: "01900000-0000-7000-8000-000000000003",
    partyName: "Inês Sá",
    state: "following-up",
    nextFollowUpId: "01900000-0000-7000-8000-0000000000f1",
    nextFollowUpAt: new Date("2027-01-06T10:00:00Z"),
  });
  await act(async () =>
    show(Promise.resolve({ items: [ANA, following], nextCursor: null }), { followUpAdd, followUpFinish }),
  );
  const followUp = async (index: number) => {
    fireEvent.click(screen.getAllByRole("button", { name: "Follow Up" })[index]!);
    // The dialog opened last (the one before may still be leaving).
    const dialog = within(document.querySelector<HTMLElement>("dialog[open]:not([data-closing])")!);
    fireEvent.change(dialog.getByRole("textbox", { name: "Note" }), { target: { value: "Call." } });
    await act(async () => fireEvent.click(dialog.getByRole("button", { name: "Save" })));
  };
  await followUp(1);
  expect(followUpAdd).toHaveBeenLastCalledWith(following.id, "2027-01-06T10:00", "Call.");
  expect(names()).toEqual(["Ana Costa", "Inês Sá"]);
  await followUp(0);
  expect(followUpAdd).toHaveBeenLastCalledWith(ANA.id, "2027-01-06T10:00", "Call.");
  expect(names()).toEqual(["Inês Sá"]);
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Follow-Up Done" })));
  expect(followUpFinish).toHaveBeenCalledWith("01900000-0000-7000-8000-0000000000f1");
  expect(screen.getAllByRole("status").map((toast) => toast.textContent)).toEqual([
    "Follow-up added.",
    "Follow-up added.",
    "Follow-up done.",
  ]);
});

test("without actions, no buttons", async () => {
  await act(async () =>
    render(
      <ToastProvider label="Notifications" dismissLabel="Dismiss">
        <LeadSection
          state="new"
          locale="en"
          timeZone="Europe/Lisbon"
          now={NOW}
          leads={Promise.resolve({ items: [ANA], nextCursor: null })}
        />
      </ToastProvider>,
    ),
  );
  expect(screen.queryAllByRole("button").filter((button) => button.closest("article"))).toEqual([]);
});

test("the next page as the end of the list comes near, a skeleton while it comes", async () => {
  let observed: ((entries: { isIntersecting: boolean }[]) => void) | undefined;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        observed = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  let resolve: (page: Page<LeadView>) => void = () => {};
  const readLeadPage = vi.fn(() => new Promise<Page<LeadView>>((done) => (resolve = done)));
  await act(async () => show(Promise.resolve({ items: [ANA], nextCursor: "next" }), {}, { readLeadPage }));
  await act(async () => observed?.([{ isIntersecting: true }]));
  expect(readLeadPage).toHaveBeenCalledWith("next");
  expect(screen.getAllByRole("status", { name: "Loading…" })).toHaveLength(1);
  await act(async () => resolve({ items: [RUI], nextCursor: null }));
  expect(names()).toEqual(["Ana Costa", "Rui Matos"]);
  vi.unstubAllGlobals();
});
