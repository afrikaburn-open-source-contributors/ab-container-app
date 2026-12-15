/* The guide: the 21 journeys from the wireframes, each with the moment to start from and where it
   begins. Scope references point into docs/requirements/scope/. */

export interface Journey {
  id: string;
  title: string;
  ref: string;
  story: string;
  scenario: string;
  start: string;
}

export interface Role {
  id: "lead" | "cp" | "driver" | "coord";
  label: string;
  person: string;
  device: string;
  home: string;
  journeys: Journey[];
}

export const ROLES: Role[] = [
  {
    id: "lead", label: "Project lead", person: "Alice Hatter", device: "Phone first", home: "/camp/sign-in",
    journeys: [
      { id: "j-access", title: "Sign in and camps", ref: "04 §4.1", scenario: "requests_open", start: "/camp/sign-in", story: "Sign in and land on your camp's containers. Switch between projects and invite alternate contacts." },
      { id: "j-first", title: "Register a container", ref: "04 §4.2–4.3", scenario: "requests_open", start: "/camp/projects?pick=dust-bunnies", story: "Dust Bunnies has no containers yet. Register one once, so you can request transport each year." },
      { id: "j-home", title: "Containers home and confirm for the year", ref: "04 §4.2, 4.5", scenario: "requests_open", start: "/camp", story: "See every container and its status this year, and confirm which ones are coming." },
      { id: "j-detail", title: "Container detail and edit", ref: "04 §4.4", scenario: "requests_open", start: "/camp/container?code=FOF-2", story: "Keep a container's details and photos up to date, apply for good standing, or tell AB it's no longer yours." },
      { id: "j-wizard", title: "Request transport", ref: "04 §4.6", scenario: "requests_open", start: "/camp/request/new", story: "Request transport for confirmed containers, pick a preferred slot, name a collection person and pay." },
      { id: "j-after", title: "After submitting: slot outcome and changes", ref: "04 §4.7–4.9", scenario: "offered", start: "/camp", story: "Follow the request, respond to a different slot AB offered, and ask for a change." },
      { id: "j-week", title: "Build week and after the event", ref: "04 §4.10", scenario: "build_week", start: "/camp/today", story: "See where your containers are on delivery day, as of the last update, then mark them packed after the event." },
      { id: "j-claim", title: "Claim containers from 2026", ref: "07 §7.5", scenario: "requests_open", start: "/camp/claim/email", story: "Open the email from AB, claim Stofpad Saloon's containers from last year and check their details." },
    ],
  },
  {
    id: "cp", label: "Collection person", person: "Ren Notfound", device: "Phone, offline", home: "/collection",
    journeys: [
      { id: "j-cp", title: "Delivery day", ref: "06 §6.2", scenario: "build_week", start: "/collection/invite", story: "Save the delivery while you have signal, tell AB you're ready from the wifi box, and meet the truck at the ERF." },
    ],
  },
  {
    id: "driver", label: "Driver", person: "Jabu", device: "Phone, offline", home: "/driver",
    journeys: [
      { id: "j-driver", title: "Delivery run", ref: "06 §6.3", scenario: "build_week", start: "/driver", story: "Load your runs at the gate, take each container to delivered with no signal, and send it all when you pass the gate." },
      { id: "j-driver2", title: "Staging and collection runs", ref: "06 §6.3, 05 §5.5", scenario: "post_event", start: "/driver", story: "Take containers back to storage after the event. (The staging run before build week is done in the Build week moment.)" },
    ],
  },
  {
    id: "coord", label: "Coordinator", person: "Kim van Zyl", device: "Desktop", home: "/coordinator/setup",
    journeys: [
      { id: "j-co-setup", title: "Set up the edition", ref: "05 §5.2", scenario: "setup", start: "/coordinator/setup", story: "Set this year's prices, slots, convoys, drivers and rules, then open requests." },
      { id: "j-co-requests", title: "Manage requests", ref: "05 §5.3", scenario: "requests_open", start: "/coordinator/requests", story: "Watch requests against capacity, flag problems, record payments and close requests." },
      { id: "j-co-assign", title: "Assign slots", ref: "05 §5.4", scenario: "assignment", start: "/coordinator/assignment", story: "Run auto-assign, adjust the board by hand, confirm and notify camps, then work through responses and changes." },
      { id: "j-co-staging", title: "Stage off-site containers", ref: "05 §5.5", scenario: "build_week", start: "/coordinator/staging", story: "Make sure every off-site container is at Quagga before its slot." },
      { id: "j-co-week", title: "Run build week", ref: "05 §5.6", scenario: "build_week", start: "/coordinator/build-week", story: "Follow deliveries as drivers sync at the gate, chase collection persons, handle issues and print manifests." },
      { id: "j-co-post", title: "After the event and close the year", ref: "05 §5.7", scenario: "post_event", start: "/coordinator/post-event", story: "Plan collection runs back to storage and close the year when everything is home." },
      { id: "j-co-registry", title: "Registry (all year)", ref: "05 §5.8", scenario: "requests_open", start: "/coordinator/registry", story: "Keep the register of every container, verify new ones and decide good standing." },
      { id: "j-co-money", title: "Payments and messages", ref: "05 §5.9–5.10", scenario: "requests_open", start: "/coordinator/payments", story: "Keep the payment ledger, record payments, and email camps." },
      { id: "j-co-mig", title: "Bring in 2026 data from Base44", ref: "07 §7.3–7.4", scenario: "setup", start: "/coordinator/migration", story: "Import last year's camps and containers, check the dry run, and send claim emails." },
      { id: "j-co-reports", title: "Reports and access", ref: "05 §5.11–5.12", scenario: "post_event", start: "/coordinator/reports", story: "See how the year went and manage who has access." },
    ],
  },
];
