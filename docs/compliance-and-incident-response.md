# Privacy (POPIA) and incident response

| Field                  | Value                                                                  |
| ---------------------- | ---------------------------------------------------------------------- |
| **Category**           | Security                                                               |
| **Doc status**         | Draft                                                                  |
| **Normative language** | RFC 2119 / RFC 8174 applies                                            |
| **Requirement IDs**    | Partial — `PRIV-*`, `ACCESS-*`, `AUDIT-*`                              |
| **Owner / Updated**    | Repo maintainers, 2026-12-13                                           |

_Not legal advice. Have someone with a POPIA mandate review this before real data is
collected, and before relying on it in a real incident._

The rules this app must follow are in [`requirements.md`](requirements/requirements.md)
§Personal data and §Access control. This document lists what personal data the app will
hold, why, who sees it and for how long, and what to do when something goes wrong.

## What the app will hold

"Not stated" in the last column means the requirements don't say yet; it is a question for
the product owners, not a gap to fill with a guess.

| Data | About whom | Why | Who sees it | Kept for |
| --- | --- | --- | --- | --- |
| Name, email | Camp leads and alternate contacts | Accounts, notifications | Their camp's leads; coordinators | Not stated |
| Phone number | Camp leads, alternates, collection persons, drivers | Reaching someone during delivery | The person; their camp's leads; coordinators; for one delivery, its driver and collection person (PRIV-003) | Not stated |
| Name, email of a collection person | Collection persons | Their account (decision 005) | Their camp's leads; coordinators; the driver for that delivery (name only, with the phone) | Not stated |
| Proof-of-delivery photos, signatures and the signer's name (optional) | Collection persons, anyone in frame | Proof of delivery (RULE-004; `02-data-model.md` §ProofOfDelivery) | Coordinators; the camp | **Proposed:** 2 editions (PRIV-008) |
| GPS position at drop-off, where the phone provides it | The driver, indirectly | Proof of delivery (`02-data-model.md` §ProofOfDelivery) | Coordinators | Not stated |
| Container photos and contents lists | Nobody directly, but photos may show people | Identifying containers; contents ([decision 012](requirements/decisions-record/decision-012-accepted-a-contents-list-stays-required-and-vague-lists-are-not-flagged.md)) | The camp; coordinators; drivers on the run | Not stated |
| Invitations | Contacts imported from Base44 | Re-registration (decision 008) | Coordinators | Deleted at edition close if unclaimed (PRIV-007) |
| Raw Base44 export | 2026 contacts | Migration only | Fin and the developer, privately | Deleted when the migration closes (PRIV-006) |

No ID or passport numbers. No card details, ever.

## Lawful basis (to confirm)

Most of this data is needed to deliver the service a camp asks for, which points to
POPIA s11(1)(b) (necessary to carry out an agreement with the data subject) rather than
consent. Data about people other than the person who signs up (alternate contacts,
collection persons and drivers) needs a basis too. Confirm both with someone with a POPIA mandate, and
record the outcome as a decision record.

## Third parties

- **The container transport contractor** (drivers) sees, for its own runs only, the ERF, container details, and the collection person's name and phone for each delivery (ACCESS-004, PRIV-003; `06-on-site.md` §6.3).
- **Base44** still holds the 2026 data and files until its app is switched off after the migration (decision 008). Switching it off, and confirming the data is deleted, is part of closing the migration.
- The hosting and email providers `ENG-001` chooses will process data on the operator's behalf. Where personal data is hosted is developer question 3 in the pack.

## Breach notification — POPIA s22

- **Trigger:** reasonable grounds to believe an unauthorised person accessed or
  acquired personal information. There is **no materiality threshold**: one record is
  enough.
- **Who:** the Information Regulator **and** each affected person, unless they cannot
  be identified.
- **When:** as soon as reasonably possible after discovery. POPIA does not set a
  72-hour clock (that is GDPR).
- **How:** the Regulator's official Security Compromise notification form.

## Accountability

POPIA applies to volunteer and non-profit projects in full. Before real data is
collected, the responsible party (AfrikaBurn, or whoever operates the app) needs a
record of processing (each field, its purpose, basis, retention and who it is shared
with), an Information Officer registered with the Information Regulator, and a
published privacy notice. The app's own notice is required by the requirements; the
rest is outside this repository.

## Incident runbooks

### Personal data, a raw export or a secret was committed to this repository

The repository is public, so treat it as published.

1. **Contain:** for a secret, rotate it at once. For personal data, remove the file in a
   new commit straight away, then plan the history rewrite.
2. **Rewrite history** to remove it from every commit, and ask GitHub Support to purge
   cached views and pull-request references. Forks and clones made in the meantime keep
   their copy: assume it is out.
3. **Assess under s22** (above). A raw export of real people's details is a notifiable
   compromise.
4. **Record it**: what, when, who was affected, what was done. Not in a public issue.

### Suspected unauthorised access to the app (once deployed)

1. Contain: revoke the sessions and credentials involved; disable the affected path if
   needed.
2. Scope: which data, which people, from the audit log.
3. Notify per s22.
4. Fix with a regression test, and record what happened.

### A device with offline data is lost

A driver's or collection person's phone holds the delivery details and phone numbers for its runs, plus any queued photos and signatures. Revoke that device's session as soon as the loss is known, so it cannot sync. The data on the phone is only as safe as the phone's lock. Queued actions that never synced are lost: re-enter them from the printed manifest as coordinator overrides. How long data stays on a device, and whether it is encrypted there, is part of `ENG-001`.

The data on the lost phone is personal information that may now be in someone else's hands:
**assess it under s22** (above), the same as any other compromise.
