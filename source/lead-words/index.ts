import type { LeadLocale, LeadWords } from "@sharadox/lead-web-library/lead-words/type";

/**
 * The lead screens' words in English and Portuguese (Title Case for headings, labels and buttons; sentences for
 * notices). An application may pass its own instead (`words` on each screen).
 *
 * @example
 * LEAD_WORDS.pt.quote; // "Fazer Orçamento"
 */
export const LEAD_WORDS: Readonly<Record<LeadLocale, LeadWords>> = {
  en: {
    states: { new: "New", "following-up": "Following Up", quoted: "Quoted", lost: "Lost" },
    stateTexts: {
      new: "People who just asked for something and haven't had an answer yet. Answer them first.",
      "following-up": "People you are talking to, with a date to get back to them.",
      quoted: "People who were sent a quotation and haven't decided yet.",
      lost: "People who decided not to go ahead. They stay here in case they come back.",
    },
    empty: {
      new: "No New Leads",
      "following-up": "No Leads to Follow Up",
      quoted: "No Quoted Leads",
      lost: "No Lost Leads",
    },
    sources: { "contact-form": "Contact Form", manual: "Added by Hand", referral: "Referral" },
    refusals: {
      "lead-not-found": "This lead no longer exists.",
      "lead-closed": "This lead is closed already.",
      "follow-up-not-found": "This follow-up no longer exists.",
      "follow-up-done": "This follow-up is done already.",
    },
    noParty: "No Client Yet",
    loading: "Loading…",
    overdue: "Overdue",
    followUpOn: "Follow Up On",
    quote: "Make a Quotation",
    followUp: "Follow Up",
    followUpFinish: "Follow-Up Done",
    lose: "Mark as Lost",
    add: "Add Lead",
    message: "Message",
    about: "What It Is About",
    note: "Note",
    reason: "Reason",
    date: "Date",
    time: "Time",
    chooseDate: "Choose a Date",
    previousMonth: "Previous Month",
    nextMonth: "Next Month",
    save: "Save",
    cancel: "Cancel",
    close: "Close",
    done: "Done.",
    quoted: "Quotation made.",
    followUpAdded: "Follow-up added.",
    followUpFinished: "Follow-up done.",
    lost: "Marked as lost.",
    failed: "Something went wrong. Try again.",
    refused: "This can't be done now.",
  },
  pt: {
    states: { new: "Novos", "following-up": "Em Acompanhamento", quoted: "Orçamentados", lost: "Perdidos" },
    stateTexts: {
      new: "Pessoas que acabaram de pedir algo e ainda não tiveram resposta. Responda-lhes primeiro.",
      "following-up": "Pessoas com quem está a falar, com uma data para voltar a contactá-las.",
      quoted: "Pessoas a quem foi enviado um orçamento e que ainda não decidiram.",
      lost: "Pessoas que decidiram não avançar. Ficam aqui caso voltem.",
    },
    empty: {
      new: "Sem Pedidos Novos",
      "following-up": "Sem Pedidos para Acompanhar",
      quoted: "Sem Pedidos Orçamentados",
      lost: "Sem Pedidos Perdidos",
    },
    sources: { "contact-form": "Formulário de Contacto", manual: "Adicionado à Mão", referral: "Recomendação" },
    refusals: {
      "lead-not-found": "Este pedido já não existe.",
      "lead-closed": "Este pedido já está fechado.",
      "follow-up-not-found": "Este acompanhamento já não existe.",
      "follow-up-done": "Este acompanhamento já está feito.",
    },
    noParty: "Ainda sem Cliente",
    loading: "A carregar…",
    overdue: "Em Atraso",
    followUpOn: "Acompanhar a",
    quote: "Fazer Orçamento",
    followUp: "Acompanhar",
    followUpFinish: "Acompanhamento Feito",
    lose: "Marcar como Perdido",
    add: "Adicionar Pedido",
    message: "Mensagem",
    about: "Sobre o Quê",
    note: "Nota",
    reason: "Motivo",
    date: "Data",
    time: "Hora",
    chooseDate: "Escolher uma Data",
    previousMonth: "Mês Anterior",
    nextMonth: "Mês Seguinte",
    save: "Guardar",
    cancel: "Cancelar",
    close: "Fechar",
    done: "Feito.",
    quoted: "Orçamento feito.",
    followUpAdded: "Acompanhamento adicionado.",
    followUpFinished: "Acompanhamento feito.",
    lost: "Marcado como perdido.",
    failed: "Algo correu mal. Tente de novo.",
    refused: "Isto não pode ser feito agora.",
  },
};

/**
 * The words of a refusal's reason: the lead library's own, or the general refusal for another's.
 *
 * @example
 * explainRefusal(LEAD_WORDS.en, "lead-closed"); // "This lead is closed already."
 */
export function explainRefusal(words: LeadWords, reason: string): string {
  return Object.hasOwn(words.refusals, reason) ? words.refusals[reason as keyof LeadWords["refusals"]] : words.refused;
}
