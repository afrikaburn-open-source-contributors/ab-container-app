# Reference material

The original container material, copied here so the scope pack stands on its own. Use it for **layout, screen
order and copy tone**. It was written before the decisions in [`../DECISIONS.md`](../DECISIONS.md), so where it
disagrees with the numbered spec files (`01`–`10`), **the spec files win**.

| File | What it is |
|---|---|
| `container-transport-scope-may-2026.md` | The original May 2026 scope: entities, lifecycle, user stories, business rules, open questions |
| `flows/container-transport-tc-admin.html` | Click-by-click flow for the camp lead (open in a browser) |
| `flows/container-transport-ab-admin.html` | Click-by-click flow for the AB coordinator |
| `flows/container-transport-flowchart.html`, `flows/container-transport-ab-admin-flowchart.html` | Visual flowcharts of the two flows above |
| `mockups/tc/containers.html` | Camp lead mobile mockups (16 frames) |
| `mockups/admin/containers.html` | Coordinator desktop mockups (screens A–F) |
| `mockups/onsite/collection.html` | Collection person on-site mockups (9 frames) |
| `mockups/onsite/driver.html` | Driver mockups (8 frames) |
| `mockups/assets/*.css` | Styles the mockups need. Keep the folder structure so they render |

The mockups came from a bigger app that also covered registration, water, ice and gas. Links to those other
mockups ("All mockups", "Next: water…") are broken here on purpose. The admin sidebar items for registrations,
placement, water, ice and gas are not part of this app. Names like Theo, Kim and Sipho are made-up examples.

## Where the reference disagrees with the spec

| Reference says | Spec says | Why |
|---|---|---|
| Camps pick a live slot and see capacity (May scope) | Camps request a preferred slot; AB assigns after the deadline | D2 |
| Collection person confirms receipt on site (May scope, lifecycle state 9) | The driver confirms on their device with photo and/or signature | D4 |
| Collection person uses a magic link plus the last 4 digits of their phone, no account (May scope, collection mockup frame 1) | Collection person has an account | D3 |
| Unpaid bookings hold a slot for ~48h, then release (TC flow §8) | No hold. Unpaid requests stay in assignment, flagged | D5 |
| Yoco payment inside the wizard (TC flow step 6, TC mockup frame 11) | Payment approach is open; the spec covers both options | Q1 |
| "Truck is at your ERF" live alert for camps (TC mockup frame 13) | Not live. Status updates only arrive when the driver passes the gate wifi | K1 |
| Driver sees live "ready" dots (driver mockup frame 3) | Ready state shown "as of" the driver's last sync | K2 |
| Whole container tab locked until registration is approved (TC flow §1, TC mockup frame 1) | **Proposed:** containers can be registered, claimed and edited any time; only transport requests need approval | [`04`](../04-camp-lead.md) §4.1 |
| "AI assignment" | "Auto-assign" (a fixed set of rules, no AI) | [`05`](../05-coordinator.md) §5.4 |
| From-event price uses the same route as to-event (TC mockup frame 10) | From-event price follows the post-event storage location | [`02`](../02-data-model.md) pricing rules |
| Booking deadline 28 Feb, build week Mon 19 Apr (mockups) | Example dates only. Real 2027 dates are open | Q10 |
| One price per route for every size, placeholder rands (mockups) | Prices differ by size, plus fees. 2026 actuals are in `migration/base44-schema.md` | [`02`](../02-data-model.md) pricing rules |
