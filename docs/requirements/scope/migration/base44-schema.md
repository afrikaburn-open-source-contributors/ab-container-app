# What's in the Base44 export

Fin exported the 2026 Base44 app on 7 Oct 2026: 8 tables (entities) as CSV. This file describes their structure
and what the data tells us about 2026. It contains **no personal data**. The real files go to the developer
directly and must not be put in this shared folder.

## At a glance

| | 2026 |
|---|---|
| Projects (camps, mutant vehicles, artworks) | **22 real**, plus 4 test or duplicate applications to exclude |
| Containers | **32** (25 × 6 m, 7 × 12 m) |
| Delivered with a driver record | 29 of 32 (PFP-1, DD-1 and DIS-1 have no drop-off record) |
| Where they went after the event | 23 to Quaggafontein, 9 to Dani's Yard |
| Where they were picked up from | 19 Quaggafontein, 10 Frans Wiese, 3 ADC Yard |
| People on record | 53 unique email addresses across the 22 projects (no one on more than one project) |
| Money received (excluding tests) | R 290 820 across 25 paid invoices |
| Money outstanding | **R 50 288** across 9 invoices for 7 projects, mostly unpaid return legs (⚠ Q14) |
| Build week | Mon 20 – Fri 24 April 2026. Slots of 1.5 h from 08:00 to 18:30 (7 a day), 2 convoys |

## Tables

### StorageApplication (26 rows): one per project per year → **Camp + invitations**
A project's application for container services. It holds the project and its people.

| Column(s) | Meaning | Migrate to |
|---|---|---|
| `id` | Application ID. Containers, orders and invoices point to it via `application_id` | Import key |
| `crew_name` | Project name (some have trailing spaces) | Camp name (trimmed) |
| `project_types` | JSON list: `theme_camp`, `mutant_vehicle`, `art`, `other` | Camp types |
| `crew_lead_first_name`, `crew_lead_last_name`, `lead_email` | The lead | Invitation as lead |
| `alt_contact_name`, `alt_contact_email` | The alternate contact | Invitation as alternate contact |
| `lead_phone`, `alt_contact_phone`, `lead_whatsapp`, `mandated_phone` | Phones. 34 of 54 have a leading `'` (an export artefact); 21 of 54 are not South African numbers | **Not migrated** (Proposed) |
| `mandated_first_name`, `mandated_last_name`, `mandated_email` | 2026's "mandated person" (collection person). Filled for only 2 projects | Not migrated. Collection persons are per year |
| `shared_member_emails`, `alternate_member_emails`, `mandated_member_emails` | JSON lists of extra people with access | Not migrated (Proposed). The lead can invite them again |
| `*_invite_code`, `mandated_invite_sent_at` | Base44 invite mechanics | Ignore |
| `container_6m_count`, `container_12m_count` | Declared counts. Only Mad Hatters differs (declared 4, registered 3) | Ignore. Use the registered containers |
| `terms_accepted`, `declarations_confirmed` | Ticked by every project | Ignore (see Q17) |
| `status` | `pending` for all rows. Not meaningful | Ignore |
| `years_participating`, `earth_number`, `current_location`, `post_burn_destination` | Empty or 0 everywhere | Ignore |
| `account_owner_email`, `created_by`, `created_by_id` | Who created the record. Usually the lead (19 of 22) | Used only to resolve a missing lead email |

### ContainerRegistration (32 rows): one per container per year → **Container** (+ 2026 history)
In Base44, the container record and its 2026 booking were the same row.

