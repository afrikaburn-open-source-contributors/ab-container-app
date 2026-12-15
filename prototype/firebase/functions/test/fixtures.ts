/* Fictional records for the tests (AGENTS.md §Cast). Each test copies one and changes what
   it is about. */

import type { FeedbackRecord } from "../src/record.ts";

export const DEMO_URL = "https://afrikaburn-open-source-contributors.github.io/ab-container-app";

export function bug(): FeedbackRecord {
  return {
    kind: "bug",
    title: "The pay button shows the wrong total",
    note: "I asked for two containers for Camp 404.\nThe button says R 7 300 but it should be more.",
    name: "Alice Hatter",
    verdict: "",
    context: {
      page: "/camp/request/new?step=pay",
      role: "Project lead",
      moment: "Requests open · Tue 2 Mar",
      clock: "Tue 2 Mar, 09:00",
      theme: "light",
      element: { selector: "main > button[data-testid=\"pay\"]", text: "Pay R 7 300", tag: "button", label: "Pay now" },
      viewport: "390×844",
      userAgent: "Mozilla/5.0 (test phone)",
    },
    screenshot: null,
  };
}

export function missing(): FeedbackRecord {
  return {
    ...bug(),
    kind: "missing",
    title: "A way to print the manifest for DHA-1",
    note: "Kim van Zyl needs a printout on site.",
    name: "",
    context: { ...bug().context, role: "Coordinator", element: null, theme: "dark" },
  };
}

export function proposal(): FeedbackRecord {
  return {
    ...bug(),
    kind: "proposal",
    title: "Decide: Drivers see the camp's phone number on the delivery",
    note: "",
    name: "Ren Notfound",
    verdict: "discuss",
    context: {
      ...bug().context,
      element: {
        selector: "section[aria-label=\"Delivery\"] > p",
        text: "Drivers see the camp's phone number on the delivery",
        tag: "p",
        label: "",
      },
    },
  };
}
