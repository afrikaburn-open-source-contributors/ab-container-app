# 07 — Base44 migration and re-registration

Last year's container app ran on Base44. Its users and containers must come across, so returning camps don't
start from zero. Camps then **claim and confirm** their containers in the new app (D6).

**Principles**
- **No accounts are created on people's behalf.** The import creates *invitations*. People create their own
  account when they claim.
- **Migrate only what's needed:** containers, plus the contact details needed to invite people.
- **Make it repeatable:** dry run first, re-runnable, never duplicates.
- **Raw exports don't live in the shared folder,** and are deleted once the migration is closed (POPI).

---

## 7.1 The Base44 export (received 7 Oct 2026)

Fin has exported all 8 Base44 tables. Their structure, the test records to exclude, and what the 2026 data
shows are documented in [`migration/base44-schema.md`](migration/base44-schema.md).

Still to do:
1. Fin sends the **real** CSV files to the developer directly. They must not go into this shared folder.
2. **Keep the Base44 app running** until the migration is closed. The photos and manifest files are only
   links to Base44's file storage, so they have to be copied across first.
3. AB finance gets the invoice PDFs and the outstanding-balance list before Base44 is switched off (⚠ Q14).

---

## 7.2 What gets migrated

**In scope:** 22 projects, 32 containers, and invitations for each project's lead and alternate contact (44
people). Everything else is either history or left behind.

### Projects → Camp (from `StorageApplication`, excluding test rows)

| New field | Base44 column | Rule |
|---|---|---|
| name | `crew_name` | Trimmed |
| types | `project_types` | `theme_camp` → theme camp · `mutant_vehicle` → mutant vehicle · `art` → artwork · `other` → other |
| status | — | `unclaimed` |
| prefix | — | Left empty. In 2026 the container codes didn't follow the camp's code reliably |
| Base44 reference | `id` | Kept for traceability, then dropped when the migration closes |

### People → Invitations (from `StorageApplication`)

| Invitation | Base44 columns | Rule |
|---|---|---|
| Lead | `lead_email`, `crew_lead_first_name`, `crew_lead_last_name` | Email lower case. Greeted by first name |
| Alternate contact | `alt_contact_email`, `alt_contact_name` | Email lower case. Every real project has one, and it's always a different person |
| Not invited | `mandated_*`, `shared_member_emails`, `alternate_member_emails`, `mandated_member_emails` | **Proposed:** not migrated. The lead can invite people again, and collection persons are chosen each year |
| Not migrated | All phone columns | **Proposed:** collected fresh at sign-up |

### Containers → Container (from `ContainerRegistration`)

| New field | Base44 column | Rule |
|---|---|---|
| code | `project_code` | Upper case, trimmed. Codes that don't follow the usual pattern go to review (4 of them) |
| name | `container_name` | Trimmed |
| camp | `application_id` | → the migrated camp |
| size | `size` | `6m` / `12m` (already clean) |
| current storage | `post_burn_destination` | `quaggafontein` → Quaggafontein, `danis_yard` → Dani's Yard. The coordinator confirms during review |
| good standing | — | Off, until the coordinator sets it (⚠ Q16) |
| years active, last used | `dropped_off_at` | Delivered → 1, 2026. Not delivered → 0, none |
| photos | `photo_exterior_url_1`–`4`, `photo_interior_url`, `photo_code_url` | Exteriors 1–4 → side A, side B, door end, back end (in that order). Interior → inside. Code → code close-up. Download the files; convert HEIC to JPEG |
| last year's contents | `manifest_description`, `manifest_document_url` | **Proposed:** stored as the 2026 contents and used to prefill 2027 (⚠ Q12). The file is downloaded |
| history | `dropped_off_at`, `assigned_delivery_date` | One history entry: "2026 · delivered [date]" |
| source / claim / verification | — | `migrated` / `unclaimed` / `verified` (AB handled them in 2026 — **Proposed**) |

### Not migrated
`TransportOrder`, `Invoice`, `DeliverySlot`, `Message` and `GoodStandingApplication` (empty). The 2026 prices in
`Pricing` are only a reference for the coordinator setting up 2027 (⚠ Q13). The import also produces an
**outstanding-balance report** (by project: invoice number, description, amount) for AB finance (⚠ Q14).

---

## 7.3 Import (coordinator → Migration tab)

1. **Upload** the three source files: `StorageApplication`, `ContainerRegistration`, `Invoice` (for the
   balance report).
2. **Exclude test records:** the import comes pre-loaded with the list of test IDs from
   [`base44-schema.md`](migration/base44-schema.md). Anything else that looks like a test (e.g. a name
   containing "test") is flagged for a decision.
3. **Dry-run report:** projects, containers and invitations to be created, plus warnings. Expected warnings for
   this export:
   - 4 container codes that don't follow the usual pattern (`PB01 OR PS01`, `VAG`, `EL01`, `QH01`)
   - 3 containers with no 2026 drop-off record (PFP-1, DD-1, DIS-1): confirm where they are now
   - containers where `pickup_location` was Frans Wiese or ADC Yard but they now sit at Dani's Yard or Quagga:
     shown for information only
   - 7 projects with an outstanding 2026 balance
   Download the report as CSV.
4. **Review:** fix codes, confirm storage locations, set good standing where AB agrees (Q16), merge or exclude
   projects.
5. **Commit:** creates the camps, containers and invitations described in 7.2. Photo and file downloads run in
   the background, with a list of any that failed.
6. **Re-running** updates unclaimed records and never duplicates them. The matching keys are the Base44 IDs,
   then the container code and email.