| Column(s) | Meaning | Migrate to |
|---|---|---|
| `id` | Container ID in Base44 | Import key |
| `application_id` | → StorageApplication | Owning camp |
| `project_code` | The painted code. Messy: `PB01 OR PS01 `, `VAG`, `EL01`, `QH01` don't follow the `ABC-1` pattern, and the code prefix often differs from the camp's placement code | Container code, after review |
| `container_name` | Name | Container name |
| `size` | `6m` / `12m` | Size |
| `pickup_location` | Where 2026's journey started: `quaggafontein`, `frans`, `adc_yard` | History only |
| `storage_location`, `post_burn_destination` | Identical in all 32 rows: where it went after the event (`quaggafontein`, `danis_yard`) | **Current storage** (the coordinator confirms during review) |
| `photo_exterior_url_1`…`_4`, `photo_interior_url`, `photo_code_url` | Public Base44 file links. 113 images in total (jpg/jpeg/png, **5 HEIC**). Some containers have none | Photos: exteriors 1–4 → the four side slots in order, interior → inside, code → code close-up. Copy the files; don't keep the links |
| `manifest_description`, `manifest_document_url` | Contents list (text, 28 of 32) and/or an uploaded file (xlsx/docx/pdf, 6 of 32) | **Proposed:** keep as "last year's contents" to prefill 2027 (Q12) |
| `manifest_ai_analysis` | JSON from an AI check that scored manifests for vagueness (9 rows) | Ignore |
| `dropped_off_at`, `picked_up_at`, `picked_up_by_driver`, `dropped_off_by_driver` | 2026 delivery record | History: "Delivered [date] 2026". Sets years active = 1 and last used = 2026 |
| `dropoff_signature_url`, `dropoff_signature_name` | Signature **image only for 2 containers**. A typed name for 24 (often just "Owner") | Ignore. Shows why D4 requires a photo or a real signature |
| `dropoff_gps_lat/lng` | GPS at drop-off (23 of 32) | Ignore. Shows GPS capture works (dev question 12) |
| `collector_ready`, `collector_ready_at`, `collector_ready_by` | "Ready to receive" signal. Used for 13 of 32 | Ignore (useful as a usage stat) |
| `dropoff_confirmed_by/at/via` | The camp confirmed the delivery afterwards in the app, often days later (13 of 32) | Ignore |
| `assigned_delivery_date/time`, `preferred_delivery_date/time`, `assigned_truck`, `sequence_number`, `delivery_priority` (`tent_setup` · `site_access` · `none`) | 2026 slot request and assignment | History only. The priority values suggest the 2027 list of priority reasons |
| `erf_map_code`, `erf_street_address`, `event_site_street_address` | 2026 placement (e.g. "MHV", "3ish and Binnekring") | Not migrated. Placement is set each year |
| `status` | `arrived` 18, `checked_in` 12, `transport_booked` 1, `registered` 1 | Ignore |
| `transport_payment_status`, `storage_payment_status`, references and amounts | Not reliable. TransportOrder and Invoice are the source of truth | Ignore |
| `terms_accepted`, `declarations_confirmed`, `quaggafontein_acknowledged` | Ticks | Ignore (Q17) |
| `suppliers_code`, `cape_town_address`, `pickup_gps_*`, `gps_*`, `alt_delivery_*`, `pickup_photo_urls`, `dropoff_photo_urls`, `erf_address*` | Empty or unused | Ignore |

### TransportOrder (68 rows): one per container per leg → *not migrated*
Each leg was a separate order with its own price and payment: to the event, from the event, and occasionally a
staging leg to Quaggafontein.

- Columns: `container_id`, `application_id`, `route_from`, `route_to`, `container_size`, `base_price`,
  `admin_fee`, `ab_surcharge`, `payment_fee`, `total_amount`, `payment_status`, `payment_reference`,
  `scheduled_date`, `completed_date`, `status` (`delivered` · `confirmed` · `pending`), `driver_notes`.
- **How 2026 priced a leg:** `base_price` (by size and route) + `admin_fee` (R 500) + `ab_surcharge` (5% of
  the base) + `payment_fee` (3.4% card fee on all of that). Example: 6 m Quaggafontein → site = 3 000 + 500 +
  150 + 124 = **R 3 774**.
- Off-site containers had a **single to-event leg** priced as "[yard] → Event Site". It used the "[yard] →
  Quaggafontein" price; the Quagga → site part wasn't charged again.
- Prices changed mid-season (e.g. Frans → site for 6 m appears at both R 3 000 and R 6 000). The admin fee was
  charged on early return legs and R 0 on later ones.
- Used for: the outstanding-balance report (Q14) and deciding 2027 prices (Q13). Payment `MANUAL-FIX-…`
  references show how much hand reconciliation 2026 needed.

### Invoice (36 rows) → *not migrated* (report only)
One per payment: 27 transport + 9 storage. Columns: `invoice_number` (INV-2026-000nn), `application_id`,
`container_ids`, `transport_order_ids`, `line_items` (JSON), `total_amount`, `status` (`paid` · `pending`),
`paid_at`, `payment_reference`, `pdf_url`.
- **Storage was paid separately** from transport: Dani's Yard R 3 000 (6 m) / R 4 200 (12 m) per year, plus the
  3.4% card fee.
- 9 invoices are still `pending` (R 50 288) → Q14.

