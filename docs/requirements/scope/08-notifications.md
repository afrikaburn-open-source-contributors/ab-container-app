# 08 — Notifications

- **Email only in V1.** SMS and WhatsApp are out of scope.
- Things that need action also show **in the app** as banners or badges: slot offers, unpaid requests,
  unclaimed containers.
- Every send is logged (NotificationLog). Bounces and failures are visible to the coordinator on the related
  request or invitation.
- **On site, email only reaches people at the wifi box.** Never rely on it for anything time-critical during
  build week. That's what the slot times, the manifest and the phone numbers are for.
- **Proposed:** emails go to the lead and all alternate contacts unless noted. Copy should be short and plain,
  with one clear action.

| # | When | To | Says |
|---|---|---|---|
| N1 | Coordinator sends re-registration emails | Base44 contacts | Claim your containers (draft in [`07`](07-migration.md)) |
| N2 | 7 and 14 days unclaimed, and 7 days before requests open | Unclaimed contacts | Reminder or final reminder |
| N3 | Lead invites an alternate contact | Invitee | Join [Camp] in the container app |
| N4 | Request submitted with a collection person who has no account (D3) | Collection person | What the role involves, create your account, add the app to your phone, how the wifi box works |
| N5 | Coordinator invites a driver | Driver | Create your account. Your runs will appear here |
| N6 | Coordinator opens requests | Leads of approved camps with containers | Requests are open, the deadline, how to request |
| N7 | Request submitted | Lead, alternate contacts, collection person | Reference, containers, preferred slot, price, payment instructions or receipt, what happens next |
| N8 | Payment recorded or confirmed | Lead | Receipt: amount, reference, balance |
| N9 | Coordinator flags a request and notifies | Lead | What's wrong and what to do |
| N10 | 7 days and 2 days before the deadline (**Proposed**) | Leads with drafts, unrequested confirmed containers, or unpaid requests | Reminder to submit or pay |
| N11 | Slot confirmed: matched on notify, accepted, auto-confirmed, or change approved | Lead and collection person | Your slot: [day, time], ERF |
| N12 | Slot offered (different from the request) | Lead | Assigned vs requested, AB's reason, respond by [time], with a button |
| N13 | 12 hours before an offer auto-confirms (**Proposed**) | Lead | Respond now, or it confirms automatically |
| N14 | Offer auto-confirmed | Lead and collection person | Your slot is confirmed. You can still request a change |
| N15 | Change request decided | Lead (plus the new collection person if it changed) | Approved, denied with a reason, or alternative offered |
| N16 | Confirm & notify with the line unassigned | Lead | We're still working on your slot |
| N17 | 2 days before the slot (**Proposed**) | Collection person and lead | Delivery prep: open the app while you have signal so it saves your details. Slot, ERF, wifi box, send "ready" the morning of. The lead's copy also shows whether the collection person has set up their account (K4) |
| N18 | ERF assigned or changed after a request | Lead and collection person | Your drop-off is now ERF [x] |
| N19 | Delivery synced | Lead and collection person | Delivered at [time], confirmed by the driver |
| N20 | Issue raised on the camp's container | Lead | What happened, what AB is doing |
| N21 | Line or slot rescheduled by the coordinator (including weather) | Lead and collection person | New slot and the reason |
| N22 | Coordinator message (single, filtered or all) | Chosen camps | Free text |
| N23 | Post-event: collection scheduled, then returned to storage | Lead | Collection date; back in storage at [location] |
| N24 | Good standing granted or removed | Lead | What changed and what it means for storage |
| N25 | New container flagged by the coordinator | Lead | What needs fixing |
| N26 | Good standing application decided (**Proposed**) | Lead | Approved or declined, with the reason |
