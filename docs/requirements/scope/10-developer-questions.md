# 10 — Questions for the developer

Please answer these, or come back with your view, before starting M1. Where you disagree with something in the
spec, say so. The goal is a build that a volunteer team can keep running.

## Stack and hosting
1. **What stack and hosting do you propose?** Constraints: low monthly cost, small volunteer team to maintain,
   standard relational database, easy to deploy.
2. **Shared login:** ⚠ Q8 may want this app to share sign-in with the Quagga Portal, which uses self-hosted
   Better Auth on Postgres. Is it realistic to keep that option open, or to plug in later? What would it cost
   if we decide later?
3. **Data location:** where will personal data be hosted? Does that raise any POPI concerns we should take to
   AB?

## On-site and offline (the riskiest part)
4. **Installable web app or native app** (e.g. React Native / Expo) for the collection person and driver
   surfaces? Please cover:
   - whether iOS will clear stored data or queued actions
   - background sync support on iOS
   - signature and photo capture
   - staying signed in for 14+ days offline
   - distribution (an app store or not)
   - your recommendation, and a **one-week spike** to prove it before M5
5. **Offline queue and sync:** how will you do it (queued actions, unique IDs, device times, retries, conflict
   handling per [`03`](03-status-rules.md))? How will you test a multi-day offline scenario?
6. **Email:** which provider? Can we send from an AfrikaBurn domain (that needs AB to set up email
   authentication records on their domain)? How will you handle bounces?

## Data and migration
7. **Base44:** the export structure is documented in
   [`migration/base44-schema.md`](migration/base44-schema.md). Can the 113 photos (some HEIC) and the 6
   contents files be downloaded from their Base44 links? Does anything need Base44's API instead? The copy must
   happen before Base44 is switched off.
8. **Photos:** where are they stored, how are they compressed on the device, what are the size limits, and do
   we need thumbnails?

## Features
9. **Auto-assign:** are you happy with the rules in [`05`](05-coordinator.md) §5.4? Anything you'd simplify?
10. **Manifests:** browser print styles, or generated PDFs? (Both must work offline once printed.)
11. **Site map and directions:** is a static map image with the wifi box and ERF grid marked enough for V1, or
    is there a cheap way to plot ERFs on it?
12. **GPS on proof of delivery:** 2026 captured it at drop-off for 23 of 32 containers. Any accuracy or battery
    concerns with capturing it offline?
13. **Condition photos at delivery:** should they be optional (as specced) or required? What's the cost in
    upload size at the gate?
14. **Payments**, if ⚠ Q1 comes back as "gateway": which South African gateway takes foreign cards reliably
    (Yoco, Paystack, Peach, PayFast)? What does handling payment confirmations and reconciliation involve?

## Plan
15. **Estimates** for each milestone (M1–M6 in the [README](README.md)). Given the build-week date (⚠ Q10),
    what would you cut or defer first if time gets tight?
16. Anything in this spec that looks over-engineered for a volunteer project?