### DeliverySlot (40 rows): one per container per slot offer → *history only*
Columns: `container_id`, `transport_order_id`, `scheduled_date`, `scheduled_start_time`/`end_time`, `status`
(`completed` · `assigned` · `cancelled` · `queued`), `slot_option_label` (`primary` · `alternative`),
`alternative_slot_id`, `user_accepted`, `driver_assigned`, `claimed_by_driver`, `claimed_at`,
`claim_released_at`, `completed_at`.
- 2026 **offered a primary and an alternative slot**, and the camp accepted one. That's close to the 2027
  request → offer → accept model (D2).
- **Drivers claimed pickups from a pool** themselves, rather than being assigned to runs.
- Dates are a mix of UTC (`…Z`) and local time without a zone. Treat them carefully if they're ever used.

### Pricing (11 rows) → *reference for 2027 settings*
`route_key`, `label`, `category` (`transport` · `storage`), `price_6m`, `price_12m`, `is_active`. **Prices
depend on container size.**

| Route or storage | 6 m | 12 m |
|---|---|---|
| Quaggafontein → Event Site | R 3 000 | R 4 000 |
| Event Site → Quaggafontein | R 3 000 | R 4 000 |
| Dani's Yard → Quaggafontein | R 4 000 | R 7 000 |
| Quaggafontein → Dani's Yard | R 4 000 | R 7 000 |
| Event Site → Dani's Yard | R 4 000 | R 7 000 |
| Frans Wiese → Quaggafontein | R 6 000 | R 12 000 |
| Cape Town → Quaggafontein | R 16 000 | R 20 000 |
| Event Site → Cape Town | R 16 000 | R 20 000 |
| ADC Yard → Event Site | R 16 000 | R 20 000 |
| Dani's Yard storage (per year) | R 3 000 | R 4 200 |
| Quaggafontein storage | Free | Free |

There's no return route or storage price for Frans Wiese or ADC Yard, and no storage price for Cape Town (Q15).

### Message (104 rows) → *not migrated*
An activity log tied to containers: drivers claiming pickups, drop-offs, "crew marked ready", deliveries
confirmed, and admins moving statuses by hand. Not needed in the new app.

### GoodStandingApplication (0 rows)
The file is empty. 2026 had a way for camps to apply for good standing, but nobody did. So there's **no
good-standing data** to migrate (Q16).

## Test and duplicate records to exclude

| Table | Record | Why |
|---|---|---|
| StorageApplication | `69e1288163e95cf0b91bf996` (an earlier "Mad Hatters Village") | Test duplicate with R 2 test orders. The real application is `69e1372de34b8b35de78a002` |
| StorageApplication | `69e13da2ec4f948f51d3d551` ("Test"), `69e1ed4ddf519ad202f19cac` ("Test"), `69e4d4697f27cef468ffc6cc` (a third "… Test") | Test applications |
| TransportOrder / Invoice / DeliverySlot | Anything linked to the four applications above. Also containers `69e128817cd3f7dc16d39ff2`, `69e1ed4d6c7ddcf14c83ca49`, `69e49764bbbffb202fb7a239`, `69e4d4697e64da69d057e128` and `69e4d9fcbdd9a176b3792348` (test containers that aren't in ContainerRegistration). Invoices INV-2026-00011 and 00027 | Test data |

**Watch out:** invoice INV-2026-00012 (a real project) also lists the test container `69e128817cd3f7dc16d39ff2`
among its containers. Ignore that entry.

## Cleaning rules for the import

1. Trim spaces on every text field. Camp names have trailing spaces.
2. **Codes:** upper case, trimmed. Codes that don't follow the usual pattern (`PB01 OR PS01`, `VAG`, `EL01`,
   `QH01`) go to the review step, where the coordinator confirms the real painted code. Don't change the
   pattern automatically.
3. **Storage:** map `quaggafontein` → Quaggafontein, `danis_yard` → Dani's Yard, `frans` → Frans Wiese,
   `adc_yard` → ADC Yard. Current storage = `post_burn_destination`. Flag PFP-1, DD-1 and DIS-1 (no drop-off
   record) for the coordinator to confirm where they actually are.
4. **Years active / last used:** 1 / 2026 if `dropped_off_at` is set, otherwise 0 / none.
5. **Good standing:** off for every container unless the coordinator sets it during review (Q16).
6. **Photos:** download from Base44 and convert HEIC to JPEG. Do this **before the Base44 app is switched
   off**.
7. **Emails:** lower case and trimmed. One invitation per email.
8. **Phones:** not migrated. If ever needed: strip the leading `'`, keep the country code, and store in
   international format.