7. If ⚠ Q8 gives an official project list, match the migrated camps to it during review.

**Acceptance criteria**
- Importing the real export gives: 22 camps, 32 containers, 44 invitations, 0 test records, and the expected
  warnings above.
- Importing the same files twice creates nothing new.
- All 113 photos are copied (or listed as failed), and none of the stored photos point back to Base44.

---

## 7.4 Re-registration emails

- **Who gets it:** each project's 2026 lead and alternate contact, so 44 people across 22 projects. Both
  get the same email. Whoever claims first becomes lead (see 7.5).
- **Send from the Migration tab:** pick all, or a filtered set (e.g. by camp), preview the email, then send.
  Send in batches to protect deliverability.
- Each email has a **personal claim link**: single-use, tied to that email address, expiring after 30 days
  (**Proposed**). It can be re-sent at any time, which issues a fresh link.
- **Reminders** (**Proposed**): automatic at 7 and 14 days if unclaimed, plus a final one 7 days before
  requests open. The coordinator can turn reminders off.
- **Tracking per invitation:** sent · bounced · claimed · reminders sent · last sent. Show totals:
  "[n] of [m] camps claimed".
- **Timing:** send once the app is live and well before requests open. The date is part of ⚠ Q10.

---

## 7.5 Claim and confirm (camp lead)

1. **Open the claim link.** A landing page: "Welcome back, [first name]. Last year you looked after [n]
   containers for [Camp]." The containers are listed.
2. **Create an account, or sign in**, with the same email, which is prefilled. The link proves they own the
   email, so it can be marked verified (**Proposed**). Ask for their phone number at this point, with a
   one-line note on why AB needs it.
3. **Confirm the camp:** "Is this still your camp?"
   - **Yes:** they become its lead. They can correct the camp's display name.
   - **No, someone else runs it now:** they give that person's email if they know it. The invitation is
     passed back to the coordinator to re-send to the new contact. No access is granted.
4. **Check each container:** code, name, size, storage, good standing (read-only) and photos. For each one:
   - **Looks right**
   - **Edit** (same rules as [`04`](04-camp-lead.md) §4.4)
   - **Not ours any more** (sold, retired or transferred), which goes to the coordinator's queue
   - Missing photos can be added here, or later.
5. **Done:** they land on their containers home. Next steps are shown: invite alternate contacts, and confirm
   containers for [year] if the edition is open.

**Rules**
- The claim link only works for the email it was sent to. Signing in with a different email shows "This link
  was sent to [masked email]". They can then **Request access**, which the coordinator approves.
- **Two people from the same camp on record:** the first to claim becomes lead. The second is added as an
  alternate contact when they claim, and the lead is told. The lead can remove them (**Proposed**).
- **One person on record for several camps:** their claim lists every camp, and each is confirmed separately.
- **Unclaimed containers** stay in the registry flagged `unclaimed`. The coordinator can:
  - re-send the invitation
  - redirect it to a new email
  - assign the camp to an existing user
- **Camps that weren't on Base44** just sign up normally and register their containers.
- **Containers can be claimed before the camp's registration is approved** (see [`04`](04-camp-lead.md)
  §4.1).

**Acceptance criteria**
- A claim link opened while signed in as a different user doesn't grant access.
- An expired link shows "This link has expired — we've sent you a new one" (if the invitation is still open).
- After claiming, the lead sees exactly the containers on their invitation, and no others.

---

## 7.6 Data protection

- Raw Base44 exports are kept only by the developer and deleted once the migration is closed.
- Once the migration is closed and AB finance has its invoices and balance report, the Base44 app and its
  files can be switched off. That's AB's decision.
- Phone numbers aren't migrated (**Proposed**).
- Invitations that are never claimed are deleted when the edition closes. Their containers stay in the
  registry with no personal data attached.
- Every email includes a way to say "not me / not involved any more".

---

## 7.7 Email drafts

**Sender (Proposed):** AfrikaBurn Containers, from an AB address. The sending domain needs to be set up with
AB (dev question 6).

### Re-registration (N1)

**Subject:** Your camp's containers are moving to a new app — claim them for [year]

> Hi [first name],
>
> Last year you sorted container transport for **[Camp]** through our booking app. For [year] we're moving to
> a new app that keeps your containers on record from year to year, so you only register them once.
>
> Here's what we brought across:
>
> - [CODE] · [name] · [size] · [storage]
> - [CODE] · [name] · [size] · [storage]
>
> It takes about five minutes to claim them. You'll create your account, check the details, and add any
> missing photos.
>
> **[Claim your containers]**
>
> Once that's done, you're ready for transport requests when they open on [date].
>
> Not looking after [Camp]'s containers any more? Just reply and tell us who is, and we'll send this to them.
>
> This link is just for you and expires on [date].
>
> The AfrikaBurn Container Team

### Reminder (N2)

**Subject:** Reminder: claim [Camp]'s containers before requests open on [date]

> Hi [first name],
>
> [Camp]'s [n] containers are still waiting to be claimed in the new container app. Claim them now so you're
> ready when transport requests open on [date].
>
> **[Claim your containers]**
>
> Not your camp any more? Reply and let us know who to contact.
>
> The AfrikaBurn Container Team

### Final reminder (N2)

**Subject:** Last call: [n] containers still unclaimed for [Camp]

> Hi [first name],
>
> Transport requests open in a week, on [date], and [Camp]'s containers still aren't claimed. Unclaimed
> containers can't be booked for transport.
>
> **[Claim your containers]**
>
> The AfrikaBurn Container Team
