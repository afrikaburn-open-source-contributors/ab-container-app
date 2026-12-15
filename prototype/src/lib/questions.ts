/* Open product questions and proposals, copied from the wireframes' register (version 3, 15 Dec 2026).
   Status and answer come from Graeme's product forms of 14 Dec 2026; "decision" is the repo's decision record. */

export type QStatus = "answered" | "partly" | "open";

export interface Question {
  title: string;
  question: string;
  status?: QStatus;
  answer?: string;
  decision?: string;
}

const RAW: Record<string, string[]> = {
    Q1: ['Money', 'Does the app take payment through a gateway, or only track payment while AB collects through existing channels? Can an unpaid container be delivered? Switch to compare.', 'answered', 'Camps pay through a payment gateway in the app, and a container isn’t delivered until it’s paid. Still open: which gateway, and whether the card fee is passed on (Q13). The demo adds it, to show where it would go.', 'Decision 009 (accepted)'],
    Q2: ['Post-event', 'Who meets the driver at pickup? How are collection runs scheduled? What happens to containers nobody collects?', 'partly', 'Nobody from the camp has to meet the driver at pickup: the container only has to be closed and ready. The camp lead marks it packed, with photos all round and one of the open doors showing the contents, and locks it. The app then builds the pickup list: Quaggafontein first, Dani’s Yard second, Cape Town last. Still unclear: what happens to a container nobody collects, and any penalty (the answer given doesn’t match the question).', 'Decision 021 (accepted)'],
    Q3: ['Cancellations and refunds', 'Full and partial cancellation, and price changes when post-event storage changes.', 'partly', 'What a camp gets back depends on how close to build week it cancels. Each case is handled as it comes, and costs already committed can’t be refunded. Cancelling one of several containers follows the same rule per container. A storage change that raises the price is charged extra, and nothing is refunded. Still open: the actual cut-off dates.', 'Decision 017 (accepted)'],
    Q4: ['Gap years', 'Does storage keep being charged in a year the camp does not come? Is good standing affected?', 'open', 'Not answered yet: being checked with AfrikaBurn. It’s also unclear whether a container needs good standing.'],
    Q5: ['Good standing removed after a request', 'If a request chose Quagga for post-event storage and good standing is then removed, what happens?', 'open', 'Not answered yet: being checked with AfrikaBurn. Graeme’s understanding: a camp that loses good standing can’t store at Quagga, and pays to move the container to Dani’s Yard and for that year’s storage. A container that isn’t used for 2 years also moves to Dani’s Yard.'],
    Q6: ['Rescheduling a whole slot', 'Any rules beyond "move and notify" for weather or emergencies?', 'answered', 'Agreed as proposed: the coordinator moves every container in a slot to other slots, capacity checked, with a reason, and everyone affected gets an email.', 'Decision 018 (accepted)'],
    Q7: ['Splitting a request across slots', 'Can one request put containers in different slots in V1? Hidden until answered.', 'answered', 'Yes, camps need this in 2027: one request can put its containers on different slots.', 'Decision 013 (accepted)'],
    Q8: ['Where camp data and sign-in come from', 'Shared Quagga Portal login, an API or export from registration, or coordinator entry. ENG-002 chose the Contributors App login; the new ask adds sign-up without it. Switch to compare.', 'partly', 'If the Contributors App link isn’t ready in time, the app waits for it. Graeme wants every app reached through the Quagga Portal with one login, and the Contributors App holds artworks and mutant vehicles as well as theme camps. Someone still has to confirm this, and it differs from the ask that members can sign up without the Contributors App. The switch keeps both options.', 'Decision 022 (proposed)'],
    Q9: ['Collection person not there', 'How long does the driver wait? Back to Quagga, or drop anyway?', 'answered', 'The driver waits 15 minutes, then takes the container back to Quagga and reschedules it.', 'Decision 019 (accepted)'],
    Q10: ['Key 2027 dates', 'Event and build-week dates, re-registration emails, requests open, deadline. Every date here is an example.', 'partly', 'Dates came back, but some look mixed up: the event as 1 Feb to 7 Apr 2027 and build week as 4 Jan. Container requests open on 9 Feb 2027, with re-registration emails the same day; the deadline given is 12 Apr. The demo keeps its own example dates (requests close 12 Mar) so that assignment and payment fit before build week.', 'Decision 023 (proposed)'],
    Q11: ['AB staff access', 'Which staff need the app, with what rights: coordinator only, read-only, finance?', 'answered', 'Two extra roles, the same in both apps: read-only (sees everything, changes nothing) and finance (sees and records payments). Used by project leads, administrators and Org staff.', 'Decision 010 (accepted)'],
    Q12: ['Contents list', 'Is a contents list still required for 2027, what is it for, and should vague lists be flagged?', 'answered', 'Required in 2027, for safety, inspections and insurance. Vague lists aren’t flagged.', 'Decision 012 (accepted)'],
    Q13: ['2027 prices and fees', 'Admin fee, surcharge and card fee rates for 2027. Every price here uses 2026 figures.', 'open', 'Not answered yet: being checked with the contractor. Prices will be confirmed in January, once the number of containers is known.'],
    Q14: ['2026 outstanding balances', 'R 50 288 unpaid across 9 invoices. Carry into the app, hand to finance, or write off? Three containers have no 2026 drop-off record.', 'open', 'To be discussed in a meeting.'],
    Q15: ['Storage locations', '"Dani’s Yard" or "Danie’s Yard"? Which yards take containers from 2027? Cape Town storage?', 'partly', 'After the 2027 event containers go to Quaggafontein, Dani’s Yard or Cape Town. Projects arrange their own Cape Town storage. Still to confirm: whether the app prices Cape Town storage (the demo charges nothing), and whether ADC Yard is in Cape Town.', 'Decision 014 (accepted)'],
    Q16: ['Good standing at migration', 'Do the 23 containers that went back to Quagga keep Quagga storage on import, or must they qualify first?', 'answered', 'They must qualify like everyone else (2 active years, camo paint). Those that don’t move to Dani’s Yard after AfrikaBurn 2027 and pay rent there.', 'Decision 016 (accepted)'],
    Q17: ['Terms and declarations', 'Wording for 2027 terms, declarations and Quaggafontein rules, and who owns it.', 'partly', 'The project lead owns the terms, and the 2026 wording is still right for 2027; only the prices change. Still needed: the wording itself.', 'Decision 011 (proposed)'],
    S1: ['Staging leg', 'Moving off-site containers to Quagga before build week: who moves them, how far ahead, yard access, signal at the yards.', 'partly', 'The build-week contractor moves them, and a container must be at Quagga 2 days before its slot. There are no keys: the owners keep the yards open. Someone from the camp must be there. Still open: signal at the yards.', 'Decision 015 (accepted)'],
    P: ['Proposed', 'Drafted in the scope pack as a proposal. Needs a yes from the product owners.']
  };

export const QUESTIONS: Record<string, Question> = Object.fromEntries(
  Object.entries(RAW).map(([code, [title, question, status, answer, decision]]) => [
    code,
    { title, question, status: status as QStatus | undefined, answer, decision },
  ]),
);

export const Q_STATUS_LABEL: Record<QStatus, string> = { answered: "Answered", partly: "Partly answered", open: "Still open" };
