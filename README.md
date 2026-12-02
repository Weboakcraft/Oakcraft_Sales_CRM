# LEVQORA Sales CRM Software

Enquiry → Quotation → Order → Dispatch pipeline for OakCraft. Single-file web app
(`index.html`) + Pro-forma Quotation Builder (`quotation-builder.html`), data in a
Google Sheet through an Apps Script backend, plus an Android app (`android/`).

## LEVQORA v96 — Orders Excel includes the Dispatch orders (build 2026.12.02.1)
- The **Orders** download now holds every order — Confirmed, In Production, Ready **and**
  Dispatched, Delivered, Cancelled — in the Orders column format (19 columns). A status or
  salesperson picked in the Orders filter, or a date range, still narrows the file.
- The **Dispatch** download is unchanged (10 dispatch columns).
- The Orders list on screen is unchanged (only Confirmed / In Production / Ready).
- Tests: `crm_test/test_export.py`.

## LEVQORA v95 — Qualified row buttons no longer overlap (build 2026.11.30.6)
- The theme sizes `.row-actions` buttons for 30 px icons. In Qualified the text buttons
  "Open" and "Details", with "View Details" between them, spilled over each other and
  past the table edge. They are now laid out as View Details on top, Open + Details
  below, each sized to its label (`css/levqora-ui.css`). Display only — no data or logic changed.
- Tests: `crm_test/test_qualified.py` (no overlap / clipping, all three buttons work, nothing written).

## LEVQORA v94 — original theme back, AI Dashboard for every user (build 2026.11.30.5)
- **Theme:** the Blue & White theme from v90 is removed; the CRM uses its original colours,
  sidebar, buttons, tables and light/dark mode again (`index.html`). `css/levqora-ui.css` now
  only styles the new components (status cards, AI strips, lead cards, View Details, compact lists).
- **AI Dashboard** (was "Informatics Analytics"): same screen, new name in the menu and heading.
  Admins see the whole company; every other user sees analytics built on the server only from
  their own records (`CodeGs_AiUser.gs`, same `_scope` rule as the rest of the CRM).
- Loading is now robust: 90 s timeout, one automatic retry on a network / server hiccup,
  readable error + "Try again" instead of a white page, and cached numbers are cleared when a
  different user logs in on the same device.
- Tests: `crm_test/test_ai_dash.py` (admin + sales user, retry, error path, theme colours).

## LEVQORA v92 — compact 5-field cards; everything else in View Details (build 2026.11.30.3)

New: `levqora-compact.js`. No backend change (uses `lead_history` / `ai_lead_review` from v91).

- **Meta, IndiaMART, Enquiries, GeM** show only *Enquiry ID · Enquiry date · Source · Customer · Phone* (+ View Details). **Orders** show only *Date · Order ID · Customer · Salesperson · Status* (View Details = the order detail window).
- The original table stays in the page (hidden), so filters, search, date range, paging, sorting (Sort dropdown), bulk select (card checkbox / Select all) and every row action work exactly as before. Nothing is saved by this layer.
- **View Details (leads)** has the row's own actions (status, assigned to, edit, delete — they run the normal code, remark prompt included) and four tabs: *Enquiry details* (every stored field), *Activity timeline*, *Remarks* (every remark / note with date and exact time, newest first), *AI lead review*.
- Switch off on one device: `localStorage.setItem('lqc_off','1')` and reload.

## LEVQORA v91 — lead sections: premium cards, lead AI, View Details timeline, AI lead review (build 2026.11.30.2)

New: `levqora-leads.js`, `apps-script/CodeGs_LeadActivity.gs` (bottom of the Apps Script file list; backend Version 63, rollback Version 62).

- **Every change is recorded on the server.** Each web-app save of an Enquiry, Meta / GeM or IndiaMART lead is compared with the stored record and one `activity` row is written per changed field (status, follow-up date, note / remark, owner, qty, product, value, qualification…) with the server time and the logged-in user. Append-only; the stale-write guard's decision is respected; bulk uploads skip per-lead "created" lines; at most 60 rows per save, written 10 at a time. The "before" snapshot is taken outside the save lock.
- **View Details** replaces the ⏱ icon (and is added to GeM / Enquiry rows): full time-stamped timeline grouped by day, remarks highlighted, who did what, plus facts (first response, follow-ups, missed / late follow-ups, days since last activity). Loaded from the server (`lead_history`) so changes from every device appear. Only users who can see the lead in the CRM get its history (`_scope`).
- **AI lead review** (`ai_lead_review`): mistakes, missed / late follow-ups, missed opportunities, what to do differently, could it have converted, recommendations, next best action — from the lead's real history; facts are computed first, AI writes only from them. Cached per lead until the history changes.
- **Lead sections** (Enquiries, Qualified, Follow-ups, IndiaMART, Meta, GeM): status cards with icon, share of leads and bar; an AI strip (new & not contacted, follow-up overdue / today, hot leads, call not picked 2+ times, going cold, qualified without quotation) that opens the matching leads.
- Check: `la_selfTest()` in the editor (read-only).

## LEVQORA v90 — Blue & White theme, Orders/Dispatch by status, premium cards, AI for everyone (build 2026.11.30.1)

New files: `css/levqora-ui.css` (design system), `levqora-ui.js` (logic), `apps-script/CodeGs_AiAssist.gs`, `apps-script/CodeGs_AiUser.gs` (both at the **bottom** of the Apps Script file list). Deployed as backend Version 62 (rollback: Version 61).

- **Theme.** Professional blue & white; dark mode is a deep navy blue. One set of tokens for colours, type, spacing, buttons, navigation, tables, chips and modals.
- **Orders = Confirmed / In Production / Ready.** **Dispatch = Dispatched / Delivered / Cancelled.** A cancelled order without a dispatch record appears in Dispatch as a read-only row (View order) — no dispatch record is created for it. Cards, sidebar badges, filters and Excel export follow the same split. A save that happens while a list is filtered keeps every hidden record (guard in `levqora-ui.js`).
- **Cards.** New status cards for Orders and Dispatch (count, value, share bar, late / past-ETA tags) and every other KPI card in the CRM gets the same design.
- **LEVQORA AI (all users).** Order risk and delay prediction from your own past delivery times, AI insight strips on Orders and Dispatch (click = filter), *My Day* on the Dashboard, lead score + next best action in the enquiry form, AI Assist in the order detail with WhatsApp / e-mail drafts (Gemini via `ai_assist`, template fallback, never sent automatically, 40 AI calls per user per day).
- **Informatics Analytics for every user.** Administrators keep the company view. Everyone else gets a personal dashboard built on the server from `_scope(collection, rows, user)` — the same access rule as the CRM — so no user can see another user's records, counts or AI answers. Settings / API key / batch analysis / customer e-mail stay admin-only. Check with `aiu_selfTest()` in the editor (read-only).
- **Android app** now also packs `ai-analytics.js`, `cust-search.js`, `levqora-ui.js` and `css/` (the first two were missing before, so the app had no Informatics Analytics or searchable customer picker).

## Searchable customer dropdown (v82, build 2026.11.11.5)

`cust-search.js` — every customer dropdown (New Order, New Enquiry) now opens a panel with a search box on top and the customer list below. Search matches company name, contact person, city and phone. Customers who already have orders are listed first. The underlying `<select>` is unchanged, so saving works as before.

## Informatics Analytics — advanced phases 1-5 + customer e-mail (v81, build 2026.11.11.3)

New backend file `apps-script/CodeGs_AiAdvanced.gs` (place it last, after CodeGs_AiCore.gs and CodeGs_AiGemini.gs). Read-only on CRM data.

- **Action List** — lead score (0-100), daily call list per salesperson, duplicate buyers (same phone), suggested owner for unassigned leads.
- **Quotations** — win estimate per open quotation, expected pipeline value, margin / discount flags, AI follow-up drafts.
- **Orders & Dispatch** — real order-to-dispatch time by product type, orders predicted to be late, where delays sit, tracking gaps.
- **Collections** — unpaid dispatched / delivered orders ranked, ageing buckets, AI reminder drafts.
- **Marketing** — Meta campaign and ad results, cost per lead / order from the monthly ad spend typed in Settings, loss reasons classified from remarks.
- **Customers** — top customers, repeat-due, dormant, cross-sell category pairs.
- **Weekly Review** — AI-written review (also every Monday 9 am), rule-based anomalies, coaching notes, data-quality card.
- **Ask AI** — sees all of the above, remembers the last 3 questions, looks up a named customer / lead.
- **Order form** — a new order needs a Linked Lead, a Linked Quotation, or "Direct order".
- **Automatic customer e-mail** — OFF by default (Settings). One e-mail per order per chosen status, only to customers with a saved e-mail; logged in `AI_Email_Log`. Drafts for WhatsApp are never sent automatically.

Install: paste the three `CodeGs_Ai*.gs` files, save, Deploy > Manage deployments > New version. No new trigger is needed.

## Informatics Analytics + AI (v80, build 2026.11.11.1)

Naya menu **Informatics Analytics** (Dashboard ke neeche) — sirf Administrator / Owner ko dikhta hai, server par bhi admin-only.

- **Kya dikhata hai:** Overview KPIs, Leads / Quotations / Orders ki category list (Untouched, Follow-up Overdue, Inactive, Hot, Expired, Delayed, At Risk, Payment Pending…), Source wise aur Salesperson wise performance, Alerts, Change Log, Forecast (run-rate), Ask AI, Settings.
- **Kaise banta hai:** categories aur alerts seedhe rules se bante hain (bina AI ke). Gemini sirf 3 kaam karta hai — lead ke remarks se intent, roz ki insights, aur Ask AI. AI CRM ka koi data nahi badalta.
- **Live save path ko nahi chhuta:** koi hook nahi. Har 15 minute ka trigger CRM sheets padh kar alag spreadsheet "CRM AI Analytics (Informatics)" me likhta hai (AI_Entity_Master, AI_Event_Log, AI_Snapshot, AI_Analysis, AI_API_Logs, AI_Daily_Summary, AI_Cache).
- **Order form:** "Linked Quotation" aur "Linked Lead" (optional) — order par `quoteId`, `leadRef`, `leadSrc` save hota hai. Link na ho to analytics phone / customer se match karta hai (confidence ke saath dikhata hai).
- **Gemini key:** Settings tab se daali jaati hai, sirf Script Properties (`GEMINI_API_KEY`) me rehti hai — browser, Sheet ya repo me kahin nahi, aur wapas kabhi nahi bheji jaati.

**Files:** `ai-analytics.js` (frontend), `apps-script/CodeGs_AiCore.gs`, `apps-script/CodeGs_AiGemini.gs`.

**Install (ek baar, Apps Script project "Web_Sales_CRM"):**
1. Dono `.gs` files naye script files me paste karein — file list me **sabse neeche** (Core pehle, Gemini uske baad).
2. Editor se `ai_setup` chalayein (permission dein) → `ai_selfTest` → `ai_installTriggers`.
3. Deploy → Manage deployments → Edit → **New version** → Deploy.
4. CRM me Informatics Analytics → Settings → Gemini API key paste karke Save → Test key.

Band karna ho: `ai_removeTriggers` chalayein, ya file ke upar `AI_ON = false`.

## Storage full par bhi save kabhi gum nahi hota (v57, build 2026.11.04.1)

**Bug:** browser storage bhar jaane par `localStorage.setItem` fail hota tha. `store.set` nayi copy `mem` me rakhta tha, par `store.get` / `DB.*` hamesha localStorage ki **purani** copy padhte the — user Save dabata, koi error nahi, screen par purana data wapas, reload par edit / nayi entry gayab. Snapshot, edit journal aur pending queue ke writes bhi chupchaap fail hote the. (Test browser me reproduce kiya: storage 100%, enquiry edit + nayi enquiry → save ke turant baad aur reload ke baad dono gayab.)

**Ilaaj — `lib/oc-store.js` v57** (app ke 192 storage call bina badle):

1. Jagah na ho to pehle doosre apps ke re-loadable cache (pehle jaisa), phir CRM ki wo keys jo sheet se dobara ban jaati hain — `oc_srvSnap`, `oc_leadSnap`, `activity`, `oc_gpMasters` — disk se hata kar sirf memory me (sabse badi pehle). Asli data (orders, leads, enquiries, pending queue, edit journal) ko jagah milti hai. Agle load par ye apne aap wapas bante hain.
2. Phir bhi na likha jaaye to value **memory overlay** me: `getItem` wahi lautaata hai, isliye save turant dikhta hai aur Sheet sync usi taaza copy se chalta hai. Error throw nahi hota.
3. Asli data sirf memory me ho to neeche **laal patti** + tab band / reload par browser ka *Leave site?* sawaal. Har 20 sec (ya patti par click) disk par dobara likhne ki koshish; ho jaaye to patti hari ho kar hat jaati hai.

Console: `ocStorageReport()` ab "memory only" keys bhi dikhata hai · `__ocStore.flush()` · `__ocStore.unsaved()`.

Pakka ilaaj (agla kadam): CRM data localStorage (~5 MB, weboakcraft.github.io ke saare apps ke saath share) se IndexedDB (GBs) me.

## Stale-write guard — purani copy naya data overwrite nahi karegi (22-10-2026)

**Kyun:** ek hi login kai devices par khula hai. 22-10 10:32 par ek purane khule tab ne apni
purani copy se saari 1481 Meta leads save kar di aur 142 leads ke status wapas New / purane ho
gaye (`apps-script/StatusRestore_20261022.gs` se wapas kiye). Client ke guard purane tab par
nahi chalte (wo purana code chalata hai), isliye pehra ab **server par** hai.

**File:** `apps-script/CodeGs_StaleGuard.gs` (Web_Sales_CRM me sabse neeche), web app Version 54.

- Sirf web app ke `save` / `saveMany` par, collections: metaLeads, indiamartLeads, enquiries,
  quotations, orders, dispatch, customers. Apps Script ke apne imports par asar nahi.
- Aate record ka `updatedAt` sheet wale record se purana ho (aur content alag ho) -> **nahi
  likha jaata**; poora record "CRM Stale Write Log (blocked old-copy saves)" spreadsheet me
  darj hota hai (property `SG_LOG_SS_ID`).
- Content bilkul wahi ho -> likha hi nahi jaata (bekaar `updatedAt` badalna band).
- Naya record ya asli edit (naye time ke saath) -> pehle jaisa likha jaata hai.
- Jawab me `staleBlocked` / `unchanged` ginti aati hai.
- Jaanch: `sg_status`, `sg_selfTest` (14 PASS). Band karna: `SG_ON = false` + New version deploy.

**Zaroori:** Apps Script ki file list ka kram (order) mat badliye — wrappers isi kram par chalte
hain: Code, FMS_Sheet, MetaSheet, LeadNotify, AssignNotify, MetaAutoSync, IndiamartAutoSync,
FastMode, LockLight, CodeGs_LeadCoordinator, MetaAutoSyncV2, StatusRestore_20261022,
CodeGs_StaleGuard. ("Sort A-Z" button mat dabaiye.)

## Meta import V2 — Lead ID se sync (21-10-2026)

Meta leads ab `apps-script/MetaAutoSyncV2.gs` se CRM me aati hain (trigger `mas2Tick`, har minute). Purana `metaAutoSyncTick` trigger hata diya gaya; `MetaAutoSync.gs` file project me padi hai par chalti nahi.

- **Pehchaan = Meta Lead ID** (`Combined` tab ka `id`, jaise `l:2303706027082689`), row number nahi. Source sheet sirf padhi jaati hai — column H ab nahi likha jaata.
- **Salesperson** = usi lead ki apni source row ka `assigned_to`, lead pehli baar dikhte hi, jaisa likha hai waisa; owner email sirf exact naam match se (CRM users). Naam CRM user nahi hai to lead phir bhi aati hai, owner khaali, ledger me note.
- **Sync tracking = ledger** — alag chhoti file *Meta Lead Sync Ledger (CRM import)*, tab `MetaSync_Ledger`, har Lead ID ki ek row (status, CRM id, salesperson, phone, time, note). Ledger me jo ID hai wo dobara import nahi hoti, row kahin bhi khisak jaaye. Status: `BASELINE` (cutover se pehle ki 1,608 leads — kabhi import/badli nahi jaayengi), `IMPORTED`, `IMPORTED_CHECK_FAILED`, `ALREADY_IN_CRM`, `SKIPPED_REPEAT_PHONE`, `SKIPPED_NO_VALID_PHONE`.
- Ek hi Lead ID source me do baar (Sheet4 connector) → ek baar, **pehli copy** se; note me dono copies. Purane phone wali nayi Lead ID → import nahi (pehle jaisa niyam).
- Likhne ke baad CRM record wapas padh kar salesperson / owner / naam / phone / time / platform / city source se milaaye jaate hain; farak ho to `IMPORTED_CHECK_FAILED`.
- CRM record ke fields wahi jo pehle (koi naya column nahi). Lock sirf nayi Lead ID hone par.
- Dhyan: `Combined!S619` ka formula salesperson ko **row position** se ghumata hai (Amira → Mayank → Ujala). Rows khisakne par source me purani leads ka naam badal jaata hai — CRM me nahi badalta (import ke waqt ka naam pakka). Source me bhi naam pakka chahiye to assignment Lead ID se karna hoga (source sheet ka badlaav).
- Functions: `mas2_status`, `mas2_preview`, `mas2_runNow`, `mas2_selfTest`, `mas2_e2eTest`, `mas2_install`, `mas2_uninstall`.

## Run

* **Web:** host the repo root on any static host (GitHub Pages works) and open `index.html`.
  Everything (Chart.js, SheetJS, jsPDF) is bundled under `lib/`, so it also works offline
  once loaded; the Google Sheet is still the source of truth.
* **Android:** install the APK from the latest GitHub Release (built automatically by
  `.github/workflows/android-apk.yml`) or build it yourself — see [`android/README.md`](android/README.md).
* **Backend:** Apps Script web app URL is set in `index.html` (`CLOUD.url`) and
  `quotation-builder.html` (`GAS_URL`). `apps-script/MetaSheet.gs` mirrors Meta leads to a sheet tab.

## Modules

Dashboard (KPIs, charts, incentive dashboards) · Enquiries · Qualified (System Master /
Quotation Sent / Won / Lost) · Pipeline board (drag & drop) · IndiaMART (sheet view + bulk upload)
· Meta Leads (sheet view + bulk upload) · Quotations (in-CRM form + PDF builder) · Orders
(multi-product, GST billing, edit quota, WhatsApp update) · Dispatch (courier / tracking / ETA)
· Customers · Products (bulk upload) · Admin Panel (users, permissions, form builder, API settings).

## Roles & permissions

Administrator / Owner see everything. Sales Manager sees all orders. Sales Executive / User
see only their own records. **Permissions saved in Admin Panel → Permissions are enforced**
(view / create / edit / delete per section); defaults come from the role
(Sales Executive: no delete, no add/edit of Customers & Products masters — inline customer
add from an enquiry/order form still works).

## GP live sync + negative GP par PDF band (v78)

**Live sync.** Google Sheet khud push nahi kar sakti, isliye `gp-bridge.js` har **30 sec** GP sheet (bootstrap) se poochhta hai — sirf jab tab dikh raha ho aur GP wala hissa screen par ho (Quotation Builder hamesha; CRM me order form ka GP panel). Tab / window par wapas aate hi turant bhi. Data sach me badla ho tabhi `ocgp:updated` event aata hai: builder me GP panel, card ka Total GP Cost / GP % / summary turant, aur dropdown wale card tab dobara bante hain jab user kisi field me type na kar raha ho (focus nahi jaata). CRM ka order GP panel bhi isi event se. Ek tab ne naya data laaya to baaki khule tab `storage` event se wahi le lete hain. Parts section me "● Live from GP sheet · synced hh:mm:ss" (sheet na mile to laal "not reachable … retrying"). Sheet ki har cheez (cost, naye model / parts, standard parts, Product Fix Cost, target GP, approval) isi raaste aati hai. Interval: `LIVE_MS`. Sheet / Google fail kare (21-10-2026 ko ek baar 503 aaya tha) to retry dheere hota hai — 30s → 1m → 2m → 4m → 5m — aur ek safal sync par wapas 30s (v78.1).

**PDF rok.** Quotation ka GP minus ho — koi costed line ghate me (discount ke baad net rate < Total GP Cost) ya poori quotation ka GP minus — to PDF **kisi ko nahi** (Owner / Administrator ko bhi): Download PDF (naya, edit, view), view mode ka PDF preview, Print button aur Ctrl+P band; browser menu se print kiya to page par sirf "PDF blocked" chhapta hai. Button grey, click par laal toast me wajah (kaunsi line, GP %). Rate / discount / parts theek karte hi apne aap khul jaata hai. Cost master abhi load ho raha ho to download 8 sec tak intezaar karke jaanchta hai; GP code ki apni galti kabhi PDF nahi rokti. Save ka purana niyam (ocGPGate, admin 25 sec me dobara daba kar save kar sakta hai) waisa hi hai — par aisi quotation ka PDF phir bhi nahi milta. Code: `ocGPPdfBlocked()` / `ocGPPdfCheck()` in `gp-quotation.js`; `?v=7`.

## Total GP Cost + GP %, cost jaldi taaza (v77)

**Bug:** M_Products me "01 Black" ka cost (col D = 2,830) bhara, par CRM ₹ 0 dikhata raha. Mapping sahi tha — sheet ka bootstrap 2830 hi bhejta tha. Wajah: cost master browser me **6 ghante** cache rehta tha (`oc_gpMasters`), isliye sheet ka naya cost 6 ghante tak nahi aata tha. Ab: Quotation Builder khulte hi cost master hamesha sheet se taaza load hota hai (cache sirf turant dikhane ke liye; data badla ho tabhi card dobara banta hai), aur cache 15 min ka. "Cost refresh" button pehle jaisa.

**Total GP Cost:** Product Fix Cost ke right me naya box — card par dikh rahe saare amounts (Armrest + Seat mechanism + Base + Wheels + Product Fix Cost, per piece) ka jod. Neeche **GP %** = (List price ex-GST − Total GP Cost) ÷ List price × 100: profit hara, aur jab Total GP Cost List price se zyada ho to minus % laal me "— LOSS" ke saath. List price khaali ho to "enter List price for GP %". Price / qty type karte hi box, GP % aur neeche ki Cost/pc line turant badalti hai (card dobara nahi banta, isliye input ka focus nahi hilta). Code: `cardTotals()` / `refreshCards()` in `gp-quotation.js`; `?v=6`.

## Product Fix Cost = M_Products column D (v76)

GP section ka **Product Fix Cost** ab GP sheet ke **M_Products** tab se aata hai: chuna hua model ka naam **column B (Model Name)** se milaaya jaata hai aur cost **column D** se (bootstrap JSON me `listPrice`). Model chunte hi apne aap lagta hai, neeche ₹ rate (0 ho to "rate is 0 in the sheet"); dropdown me saare M_Products naam unke col D ke saath, chaho to doosra chuno. Cost/pc aur GP me judta hai — Orders ka GP bhi isi model cost se. M_Components ki "Chair Fix" rows ab nahi padhi jaati. Column D ab List price me apne aap nahi bharta (pehle bharta tha). Code: `fixRate()` / `partsFor('fix')` in `gp-bridge.js`; `?v=5`.

## Quotation GP — part dropdowns fix + Product Fix Cost (v75)

**Bug:** Quotation Builder ke product card me "Parts & cost (for GP)" ke Armrest aur Seat mechanism dropdown khaali the. Wajah: GP sheet (M_Components) me Type ka naam "Armrest" / "Seat mechanism" hai hi nahi — armrest **Handle** aur seat mechanism **Plate** (aur "SYNKRO 3 LOCK SEAT SLIDER PLATE") naam se hain, aur `gp-bridge.js` exact Type milaata tha.

**Ilaaj (`gp-bridge.js`):** har part milte-julte Type naamon se pehchaana jaata hai (`PART_MATCH` / `partKeyOf()`): Armrest = armrest · arm · handle; Seat mechanism = seat · mech · plate · synchro / synkro; Base = base; Wheels = wheel · castor; Chair Fix = chair fix · fixing · fitting. Ek hi naam do Type me ho to dropdown me ek baar. Sheet me kuch badalna zaroori nahi.

**Product Fix Cost** (v75.1 me naam "Chair Fix Cost" se badla — sirf label): parts ke neeche paanchva dropdown, baaki jaisa hi — options sheet ke M_Components me **Type = `Chair Fix`** wali rows se, neeche rate. Cost/pc aur GP me judta hai (`lib/gp-engine.js` me `cChairFix`; na ho to 0, purana maths same) aur quotation ke GP snapshot me `parts.fix`. Sheet me abhi aisi row nahi hai to dropdown "— none in GP sheet —" dikhata hai. Script tags `?v=3`.

## Status me "Call Not Pick" (v74, build 2026.10.20.1)

Enquiries · IndiaMART · Meta · Gem ke Status dropdown me ab teen option: **Qualified / Not Qualified / Call Not Pick** (helper `ocQnqOptions` -- teesra option apne aap). Leads par code `CALL_NOT_PICK`, Enquiry stage `'Call Not Pick'`. Baaki statuses jaisa hi: remark popup zaroori, Activity Log, response timer rukta hai, rang peela (`ocToneOf` -> warn). IndiaMART / Meta / Gem me apna KPI card + filter, Pipeline board me naya column (`PIPE_STAGES`), Meta stages (`META_STAGES`), dashboard mapping (`IM_STAGE`), Meta bulk "Set lead_status", Gem form. Qualified section me nahi jaati.

Lead Coordinator bhi Call Not Pick kar sakti hai (frontend `isQnq` + backend `lc_qnq_`). **Backend zaroori:** `apps-script/CodeGs_LeadCoordinator.gs` (v74) Apps Script me purani file ki jagah paste → Deploy → New version. Iske bina coordinator ka Call Not Pick server par ruk jaata hai.

## Lead Coordinator — saari leads dikhti hain (v73, build 2026.10.15.1)

Coordinator (oakcraftcoordinator@gmail.com) ko ab Enquiries · IndiaMART · Meta · Gem me **saare salespersons ki saari leads** dikhti hain — har status ki, aur assign karne ke baad bhi. List ke upar teen filter: **Sabhi leads / Assign baaki (New)** (default Sabhi leads — v73.1, build 2026.10.15.2; chunaav `oc_coordMode2` me yaad rehta hai), **salesperson** (— Unassigned — bhi) aur **status**. Sidebar badge ab bhi sirf "assign baaki" ginta hai.

Badalna pehle jaisa sirf un leads par jo New / Created hain aur coordinator ne abhi assign nahi ki (`coordAt` khaali) — inpar Status dropdown + Assign. Baaki har lead **sirf dekhne ke liye**: status chip, aur Assign ki jagah "✓ Assigned" / "View only". `canTouch()` coordinator ke liye ab `ocCoordCanAct()` (pehle ki stored copy par `ocCoordVisible`) lautaata hai; nayi enquiry (Add Enquiry) pehle jaisi chalti hai.

Backend (`apps-script/CodeGs_LeadCoordinator.gs` v73): `LC_SEE_ALL = true` — `_scope` teeno collections ki saari rows bhejta hai; `_route` ab `coordAt` wali (coordinator ki assign ki hui) lead par likhna bhi rokta hai. Purana (sirf New) wapas: `LC_SEE_ALL = false` + New version deploy.

## Lead Coordinator — Add Enquiry (v72, build 2026.10.13.4)

Coordinator ki Enquiries list me **Add Enquiry** button — wahi purana New Enquiry form. Salesperson
dropdown = form ke naam + saare lead lene wale salesperson (`ocLeadRoster`), upar
"— Select salesperson —" (field required hai, isliye chunna zaroori). Save par enquiry **usi
salesperson ki** (`owner` = uska email, `coordAt` lag jaata hai) — coordinator ki list se seedha
salesperson ke paas. Customer dropdown me saare customers (coordinator ko ab poori customer list
padhne ki ijazat); form ke andar naya customer bhi bana sakti hai — wo customer bhi salesperson ke
naam ho jaata hai (`handoffCustomer`), taaki salesperson ko mobile / address dikhe. Purani enquiry
kholna / edit / delete ab bhi band (`openEnqModal(id)` / `saveEnq(id)` rukte hain).
Backend (`CodeGs_LeadCoordinator.gs` v72): coordinator ko poori `customers` list; nayi enquiry
(New / Qualified / Not Qualified) bana sakti hai; naya customer bana sakti hai aur sirf apna banaya
customer badal sakti hai; customers delete band.

## Enquiries — Mobile column (v71, build 2026.10.13.3)

Enquiry record me number hota hi nahi — wo customer master (`customers.phone`) me hai. Enquiries
table me ab **Customer ke baad "Mobile"** column (click = call): pehle `custId` se customer ka phone,
warna server ka hint `_cPhone`, warna customer ke **naam** se (sirf jab us naam ka ek hi customer ho).
Global search mobile number se bhi dhoondhta hai. Helper: `ocEnqPhone(e)` / `ocEnqPhoneCell(e)`.
Jis enquiry par customer hi nahi hai (na custId, na naam) wahan "—".
Lead Coordinator ko customers nahi milte, isliye backend (`CodeGs_LeadCoordinator.gs`, v71) uski
enquiries ke saath `_cPhone` / `_cContact` bhejta hai (custId ya unique naam se) — ye sirf dikhane ke
liye hai, uske save par strip ho jaata hai, sheet me nahi likha jaata.

## Lead Coordinator — Status column (v70, build 2026.10.13.2)

Coordinator ki list me ab **Status** column bhi hai — wahi Qualified / Not Qualified dropdown jo
sab ke paas hai (v52), wahi remark modal (Qualified par Customer Type + Purchase Quantity), wahi
Activity Log / response timer. Coordinator ka status badalte hi record par `coordStatusAt` +
`coordStatusBy` lagta hai, isliye lead (ab New nahi hone ke bawajood) **assign hone tak** uski list
me rehti hai — pehle status, phir Assign; assign (`coordAt`) hote hi list se hat jaati hai.
Bina naam wali IndiaMART / Meta / Gem lead par bhi status badal sakti hai ("pehle apne naam karo"
wala rule coordinator par nahi lagta) — status badalne se lead kabhi coordinator ke naam nahi hoti.
Backend (`CodeGs_LeadCoordinator.gs`): status sirf New / Created / Qualified / Not Qualified;
coordinator ne badla to server bhi `coordStatusAt` likhta hai.

## Lead Coordinator (v69, build 2026.10.13.1)

**Kaun:** `oakcraftcoordinator@gmail.com` (`OC_COORDINATORS` in `index.html`, `LC_EMAILS` in
`apps-script/CodeGs_LeadCoordinator.gs`) — ya koi bhi user jiska role **Lead Coordinator** ho
(Admin Panel → Add User → Role me naya option). Admin par koi asar nahi.

**Kya dikhta hai:** sidebar me sirf **Enquiries · IndiaMART · Meta · Gem**. Har section me sirf
New / Created leads (Enquiries `stage = New`; IndiaMART / Meta / Gem `lead_status = CREATED`) —
saare salespersons ki. Dashboard, Qualified, Orders, Quotations, Tracking, Masters, Admin — sab chhupe;
koi bhi doosra section khole to Enquiries par aa jaata hai.

**Kya kar sakti hai:** har lead ke saamne **Assign to** dropdown (wahi salesperson jo leads uthate
hain — `ocLeadRoster`) + **Assign**. Assign = server par seedha `saveMany` (jawab check hota hai),
phir local copy, Activity Log (`Assigned by Lead Coordinator`) aur IndiaMART / Meta / Gem par
10-min response timer naye salesperson ke liye. Record par `coordAt` + `coordBy` likh diya jaata
hai — isi se lead coordinator ki list se hat jaati hai aur uske baad sirf wahi salesperson dekhta
hai. Status badalna, edit, delete, naya record — sab band (UI me bhi, aur `ML/IM/GEM.*`,
`openEnqModal`, `delRow` waghaira bulaane par bhi).

**Backend (zaroori):** `apps-script/CodeGs_LeadCoordinator.gs` ko Apps Script project me sabse
neeche nayi file ki tarah paste → `checkLeadCoordinator` Run → **Deploy → New version**.
Ye `_scope` (sirf New/Created + bina `coordAt`), `_seesAll` (assign "skipped" na ho) aur `_route`
(delete / naya record / status badalna / ab-New-nahi wali lead — sab mana) ko lapet-ta hai.
Bina iske coordinator ko server se ek bhi lead nahi milti. Band karna: `LC_ON = false` + deploy.

## Orders Excel — fixed 15 columns (v68, build 2026.10.08.6)

Orders section ka "Excel" ab sirf ye columns, isi order me: Date, Order ID, Customer, Product, Qty, Salesperson, Billing Amount, Freight Amount, Total Amount, Full Amount, Pending Balance Amount, Advance Payment Amt, Number of Boxes, Box Amount (without GST), Status. Billing Amount = order form ka field (khaali ho to amount + 18% GST). Status card / dropdown, salesperson aur date-range filters pehle jaise lagte hain. List badalni ho to `OC_ORDER_EXPORT_COLS` (v68 block).

## Order PDF + Gem Bulk Upload (v67, build 2026.10.08.5)

**Order detail → "PDF".** "WhatsApp Update" ke right me. Dabate hi `Order-<ID>-Products.pdf` download: har product ki badi image (66 mm), product naam + Specification, Qty (+ total). Price / customer nahi. Drive images `lh3.googleusercontent.com/d/<id>` se aati hain (CORS). jsPDF `lib/jspdf.umd.min.js` se lazy load (fallback cdnjs).

**"Edit PDF"** — sirf `pc2oakcraft@gmail.com` (aur Administrator). Image / Specification / Qty PDF ke liye badal sakti hain. Badlaav order ke `pdfSheet` field me (`{items:[{image,spec,qty}], by, byName, at}`); order ke products, billing qty aur amount nahi badalte. Nayi image backend `_driveify` Drive par daal deta hai (Code.gs ka generic deep walk) — Apps Script me koi badlaav nahi. Editor list: `OC_PDF_EDITORS`.

**Gem → "Bulk Upload"** — sirf `mis@oakcraft.in` (`BULK_USERS`). Pehle format dikhta hai + "Download Template (.xlsx)" (sheets: Gem Leads, Salespersons, Instructions). Columns: Customer Name*, Contact Number*, Total Qty*, Salesperson (naam ya email, khaali = Unassigned). File chunte hi preview: galat rows (phone < 10 digit, qty, anjaan salesperson) aur duplicate phone (CRM me ya file me) skip. Max 500 rows. Leads `metaLeads` me `platform:'gem'`, status New, `bulk:1`.

## Orders + Dispatch status cards (v66, build 2026.10.08.3)

**Orders.** Upar Meta jaise clickable cards: Total Orders (Orders + Dispatch dono milakar, saare orders — build 2026.10.08.4), Confirmed, In Production, Ready, Dispatched ↗, Delivered ↗, Cancelled. Card dabao = table usi status par (All Status dropdown bhi badal jaata hai, isliye Excel export bhi wahi). Wahi card dobara = filter hat jaata hai. Dispatched / Delivered orders Dispatch section me rehte hain, isliye un cards se Dispatch section khulta hai, usi status ke filter ke saath. Ginti me salesperson, date range aur search lagte hain.

**Dispatch.** Cards: Total Dispatch, Dispatched, Delivered (aur koi order kisi aur status par ho to wo bhi). Status = dispatch row ke ORDER ka status; order na mile to Delivered → Delivered, baaki → Dispatched. Card table aur Excel export dono filter karta hai; delivery-status dropdown (Packed / Shipped …) saath me bhi chalta hai aur export par bhi lagta hai. Sidebar se Dispatch kholo to card filter saaf rehta hai.

## Gem section + export = chuna hua filter (v64/v65, build 2026.10.08.2)

**Export filter (v64).** Excel ab wahi nikaalta hai jo upar chuna hai:
Orders (Status + Employee), Enquiries (Stage + Salesperson), Quotations (naye filter: Salesperson + Status — table aur export dono).
Meta / IndiaMART / Qualified / Gem ke export pehle se chune hue filter maante hain. Kuch na chuna ho to export pehle jaisa (sab rows).
File ke naam me filter likha aata hai (jaise `OakCraft-orders-2026-10-08-UJALA-RAJPUT.xlsx`).

**Meta Leads → "Meta", naya section "Gem" (v65).** Sidebar me Meta ke theek neeche.
Form: Enquiry ID (auto, `GEM-XXXXXX`) · Source (Gem) · Enquiry Timestamp (salesperson assign hote hi apne aap) · Customer Name · Contact Number · Total Qty · Status (Qualified / Not Qualified) · Salesperson (CRM ke salesperson; non-admin ki banayi lead uske apne naam par).
Data alag collection me nahi — `metaLeads` me `platform = gem`, `source = Gem`. Isliye server badle bina Meta ke saare niyam lagte hain: owner / pool security, status ka remark popup (Qualified par Customer Type), Qualified section, Follow-ups, response timer, Activity Log, Sheet sync, permissions (Gem = Meta Leads ki permission).
Meta section, uska badge aur export Gem leads ko nahi ginte; Qualified / Follow-ups me source "Gem" dikhta hai; dashboard me source "Gem".
Dhyan: MetaAutoSync phone number se duplicate rokta hai — jis number ki Gem lead hai, usi number ki Meta lead auto-import me "duplicate" maani jayegi.

## Dashboard — Salesperson-wise Payments (v59, build 2026.10.07.3)

Orders & Payments cards ke theek neeche ek table: har salesperson ki **Total Sale Value · Total Received · Total Pending** (naam ke neeche orders ki ginti), sabse zyada pending upar, aakhri line me Total. Wahi order list aur wahi hisaab jo upar ke cards ka (`ocPayStats`) — period filter, user scope, Admin ke test orders bahar, Cancelled bahar. Salesperson = order ka `salesperson` field (khaali ho to owner ka naam). Dashboard har sync par data badalte hi dobara banta hai, isliye table live rehta hai. Console: `ocPayBySales(DB.orders())`.

## Quotation Fast Mode (v58, build 2026.10.07.2)

Problem: Download PDF pehle quotation ko poori tarah (photos ke saath) Sheet par save karta tha aur jawab aane tak PDF nahi banti thi. Apps Script us waqt CRM ke har khule tab ki `getAll` (~3 MB, ~15 sec, har 25 sec) se bhi ladta tha — isliye save me minute lag jaate the.

Ab (`quotation-builder.html`):

1. Server se pakka number (atomic `nextQuoteNo`, ~1–2 sec) — numbering pehle jaisi surakshit.
2. Record ki copy `oc_qb_outbox` me, phir **PDF turant** (download ~2–5 sec).
3. Sheet par save **peeche** chalta hai — neeche-daayein chip: *Saving… / ✓ saved (Ns) / ⚠ retrying*.
4. Fail / timeout par apne aap dobara: 10s, 30s, 1m, 2m, phir har 5m — wahi id, isliye upsert, duplicate nahi. Chip dabane par turant retry.
5. Builder band ho jaaye to agli baar builder khulte hi, ya CRM (`index.html`, har 60 sec) wahi record bhej deta hai — sirf usi login ke records.
6. Font (Roboto) page khulte hi pehle se load (`PDFV.warm()`).

CRM ka auto-sync 25 sec se **60 sec** kiya (tab par wapas aate hi refresh pehle jaisa turant) — Apps Script par load ~60% kam.

Console: `ocOutbox()` (builder — kya baaki hai), `ocQbOutboxFlush()` (CRM), `__ocPdfLog` (har step ka time).

## Dashboard — Orders & Payments (v57, build 2026.10.07.1)

Dashboard ke upar wale 5 card ke neeche ek nayi line, 6 card:

| Card | Ginti |
|---|---|
| Total Orders | orders ki ginti |
| Total Order Value | order form ka **Total Amount** (Billing incl. GST + Freight + Box); khaali ho to amount × 1.18 |
| Advance Received | **Advance Payment Amt** ka jod |
| Full / Balance Received | **Full Amount** ka jod |
| Total Amount Received | Advance + Full |
| Total Pending Amount | har order ka Total − Advance − Full (0 se kam nahi) ka jod |

Cancelled orders kisi card me nahi gine jaate. Wahi list jo baaki dashboard use karta hai — period filter (Day / Week / Month / range), user scope (salesperson ko sirf apne orders) aur Administrator ke test orders bahar (v44). Fields Form Builder ke label se pehchaane jaate hain (`ocPayFieldIds()`), id se nahi. Console: `ocPayStats(DB.orders())`.

## Browser storage full — ab compressed (v56, build 2026.10.03.1)

**Bug (03-10-2026):** neeche toast *"Browser storage is full — indiamartLeads: new data cannot be saved."* Orders list 30/09/2026 par atak gayi, IndiaMART refresh nahi hota tha.

**Wajah:** Chrome ek origin (`weboakcraft.github.io`) ko ~5 million characters ka localStorage deta hai — aur ye jagah is origin par chalne wale **saare** apps milkar baant-te hain. Admin browser me 100% bhar chuka tha:

| Kya | Jagah |
|---|---|
| `oc_srvSnap` + `oc_leadSnap` (poore data ki doosri copy, v7/v32 change-detection ke liye) | ~4.0 MB |
| CRM data (activity, indiamartLeads, metaLeads, quotations, orders, customers, enquiries …) | ~4.5 MB |
| Doosre apps ke cache (`occ:get*`, `oc.c.get*`, `kms-cache-v1`, `oak.run.*`) | ~1.5 MB |

Jagah na hone par v34 merge sheet ka naya data likh hi nahi paata tha (QuotaExceeded) — isliye naye orders / leads dikhte hi nahi the.

**Ilaaj — `lib/oc-store.js`** (index.html aur quotation-builder.html me sabse pehli script):

- CRM ki badi keys localStorage me **LZ-String (UTF-16) se compressed** likhi jaati hain — asli data par ~8x chhoti (live admin browser: 4.3M → 0.56M chars).
- Layer `Storage.prototype.getItem / setItem` ke andar hai, isliye app ka baaki code bina badle chalta hai — `getItem` hamesha asli JSON lautaata hai. Purani (uncompressed) value bhi padhi jaati hai, aur app khulte hi ek baar apne aap compressed ban jaati hai.
- Compress hone wali keys: `orders, enquiries, quotations, dispatch, activity, indiamartLeads, metaLeads, oc_srvSnap, oc_leadSnap, oc_leadSeen, oc_seenIds, oc_editJournal, oc_orderStamps, __ocPend_*`. `customers` / `products` jaan-boojh kar nahi (isi origin ke doosre tools unhe seedha padh sakte hain).
- Wahi value dobara likhi jaaye to kuch nahi hota (sync har 25 sec snapshot likhta hai — CPU bachta hai).
- Phir bhi jagah na bache to sirf doosre apps ke API-response cache (`occ:get*`, `oc.c.get*`, `kms-cache-v1`) hata kar dobara likha jaata hai. CRM ka data kabhi nahi hatta.
- Console: `ocStorageReport()` — kitni jagah bhari hai, kaun si key kitni badi, compressed hai ya nahi.

Deploy ke baad har browser me CRM ek baar reload karna kaafi hai (purane khule tab me "Update available" banner aata hai).

## Meta Leads — Enquiry ID column (v55, build 2026.09.30.1)

Backend sheet ke `metaLeads` tab me har lead ka `id` (jaise `ML-KM04PJ`) hi uska **Enquiry ID** hai. Meta Leads table me ye pehle dikhta hi nahi tha; ab `#` ke turant baad **Enquiry ID** column hai (click karke sort bhi hota hai).

* Search box me Enquiry ID se bhi dhoondh sakte hain.
* **Export** me pehla column `enquiry_id`. Bulk Upload column ke naam se milata hai, isliye export ki file dobara upload karne me koi dikkat nahi.
* Edit form ke title me bhi Enquiry ID dikhta hai.
* Column table ke andar hi bana hai, isliye baad me lagne wala Timer column pehle ki tarah `lead_status` se theek pehle aata hai.

## Sync ke dauran kiya gaya edit kabhi gum nahi hota (v54)

**Bug:** Google Sheet sync (har 25 sec ka auto-sync, tab par wapas aana, app khulna) chal raha ho aur usi beech koi Save kare, to update gaayab ho jaata tha — user ko wahi kaam 2-3 baar karna padta tha.

**Wajah:** `getAll` ka jawab aane me 3-10 sec lagte hain. Jawab Save se *pehle* ki sheet se banta hai, aur base `CLOUD.pull` use seedha localStorage par likh deta tha — naya edit device se mit jaata tha. Uske baad v7 ka snapshot isi purani copy se banta tha, isliye agar us edit ka push fail hua tha to wo dobara kabhi nahi jaata tha. Enquiries / Quotations / Orders / Dispatch / Customers / Products par koi merge tha hi nahi (v32/v48 sirf leads ke liye tha, aur timestamp par chalta tha).

**Ilaaj — edit journal** (`index.html` section 46, build `2026.09.29.1`), saare sections par (Enquiries, Quotations, Orders, Dispatch, Customers, Products, Meta Leads, IndiaMART):

- Har Save par sirf **badle hue fields** `oc_editJournal` me likhe jaate hain, aur record par `syncRev` stamp lagta hai (sheet me ek naya `syncRev` column ban sakta hai — wo isi ke liye hai).
- Jab tak sheet us stamp / un fields ke saath record wapas nahi bhejti, koi bhi purani copy local par likhi jaaye to user ke fields uske upar dobara lag jaate hain. Sirf wahi fields — baaki fields sheet se hi aate hain.
- Sheet par us record ka koi *naya* version ho (doosre user ne baad me badla), to sheet jeet-ti hai — uska kaam overwrite nahi hota.
- Sheet ne edit confirm nahi kiya to wahi rows apne aap dobara jaati hain (20s · 1m · 5m · 20m). Page reload / app band hone par bhi journal bachta hai.
- 45 sec se zyada koi edit sheet tak na pahunche to neeche-baayein **"⟳ N changes waiting for the Sheet"** chip; click = turant dobara bhejo.

Console: `ocEditJournal()` (kya pending hai) · `ocEditJournalResend()` · `ocEditJournalClear()`.

## Orders

* **Products are limited to 2 edits.** Re-opening a submitted order lets a user change only
  **item image, quantity and rate** (`productEditCount` on the order); adding/removing a product
  or changing name, type or specification stays blocked, and after the second saved change the
  Products section locks permanently.
* **The whole form can be edited 7 times.** `editCount` now really increments on each saved
  edit (it never did: the old check looked for `#o-items` being gone, but `closeModal()` only
  hides the modal, so the counter stayed at 0 and no order ever locked). A save blocked by
  validation does not count. At 7/7 the order shows a *Locked* chip, *Edit Order* disappears
  and the form refuses to open; the **Status** button, stage advance, WhatsApp and admin
  delete still work. Counting starts from now — no existing order is locked retroactively.
* **Dispatched orders leave the Orders list.** As soon as an order's status becomes
  `Dispatched` (via the stage button or the order form) a dispatch record is created
  automatically and the order shows only in **Dispatch** — the Orders list keeps
  Confirmed / In Production / Ready / Cancelled. Reports, exports, dashboards and incentives
  still count every order.

* **Product Category** — every product row has a searchable category dropdown right after
  Order Type (27 fixed categories; typing something new offers *Use "…" as a new category*).
  It is required for new products, saved on the order (`items[].category`), shown in the order
  detail table, included in the Orders Excel export (one column after *Product Type*, listing
  each distinct category on the order), and locked together with the rest of the product row
  on an existing order.
* **Permissions apply inside the order too.** *Edit Order*, *Status* and *Advance to …* are
  hidden in the order detail for anyone without Orders → edit, and `advanceOrder` refuses the
  stage change as well; *Close* and *WhatsApp Update* stay available so the order can still be
  read.

## Mandatory fields — nothing incomplete gets saved

Every form now refuses to submit while a required field is empty. What counts as
required is exactly what is already marked in **Admin Panel → Form Builder** (or the `*`
on the form) — no field was made mandatory or optional by this change.

* **Enquiry, Order, Customer, Product** forms read their required list straight from the
  Form Builder, so changing a question there changes the rule with no code edit.
* **Dispatch, Quotation, the inline "+ New customer" box, Add/Edit User, the Form
  Builder's own question editor, Change password and Login** validate their own fields.
* **Quotation Builder** requires the representative's name and number, the client company
  name, and a model name, qty and price on every product line.
* On failure the field gets a red border and a "…bharna zaroori hai" line under it, a
  summary bar at the top of the form lists everything missing, and the page scrolls to and
  focuses the first one. The marks disappear as each field is filled.
* **Skipped, on purpose:** read-only and auto-calculated fields (Total Amount, Pending
  Balance, the auto Enquiry Id), fields hidden by the form's own logic (Box Amount when
  there are no boxes, Full Payment before dispatch), and checkboxes. `0` counts as filled,
  so Freight Amount 0 is accepted.
* **New records vs edits:** file/proof questions (Tax Invoice, Proforma, payment proofs)
  are not demanded while an order is being *created* — they do not exist yet — but they are
  required when that order is edited later. Every other required field applies from the start.

### Server side

The Apps Script backend enforces the same list (`_reqMissing` in `Code.gs`, deployed as
version 30), so a record that skips the UI is refused too. It reads the same Form Builder
config, so the two never drift. Two deliberate limits keep existing data safe: a record
that is unchanged, or that was *already* incomplete before this change, still syncs
normally — the server only rejects a **new** incomplete record, or an edit that empties a
field which had a value. Rejected records come back as `rejected:[{id,missing}]` and the
app shows a toast instead of losing the save silently; any internal error in the validator
passes the record through, so sync can never be blocked by the check itself.

## Pagination

Every table shows **20 rows per page** by default with a footer bar: rows-per-page
(20 / 50 / 100 / 200, remembered in `oc_rowsPerPage` and shared by all sections),
`Showing a–b of n`, Previous / Next and `Page x of y`. Tables with 20 rows or fewer show no
pager. Filters and search re-paginate from page 1; nothing about the underlying data,
exports or totals changes.

## Per-user data access

Scope is normally "admin sees everything, everyone else sees their own records", with one
role elevation (`FULL_DATA_ROLES` — Sales Manager sees all Orders). A named user can now be
given a whole section as well, via `FULL_DATA_USERS`, which exists in **both**
`index.html` (what the UI shows) and the Apps Script `Code.gs` (what the server sends) —
both must list the address or the data never reaches that user. Currently:
`{ quotations: ['accounts@oakcraft.in'] }` — Arun Mourya sees every quotation. Other Sales
Managers are unaffected.

## Order status — the Status button

The order detail view has **Status** next to *Edit Order* / *Delete Order*. It opens a picker
with every stage (Confirmed, In Production, Ready, Dispatched, Delivered, Cancelled) and sets
the chosen one directly — no need to click *Advance* through each stage. It follows the rules
already in place:

* visible only to users with **Orders → edit** permission, and only on their own records
  (admins and Sales Managers see all orders as before);
* works on a **locked** order (7/7 edits used) — a status change is not an edit and never
  touches the form or product edit quotas;
* choosing **Cancelled** requires the same remarks as the form (below);
* **Dispatched / Delivered** create the dispatch record and move the order to Dispatch,
  Delivered also marks the dispatch row delivered;
* moving an order **back out of Dispatch** removes the dispatch row that was auto-created for
  it while it was still empty; a row where courier or tracking was filled in is kept.

Both lists and both sidebar badges refresh immediately after the change.

## Cancelling an order

Choosing status **Cancelled** reveals a required *Cancellation Remarks* box right under the
status field; the order cannot be saved until a reason is entered. The reason is stored on
the order (`cancelRemarks`, plus `cancelledBy` / `cancelledAt`), shown in the order detail
view, and pre-filled when the order is reopened. Other statuses save exactly as before.

## Sidebar badges

Each badge counts exactly what its section lists — same scope, same filters — and is
recalculated from the live data on every save, status change, dispatch move, sync and view
change. In particular the Orders badge excludes orders that have moved to Dispatch, and the
Dispatch badge counts every dispatch row (Delivered included), matching the two lists.

## Navigation

The app remembers the open section (`oc_lastView`) and returns to it after a refresh instead
of jumping to the Dashboard; a section the user may not see falls back to the Dashboard as
before. Background sync (every 25 s) now repaints only when the Sheet data really changed.

## Qualified — every qualified lead in one place

**Enquiries / Leads** is now just **Enquiries**, and a **Qualified** section sits right under it.
Any lead from **Enquiries, IndiaMART or Meta Leads** whose status becomes `Qualified` shows up
there automatically — it stays visible in its own section as well, nothing is moved away or
hidden.

The section has the four subsections the sales flow needs, and each one is simply a status:

| Subsection | Enquiry stage | IndiaMART / Meta `lead_status` |
|---|---|---|
| System Master | `System Master` | `SYSTEM_MASTER` |
| Quotation Sent | `Quoted` | `QUOTATION_SENT` (legacy `PROPOSAL` counts here too) |
| Won | `Won` | `WON` |
| Lost | `Lost` | `LOST` |

Changing a lead's status to one of those four moves it into that subsection and into its count,
straight away, wherever the change is made (the lead's own section or the Qualified list). The
status dropdown inside Qualified writes through the section's existing code — `ocMoveEnq` /
`ML.setStatus` / `IM.setStatus` — so the mandatory remark, the permissions, the owner check and
the audit history all behave exactly as before. A fifth card, *Qualified (pending)*, holds leads
that are qualified but have not moved on yet.

`System Master` is a new enquiry stage (between *Qualified* and *Quoted*); it is added to the
stage dropdowns, the stage filter and the pipeline board. `Quoted` and `Quotation Sent` are the
same step — an enquiry keeps writing `Quoted` (the quotation flow depends on it) and the
Qualified section labels it *Quotation Sent*. A lead is listed under *Won* / *Lost* only if it
really passed through `Qualified` (`qualifiedAt` is stamped the first time it is seen qualified),
so a deal that went straight from *New* to *Lost* never appears here.

## IndiaMART

IndiaMART enquiries get their own section, built like Meta Leads: a sheet-style table
(`query_time · buyer · mobile · city/state · product · status · assigned to`), search, status and
owner filters, inline status and assignment, per-status KPI cards, Excel export, a one-click
**→ Enq** that creates a CRM enquiry, and **Bulk Upload** for an IndiaMART export — drop the
`.xlsx` / `.csv` in or paste the rows; the column names are matched automatically (Sender Name,
Sender Mobile, Product, Assigned Salesperson, Status …) and duplicate mobiles / e-mails are
skipped. Leads can also be added by hand.

Data lives in the `indiamartLeads` collection, which the Apps Script backend creates as its own
tab in the backend sheet the first time a lead is pushed — nothing has to be prepared there by
hand. Permissions (`indiamart`) and the sidebar badge work like every other section, and the
same per-user scoping applies: a Sales Executive sees only the leads assigned to them.

## IndiaMART ab Performance & Delay Tracking me bhi

Dashboard ka **Performance & Delay Tracking** card sirf Enquiries aur Orders
ke khule overdue record ginta tha. Ab IndiaMART bhi ginta hai.

| Jo juda | Kya hua |
|---|---|
| `SLA_DEFAULT.indiamartLeads` | CREATED 24h · CONTACTED 48h · QUALIFIED 48h · SYSTEM_MASTER 72h · QUOTATION_SENT 72h · baaki 48h |
| `CLOSED.indiamartLeads` | WON / LOST band maane jaate hain — inpar SLA nahi chalta |
| `trackRows()` | ab teen section: enquiries · orders · indiamartLeads |
| overdue scan | `['enquiries','orders','indiamartLeads']` |
| SLA editor | IndiaMART ka apna block, har status ka target badla ja sakta hai |
| Activity Log ka filter | `indiamartLeads` bhi chunne layak |
| Naya view | **IndiaMART Tracking** (`imTrack`) — nav me aur perf card ke button me |

Har section ka stage alag field me hota hai, isliye wo teen chhote helper me
aa gaya — `stageOfRec()` / `sinceOfRec()` / `nameOfRec()`:

```
enquiries       stage            stageChangedAt      customer
orders          status           statusChangedAt     customer
indiamartLeads  lead_status      statusUpdatedAt     sender_name
```

"Moves / avg TAT / on-time %" pehle se hi sahi thay — `IM.setStatus` shuru se
`ocLogChange({ coll:'indiamartLeads', field:'status', … })` likhta hai, aur
`perfRows()` activity log se ginta hai chahe collection koi bhi ho. Sirf
**overdue** wala hissa chhoot gaya tha.

Jo lead section me chhupi hai (skip-list) wo yahan bhi nahi aati — wahi rule
jo dashboard par lagta hai, warna teen jagah teen ginti dikhtin.

**Meta Leads aur Dispatch ab bhi bahar hain:** dono ka SLA config maujood hai
par overdue scan me nahi hain. Jodna ho to `perfRows()` ki list me naam aur
`trackRows()` me unka `stageOfRec` mapping daal dijiye.

## Dashboard me IndiaMART bhi ginta hai

Dashboard ki "Total Enquiries" me pehle sirf **Enquiries + Meta Leads** ginte
the — IndiaMART chhoot gaya tha.

Section 22 (v20) pehle se ye kaam karta hai: dashboard render ke **dauran**
`DB.enquiries()` ko lapet kar usme Meta leads bhi daal deta hai (enquiry ki
shakal me). Ab usi bridge me IndiaMART bhi jud gaya —
`window.ocIndiamartAsEnq()`. Ek hi jagah se poora dashboard cover ho jaata
hai: KPI, month-over-month delta, conversion rate, Sales Funnel, Enquiry
Sources chart aur salesperson/state wale chart — sab wahi list padhte hain.

| IndiaMART status | Enquiry stage |
|---|---|
| CREATED | New |
| CONTACTED | Contacted |
| QUALIFIED | Qualified |
| SYSTEM_MASTER | System Master |
| QUOTATION_SENT | Quoted |
| WON / LOST | Won / Lost |

`source` par **IndiaMART** likha jaata hai, isliye Enquiry Sources chart me wo
alag dikhta hai. `owner` waisa ka waisa rehta hai, isliye `scope()` khud tay
karta hai kis user ko kya dikhega. Jo lead section me chhupi hai (skip-list,
jaise Anjali Sharma) wo **dashboard me bhi nahi ginti** — warna ginti aur list
alag-alag ho jaatin.

Ye swap sirf dashboard render ke dauran hota hai (`finally` me wapas). Enquiries
section, uska badge aur exports pehle jaise hi rehte hain.

## Status ka rang — ek hi jagah se

Traffic light: **green = kaam ban gaya**, **red = band ho gaya**,
**yellow = chal raha hai / dhyan chahiye**.

| Status | Rang |
|---|---|
| Qualified · Won | 🟢 green |
| Not Qualified · Lost | 🔴 red |
| Quotation Sent · Unassigned · Contacted | 🟡 yellow |
| System Master | 🟣 purple |
| New | 🔵 blue |

Rang ka faisla **ek hi function** karta hai — `ocToneOf()` / `ocToneClass()` /
`ocToneInk()` (`stageChip` ke upar). **IndiaMART, Enquiries, Meta Leads aur
Qualified — chaaron wahi se rang lete hain**, isliye ek jaisa status kabhi
alag-alag rang ka nahi dikh sakta. Pehle chaaron ki apni alag list thi aur
`Qualified` IndiaMART me teal, Meta me teal, Enquiries me purple dikhta tha.

Naya status aaye to `ocToneOf()` me bas ek `case` jodiye — baaki sab jagah
apne aap lag jayega.

Rang lagta kahan hai:

* **status chip** (read-only row) — chip class
* **status dropdown** (editable row) — text ka rang, `ocToneInk()`
* **KPI card / box** — left border + number ka rang (IndiaMART aur Qualified
  dono me). "Total leads" jaan-boojh kar bina rang ka hai — wo koi status
  nahi hai.

## "Not Qualified" ek poora status hai

Sheet ka column R `Qualified` / `Not Qualified` likhta hai aur
`IndiaMartAutoSync` usi ko `lead_status` bana deta hai (`NOT QUALIFIED`).
Par app ki `STATUSES` list me wo naam tha hi nahi, isliye:

* uska **KPI card banta hi nahi tha** (`STATUSES.filter(...)` me naam nahi),
* row ke status dropdown me wo **option hi nahi** thi, to select galat
  dikhta tha,
* aur ginti mel nahi khaati thi — 287 total, par card sirf 120 New + 65
  Qualified. **102 leads kahin gini hi nahi ja rahi thin.**

Ab `NOT_QUALIFIED` poora status hai — `STATUSES`, `STATUS_LABEL`,
`STATUS_ALIAS` (`NOT QUALIFIED` · `not qualified` · `Unqualified` ·
`Disqualified` sab isi par aate hain) aur uska apna KPI card + filter.

Do jagah khaas dhyan diya:

* **Qualified section me nahi jaati.** `bucketOf()` exact naam milaata hai,
  isliye `NOT_QUALIFIED` khaali lautaata hai — `QUALIFIED` ka substring hone
  ke bawajood wo Qualified me nahi ginti.
* **Dashboard funnel me `Lost` ginti hai, `New` nahi.** `IM_STAGE` me
  `NOT_QUALIFIED → 'Lost'` hai; warna 100+ mari hui leads dashboard me "abhi
  kaam baaki hai" dikhtin.
* **SLA nahi chalta** — `CLOSED.indiamartLeads` me dono shakal (`NOT QUALIFIED`
  space wali, jo sheet likhti hai, aur `NOT_QUALIFIED`) daali hain, kyunki
  `trackRows()` raw `lead_status` padhta hai.

Chip ka rang `c-neutral` rakha hai — `Lost` (laal) se alag dikhna chahiye,
kyunki ye haari hui deal nahi, qualify hi nahi hui.

## Bina naam wali lead sabko, tag lagte hi sirf usi ko

Rule seedha hai:

* Jis lead par **kisi ka naam nahi** hai, wo **poori sales team** ko dikhti
  hai. Har aisi row ke owner column me **dropdown** hota hai — bilkul admin
  jaisa, bas usme **sirf us user ka apna naam** hota hai.
* Jaise hi kisi ne apna tag laga diya, wo lead **baaki sab ki list se hat
  jaati hai** — sirf usi ko dikhti hai (aur admin ko). Isliye do log kabhi ek
  hi lead par kaam nahi karte.

**Tag lagne ka ek hi tareeka (v39):** owner wale **dropdown** me apna naam
chunna. Status badalne se lead ab kisi ki **nahi** hoti — bina naam wali lead
ka status badalne ki koshish par *Pehle "Assigned to" me apna naam lagaiye*
toast aata hai aur kuch nahi badalta (`ownerFirst()` remark gate me; v37 ka
`claimBefore` band hai, `window.OC_CLAIM_ON_STATUS = true` se wapas chalu).
Admin par ye rok nahi.

### Lead ka owner — sheet se CRM tak (v39)

| Soorat | CRM me owner |
|---|---|
| Source sheet (`Indiamart_crm` col H) me naam khaali | khaali → **Unassigned**, poori team ke pool me |
| Sheet me naam jo CRM ka Active sales user hai | wahi user |
| Sheet me naam jo CRM user nahi / admin / Sales Manager | khaali → Unassigned (`Assigned to` bhi khaali, sheet ka naam Logs me) |
| Lead Unassigned aayi, baad me sheet me naam bhara | agle sync (5 min) me wahi naam owner ban jaata hai — **sirf agar tab tak kisi ne CRM me lead nahi uthayi** |
| Kisi ne CRM me pehle utha li, sheet me baad me doosra naam | CRM wala owner rehta hai; Apps Script Logs me `TAKRAAV` line — admin CRM me "Assigned to" badal kar theek kare |
| Admin kisi ko assign kare | owner = **jisko assign kiya** (admin ki id kabhi nahi) |
| Admin Unassigned lead ka status badle / "— Unassigned —" chune | owner khaali hi rehta hai |

Backend (`Code.gs`, deployment **version 40**) bhi yahi lagata hai —
`indiamartLeads` / `metaLeads` par write ke waqt:

```js
var _leadColl = (coll === 'indiamartLeads' || coll === 'metaLeads');
if (_leadColl){
  var _curOwn = cur ? String(_body(cur).owner || '').trim().toLowerCase() : '';
  var _want = String(ob.owner == null ? '' : ob.owner).trim().toLowerCase();
  if (scoped){                       // non-admin
    if (cur) ob.owner = _curOwn || (_want === u.email ? u.email : '');
    else ob.owner = _want || u.email;
    if (!ob.owner) ob.assigned_to = '';
  } else if (ob.owner == null){      // admin: jo bheja wahi, khaali = Unassigned
    ob.owner = _curOwn;
  }
}
else if (scoped) ... // baaki collections pehle jaisi
```

Pehle admin ke save par khaali owner me **admin ki apni id** chali jaati thi
(`ob.owner || u.email`), aur salesperson ke kisi bhi save par khaali lead
uski ho jaati thi. Ab dono nahi hota.

### Owner dropdown — kaun kya dekhta hai

| Kaun | Dropdown me |
|---|---|
| **Admin** | `— Unassigned —` + poora `ocLeadRoster()` — har lead par |
| **Sales person** | `— Unassigned —` + **sirf apna naam** — sirf bina naam wali lead par |
| **Sales person**, doosre ki lead | dropdown nahi, sirf naam likha hua |

`IM.setAssign()` / `ML.setAssign()` server-side jaisa hi check dobara karte
hain: non-admin sirf **apna** email bhej sakta hai aur sirf **khaali** lead
par. Doosre ka email bhejne par kuch nahi badalta aur `Aap sirf apna naam laga
sakte hain.` toast aata hai — yaani dropdown chhed-chhaad se bhi surakshit hai.
History me ye entry `Lead khud uthayi` remark ke saath jaati hai (admin ke
reassign par `Lead reassigned`).

Bulk assign (checkbox wala toolbar dropdown, `selAssign`) pehle jaisa
**sirf admin** ke liye hai.

**Admin aur Sales Manager lead nahi uthate.** Unke status badalne par lead
unke naam **nahi** hoti — yahi galti pehle 558 leads Ankush Goswami ke naam
kar chuki thi. Kaun utha sakta hai, wahi list hai jo assign wale dropdown me
dikhti hai (`ocLeadRoster`).

### Kaun lead utha sakta hai

Wahi log jo assign wale dropdown me dikhte hain (`ocLeadRoster()`): **Active**
user jinka role lead uthata ho aur naam `OC_NO_LEADS` me na ho.

Role ki list `ocIsSalesRole()` me hai aur usme **`User` bhi shaamil hai** —
`user · sales executive · sales exec · salesexecutive · sales`. Isliye jis
salesperson ka role CRM me `User` likha hai (jaise Mayank) wo bhi pool
dekhta hai, owner dropdown me apna naam laga sakta hai aur assign wale
dropdown me aata hai. Administrator aur Sales Manager nahi aate.

### Pool khaali dikhe to — `ocPoolCheck()`

App ka rule sahi hone ke bawajood pool khaali dikh sakta hai, agar **backend
(Code.gs) bina naam wali rows non-admin ko bhejta hi na ho**. Ye app se nahi
pata chalta, isliye console me:

```js
ocPoolCheck()        // salesperson ke login se chalaiye
```

Ye seedha server se poochh kar batata hai: kitni rows aayin, unme **bina naam
ki kitni**, aapke naam ki kitni, doosro ki kitni — aur seedha faisla likh deta
hai ki pool theek hai ya backend rok raha hai. Kuch likhta ya badalta nahi.

Ginti se bhi pakda ja sakta hai: agar salesperson ka **Total = uske apne
statuses ka jod** (jaise `63 = 2 New + 21 Qualified + 40 Not Qualified`) aur
admin ko `Unassigned` me 98 dikh rahe hain, to unme se **ek bhi** us
salesperson tak nahi pahunchi — yaani backend rok raha hai.

### Backend ka patch — `apps-script/CodeGs_PoolUnassigned.gs`

Asli wajah ek read-only probe se nikli thi, jo `Code.gs` ke har global
function ka source padh kar `owner` wala filter dhoondh laayi (file ka kaam ho
chuka, isliye hata di gayi). `Code.gs` ke `_scope()` ka aakhri hissa:

```js
for(var i=0;i<rows.length;i++){ if(_ownerOf(rows[i]) === u.email) out.push(rows[i]); }
```

`_ownerOf()` bina naam wali row par **khaali string** lautaata hai, aur `''`
kisi ke email ke barabar nahi hota — isliye aisi **har** row chhant jaati hai.
Wo kisi ki nahi hai, phir bhi kisi ko nahi milti.

Patch `_scope()` ko lapet deta hai: **sirf `POOL_COLLS`** (`indiamartLeads`,
`metaLeads`) par, aur sirf jab user ko poora data nahi milta, wo un rows ko
wapas jod deta hai jinpar **kisi ka bhi naam nahi**. Jis row par kisi aur ka
naam hai wo pehle ki tarah nahi dikhti — yaani sirf itna badla ki *"jo kisi ki
nahi, wo sabki hai"*.

Lagane ke baad **Deploy → Manage deployments → pencil → Version: "New version"
→ Deploy** zaroori hai (`_scope()` web app ke `doPost` me chalta hai).
Wapas hatana ho to `var POOL_COLLS = [];` kar dijiye.

`checkPoolScope()` naqli data par chala kar dikha deta hai kisko kya milega.

### Tag lagte hi doosre ke CRM se sach me hat jaati hai

Ye sirf dikhne ka rule nahi — **doosre user ke device se lead hatni bhi
chahiye**, warna uske local cache me padi purani (bina naam wali) copy pool
me dikhti rehti hai aur **do log ek hi lead par kaam karte rehte hain**.

v34 ka merge pehle aisa hi kar raha tha: jis row ko privacy ki wajah se
chhoda jaata tha, wo `seenId` me darj hi nahi hoti thi, aur neeche wala
"local me hai par server ne nahi bheji" wala loop use **wapas jod deta tha**.

Ab local copy in dono soorat me hat jaati hai:

* **(a)** server ne row bheji par uspar **kisi aur ka naam** hai
* **(b)** **bina naam wali** lead server ki list me hai hi **nahi** — matlab
  kisi ne utha li (ya hata di gayi)

Isliye ye tab bhi kaam karta hai jab backend doosre logo ki leads bhejta hi
nahi — usse (b) wali soorat ban jaati hai.

**Nahi hataate** jab: row ka push baaki ho (`ocLeadPending()`), row abhi-abhi
bani ho (2 minute ki chhoot — push raaste me ho sakta hai), ya row **hamare
apne naam** par ho (hamara claim abhi push hona baaki hai).

### Ye sirf LEAD wale sections par hai

`window.scope()` non-admin ke liye sirf apne owner wale record rakhta hai
(`o === m`) — bina owner wali row bhi gira deta hai. Wahi rule saare sections
par lagta hai aur use waisa hi rehna chahiye, isliye chhoot **sirf
`indiamartLeads` aur `metaLeads`** ko di gayi hai — yahi do jagah lead
"uthayi" jaati hai. **Enquiries, Orders, Quotations, Customers** — sabka
behaviour bilkul pehle jaisa hai.

v34 ka fetch filter bhi saath me badalna pada, warna bina naam wali row
non-admin ke `localStorage` tak pahunchti hi nahi.

> **Dhyan rahe:** ye sirf app ka rule hai. Backend (Code.gs) apne hisaab se
> bhi rows chhaanta hai. Agar wo non-admin ko bina owner wali row bhejta hi
> nahi, to pool khaali dikhega — us soorat me Code.gs me bhi `!owner ||
> owner === me` karna padega. Live par ek salesperson ke login se check kar
> lijiye.

**Column R (IndiaMART ka status) sirf IndiaMART par hai** — `IMS_STATUS_COL`
aur `status_raw` sirf `IndiaMartAutoSync.gs` me hain, aur wo file sirf
`indiamartLeads` par likhti hai. Meta ya kisi aur section par uska koi asar
nahi.

## KPI card hi sub-section hain (IndiaMART aur Meta Leads)

Upar ke card (Total leads · New · Contacted · Qualified · … · Unassigned) ab
**click karne par filter** lagate hain — sirf usi card ka data table me rehta
hai. **IndiaMART aur Meta Leads, dono me.** Chuna hua card outline se dikhta hai; **usi card par dobara click karne se
filter hat jaata hai**, taaki user kabhi phanse nahi. "Total leads" hamesha sab
wapas le aata hai.

Ek baat dhyan se ki gayi: **ginti hamesha poori list se hoti hai** (`all`), us
list se nahi jispar filter lag chuka hai (`list`). Agar filtered list se ginte
to card par click karte hi baaki saare card `0` ho jaate — aur `STATUSES.filter`
unhe hata deta, yaani wapas jaane ka koi raasta hi na bachta.

Card aur upar wala "All status" / owner dropdown ek hi state par chalte hain
(`window.__imFilt` / `window.__mlFilt`), isliye dono hamesha ek doosre ke saath
rehte hain. Har click par list upar se shuru hoti hai.

**Meta Leads me do aur cheezein badlin:**

* Card ab plain `<div>` nahi, wahi `.kpi` card hain jo IndiaMART me hain —
  rang, border aur click sab ek jaisa (`ML.tab()`).
* Label ab padhne layak hain — `CREATED` ki jagah **New**, `PROPOSAL` ki jagah
  **Proposal**. Wahi list jo IndiaMART use karta hai
  (`window.OC_LEAD_STATUS_LABEL`); jo naam usme na ho uska code khud
  Title Case ho jaata hai.

Meta me ginti nikaalne ka tareeka thoda alag hai: `visibleLeads()` ko
status/owner filter hata kar chalate hain, isliye **date-range, platform aur
search** to lagte hain (ginti wahi dikhti hai jo "Showing: …" keh raha hai) par
card wala filter nahi — warna ek card dabate hi baaki sab `0` ho jaate.

## IndiaMART — sirf 31/08/2026 22:38:08 ke baad ka data (v40)

**Niyam:** IndiaMART me sirf wo leads jinka `query_time` **31/08/2026 22:38:08 ke
baad** ka hai. Pehle ye niyam sirf Apps Script ke *import* (`IMS_START_AFTER`) par
tha — CRM app aur web app (doPost) par nahi. Ab teeno jagah hai.

**25-09-2026 ki jaanch — kya bigda tha:**

| Kya dikha | Asli wajah |
|---|---|
| Backend `indiamartLeads` me 2,648 rows, sahi sirf 301 (green) | 2,073 rows cut-off se pehle ki + 274 green rows ki duplicate copy (same mobile + time, bina `enquiry_no`) |
| `audit` me 10:21 se har 1–2 min `saveMany 2347 records` (mis@oakcraft.in) | Ek browser ki purani cached copy. Uska storage full tha, isliye push "confirm" hona save nahi hota tha aur har 2 min wahi 2347 rows dobara sheet par jaati thin |
| Admin ko 296, list kal 17:48 par atki | Admin browser ka storage full (QuotaExceeded) — server ki 2,648 rows save nahi hui, v34 merge chupchaap `return 0` |
| Users ko 493 / 603 (April–Aug bhi) | Unke browser me jagah thi, to server ka poora purana data dikh gaya — app me cut-off tha hi nahi |
| Dashboard Sept me 1073+ enquiries | Period filter Meta par lagta tha, IndiaMART par nahi |

**App (index.html, build `2026.09.25.1`):**

* `ocImTooOld()` / `OC_IM_START_AFTER` — cut-off se pehle ki lead na list, na KPI,
  na badge, na dashboard, na Qualified; boot par aur har pull ke baad device se hat
  jaati hai (`ocImPruneOld`).
* v34 merge server list ko pehle saaf karta hai: purani rows bahar, aur ek hi
  mobile + time ki do copy ho to `enquiry_no` wali rakhi jaati hai.
* Jo IndiaMART row server par nahi hai aur push baaki nahi — wo device se hat jaati
  hai (pehle kisi ke naam wali row hamesha ke liye rehti thi aur wapas sheet par jaati thi).
* Server list aane se pehle IndiaMART ka koi push nahi; purani / duplicate row kabhi push
  nahi hoti; unka pending + snapshot bhi saaf (`ocLeadForget`) taaki browser ki jagah khaali ho.
* Storage full ho to ab toast + console warning, chupchaap nahi.

**Backend (`apps-script/CodeGs_IndiaMartGuard.gs`):** `_upsertMany` / `_upsert`
par pehra (purani ya nayi-duplicate IndiaMART row likhi hi nahi jaati), `_readAll`
se purani rows bahar, aur ek baar ki safai: `previewIndiaMartCleanup()` →
`cleanIndiaMartLeads()` — backup tab banata hai aur **sirf non-green** purani /
duplicate rows hataata hai. **Green row kabhi nahi hatti.** Kram: file paste →
`checkIndiaMartGuard` → *New version Deploy* → preview → clean.

## Lead Response Timer — summary (v47)

Tracking me naya nav item **Lead Response Timer** (IndiaMART Tracking ke neeche):

* Cards: timer par aayi leads, OK, Very Low, OK %, average response, abhi chal rahe timer
  (time par / late). Bina naam wali New leads "— Unassigned —" row me (sabse neeche).
* **Salesperson-wise** table: Timer leads · OK · Very Low · OK % (≥ 80% hara, 50–79% peela,
  < 50% laal) · Avg / Fastest / Slowest response · abhi chal rahe (time par / late).
* **Har response** ki list (naye pehle, 100 tak): kab, source, lead, salesperson, kitna time,
  OK / Very Low, naya status, status kisne badla, ⏱ history.
* Period: Today / This week / This month / All; source: IndiaMART / Meta; Excel (Summary +
  Responses sheet). Admin ko sab, salesperson ko sirf apna. Har 30 sec taaza.

## New lead response timer — 10 min (v46)

IndiaMART aur Meta Leads me naya **Timer** column (Status se pehle). Sirf **New / CREATED** leads par:

* Lead kisi salesperson ke naam hote hi (admin assign kare, salesperson apna naam lagaye, ya
  sheet / auto-sync naam ke saath laaye) **10 minute ka timer** chalta hai, har second update:
  `⏱ +07:32` (hara = Positive, abhi time hai) → 10 min ke baad `⏱ −03:15` (laal = Negative).
* Status New se aage badalte hi timer rukta hai aur nateeja lead par likha jaata hai:
  10 min ke andar **✓ OK**, baad me **✗ Very Low** (minute ke saath). Record fields:
  `assignedAt · respAt · respMins · respResult (OK / VERY_LOW) · respBy`.
* **History (⏱)** me do line: *Timer start* (kisko assign hui) aur *OK (Positive)* /
  *Very Low (Negative)* — kitne minute, kaunsa status, aur agar status kisi aur ne badla to uska naam.
  Ye `response` line SLA / TAT me nahi ginti.
* Naam badla (reassign) aur lead abhi New hai to naye salesperson ka timer naye sire se.
* **Purani aur bina naam wali New leads par bhi timer** (v47): `assignedAt` na ho to lead
  aane ka waqt (IndiaMART `query_time` / Meta `created_time_ist`, IST) — jaise `⏱ −1h 05m` ya
  `⏱ −2d 4h`, taaki dikhe kitni der se padi hai. Bina naam wali lead ke neeche "unassigned · aane
  se". Koi apna naam lagaye to uska 10 min naye sire se. Limit `LIMIT_MIN = 10`.
* `IndiaMartAutoSync.gs`: naam ke saath aayi nayi lead aur sheet se baad me naam bhara gaya
  ho — dono par `assignedAt` likha jaata hai (Apps Script editor me bhi update kiya gaya).

## Comparison Dashboard (v45)

Dashboard par **Recent Orders ke upar** ek *Comparison* panel:

* **4 tiles** — Sales · This week, Sales · is mahina, Enquiries · This week, Enquiries · is
  mahina. Har tile me % badlaav **aaj tak ki barabar tulna** se (jaise Mon–Fri vs pichhle hafte
  ka Mon–Fri, 1–25 Sept vs 1–25 Aug), aur neeche pichhle period ka poora total.
* **Line chart (Trend)** — roz ka running total, *Week* (Mon–Sun) / *Month* (din 1–31) toggle.
  Sales ₹ left axis, Enquiries right axis; is period solid line, pichhla dashed.
* **Bar chart (Last vs This)** — Week aur Month, Sales (₹, left) aur Enquiries (right), Last vs This.

Sales = orders ki Billing incl. GST (Revenue card jaisa), Cancelled aur Administrator ke orders
bahar. Enquiries = dashboard wali ginti (Enquiries + Meta + IndiaMART). Dono user ke scope se.
Upar ka Period filter is panel par nahi lagta — ye hamesha aaj ke hisaab se chalta hai.
Console: `window.__ocCmpData`.

## Dashboard me Administrator ke orders nahi ginte (v44)

Administrator / Owner ke login se bane orders (jaise Vishu Mittal ke ₹0.01 / ₹0.02 rate wale
test orders — 47 orders, kul ~₹17.5K) Dashboard ki kisi ginti me nahi aate: Revenue, Open
Orders, Pending Dispatch, Revenue Trend, Sales Funnel, Order Status aur sales charts. Unke
dispatch rows bhi bahar. **Orders aur Dispatch section me wo pehle jaise dikhte hain** — kuch
delete nahi hota. Faisla order ke `owner` ke role se hota hai (`users` me Administrator / Owner);
console me `ocIsAdminOrder(order)`.

## Dashboard: Day = aaj (v43)

Dashboard ke period filter me **Day** dabate hi aaj ka data aata hai (pehle pichhli baar chuni
hui date yaad reh jaati thi). **Week** = is hafte, **Month** = is mahine. App khulte waqt bhi
Day / Week / Month filter aaj ke period par aa jaata hai. Purana din / hafta / mahina ◀ ▶ ya
date picker se dekh sakte hain.

## Follow-up (v42)

**Naya status "Follow-up"** — Enquiries (stage `Follow-up`), IndiaMART aur Meta Leads
(`lead_status` = `FOLLOW_UP`) aur Qualified section (naya tab + card) me.

* Follow-up chunte hi wahi **Reason / Remark** modal khulta hai, saath me **Next follow-up
  date** (zaroori, default kal). Record par likha jaata hai:
  `followUpDate` (YYYY-MM-DD) · `followUpNote` · `followUpAt` · `followUpBy`. History me
  remark `[Next follow-up: DD/MM/YYYY] …` ki shakal me.
* **Status wahi rahe tab bhi remark** — Enquiry / IndiaMART / Meta ke Edit form me Save par
  remark hamesha maanga jaata hai. Status badla ho to history me `status`/`stage`, wahi raha
  to `update` line (is par SLA / TAT nahi ginta). Enquiry form me zaroori fields remark se
  **pehle** jaanche jaate hain. Qualified lead par Customer Type / Qty pehle se na bhare hon
  to wo bhi isi modal me.
* Pehle `FOLLOW_UP` → `Contacted` ban jaata tha (IndiaMART alias, Meta stage map) — ab apna status.
  Meta ka `statusCode()` ab `-` ko bhi `_` banata hai (`Follow-up` ↔ `FOLLOW_UP`).

**Follow-ups section** — nav me *Pipeline Board* ki jagah (Pipeline Board nav se hata; purana
`oc_lastView = pipeline` apne aap Follow-ups khol deta hai). Teeno source ki follow-up leads
ek list me: Follow-up date, **kitne din overdue**, last remark, status dropdown, **Update**
(remark + nayi date, status wahi), Open, ⏱ history, Excel. Cards / tabs: All · Overdue · Due
today · Upcoming · No date. Sabse zyada overdue sabse upar. Salesperson ko sirf apni (aur bina
naam wali) leads — wahi `scope()`. Admin ke liye salesperson filter. Nav badge = overdue + aaj
+ bina date.

**Sirf admin ke liye:** IndiaMART — *Bulk Upload*, *Sync to Sheet*; Meta Leads — *Bulk Upload*,
*Import from Meta*, *Stages*, *Sync to Sheet*. Button user ko dikhte hi nahi, aur functions
(`IM.bulkBox/syncSheet`, `ML.bulkBox/importBox/stageBox/syncSheet`) bhi non-admin ko mana kar
dete hain.

## Unassigned card sabko (v41)

IndiaMART aur Meta Leads me **Unassigned** KPI card pehle sirf admin ko dikhta tha.
Ab salesperson ko bhi dikhta hai — uski ginti us user ke apne pool se hoti hai
(jo lead kisi ke naam nahi), aur click karne par sirf wahi leads aati hain, taaki wo
dropdown se apna naam laga sake. Owner filter dropdown aur bulk assign pehle ki tarah
sirf admin ke liye hain.

**Safai me nayi lead kabhi nahi hatti:** `cleanIndiaMartLeads()` sirf wo non-green
row hataata hai jo cut-off se pehle ki ho **ya** kisi doosri row ki duplicate
(same mobile + time) ho. Cut-off ke baad aayi nayi lead (green na ho tab bhi) bachi
rehti hai; guard bhi sirf purani / duplicate row rokta hai.

## Dashboard Revenue = Billing incl. GST (v40)

* **Revenue card** ab `Math.round(amount × 1.18)` ka jod hai (cancelled chhod kar) —
  wahi figure jo Orders list ka *Billing Amount* column dikhata hai. Label:
  *Revenue (Billing incl. GST)*. Pehle GST ke bina order value thi, isliye dashboard
  aur Orders list mel nahi khaate the. Month-over-month delta bhi isi par.
* `renderDashboard` `scope(DB.orders())` ko collection ke bina bulata tha, isliye
  **Sales Manager** ko dashboard par sirf apne orders ka revenue dikhta tha (Orders
  section me sab). Ab `scope(DB.orders(), 'orders')`.
* Dashboard ka period filter ab IndiaMART leads par bhi lagta hai (Total Enquiries,
  Conversion, Funnel, Sources).

## IndiaMART — sheet se apne aap leads (auto sync)

`apps-script/IndiaMartAutoSync.gs` IndiaMART waali Google Sheet ke **`Indiamart_crm`** tab se
har enquiry CRM ke IndiaMART section (`indiamartLeads`) me le aata hai — bilkul waise hi jaise
`MetaAutoSync.gs` Meta leads laata hai. Assigned Salesperson ka naam CRM ke users roster se
match karke lead usi ke naam par assign ho jaati hai.

* **Column header ke naam se** field map hoti hai, position se nahi — column aage-peeche hon ya
  beech me naya column jud jaaye, kuch nahi bigadta (`Enquiry Id`, `Enquiry Time`, `Buyer Name`,
  `Company Name`, `Mobile Number`, `Email`, `Product / Requirement`, `Quantity`,
  `City/ Location`, `Subject`, `Assigned Salesperson`, `Lead's Quality`, `Qualification Status`,
  `Discussion` — aur inke aam-fehm doosre naam).
* **Mobile:** `+91-9176016345` -> `9176016345`. Country code / dash / space hat jaate hain; 10 ank
  ka number jaisa hai waisa; jo samajh na aaye (landline, ek cell me do number) wo waisa hi rehta
  hai — kuch gum nahi hota. Yahi safai CRM ke andar bhi lagti hai, isliye purane record bhi saaf
  dikhte hain.
* **`send_to_crm` nishaan:** enquiry CRM me pahunchte hi source row ke **column L** me
  `send_to_crm` likh diya jaata hai, aur aisi row dobara kabhi import nahi hoti. Jo enquiry CRM me
  pehle se thi par sheet par unmarked reh gayi thi, uspar bhi nishaan apne aap lag jaata hai.
* **Column L ka pehra:** agar column L par koi asli data column ka header mila (jaise
  *Assigned Salesperson*), to script wahan **kuch nahi likhta** aur Logs me saaf bata deta hai —
  aapka data kabhi overwrite nahi hota. Aise me `IMS_MARK_COL` badal kar koi khaali column de
  dijiye, ya header row me `CRM Status` naam ka column bana dijiye (script khud use pehchan
  leta hai). Cell me pehle se kuch aur likha ho to wo bhi chhua nahi jaata.
* **Duplicate ke chaar pehre:** (1) row par `send_to_crm`, (2) wahi `Enquiry Id` CRM me pehle se,
  (3) wahi mobile **+** wahi enquiry time pehle se (sirf mobile match ho aur time alag ho to wo
  nayi enquiry maani jaati hai — ek hi customer dobara enquiry kar sakta hai), (4) ek hi run ki
  aapas ki duplicate rows.
* **Status — column R se:** lead ka final status sheet ke **column R** me likha hota hai
  (`Qualified` / `Not Qualified`), aur CRM wahi dikhata hai. Ye column **position se** padha
  jaata hai, header ke naam se nahi (`IMS_STATUS_COL = 18`) — kaam karte waqt header ka naam
  badal sakta hai ya do column ek jaise naam ke ho sakte hain, position pakki rehti hai.
  Column badalna ho to bas wo number badal dijiye (R = 18, S = 19 …); `0` karne par purana
  tareeka chalu ho jayega. **R khaali** mile to bhi purana tareeka chalta hai (header me
  *Qualification Status* dhoondhna), taaki jin rows me R abhi bhara nahi gaya wo na bigden.
  `Qualified` → `QUALIFIED`, `Not Qualified` → `NOT QUALIFIED`, khaali → `CREATED`, kuch aur
  likha ho to wahi text bade aksharo me. Sheet ka apna quality / qualification / subject / qty
  text note me chala jaata hai, kuch chhutta nahi.
  Column R `src_sig` me bhi hai, isliye sheet me status badalte hi lead "badli" mani jaati hai
  aur CRM me update ho jaati hai — warna wo purana status dikhati rehti.
* **Column R sirf NAYI lead par** (`IMS_STATUS_SOURCE = 'new'`). Lead ek baar CRM me aa gayi,
  uske baad uska status **sirf salesperson** badalta hai — sheet use kabhi peeche nahi
  kheenchti. Baaki fields (quality, qualification, profession, discussion, final remark)
  phir bhi har sync me update hote rehte hain, sirf **status** surakshit hai.

  **Pehle kya hota tha:** salesperson CRM me `CONTACTED` ya `QUALIFIED` karta tha, aur agle
  sync me sheet ka column R (jo aksar khaali hota hai) us lead ko wapas `CREATED` bana deta
  tha — salesperson ki mehnat mit jaati thi. Sirf `WON`, `QUOTATION_SENT`, `PROPOSAL` aur
  `SYSTEM_MASTER` bache rehte the.

  Purana behaviour wapas chahiye to `IMS_STATUS_SOURCE = 'all'` kar dijiye — tab sheet ka
  status CRM par chadhta hai aur `IMS_KEEP_CRM_STATUS` wali list hi uska bachav hai.
  Jis lead ka CRM status kisi wajah se **khaali** hai, uspar dono mode me sheet chadhti hai —
  warna wo lead bina status ke padi reh jaati.
* Ek run me zyada se zyada `IMS_MAX_PER_RUN` (400) enquiry jaati hain, trigger har
  `IMS_MINUTES` (5) minute chalta hai — purana backlog thode-thode karke apne aap chadh jaata hai.
  Jaldi chahiye to **`backfillIndiaMartAll`** chala dijiye: ye 4.5 minute tak lagataar batch
  chalata hai (Apps Script ka 6 minute ka limit dekh kar khud ruk jaata hai) aur bata deta hai
  kitna baaki hai. `send_to_crm` ka nishaan ab ek-ek cell ki jagah **batch** me likha jaata hai,
  isliye run kai guna tez hai.
* **Nishaan tabhi lagta hai jab lead sach me CRM me pahunch jaaye:** likhne ke baad collection
  dobara padha jaata hai aur sirf unhi rows par `send_to_crm` lagta hai jinki id mil gayi. Ek bhi
  na pahunche to koi nishaan nahi aur log me saaf error — leads agli baar dobara koshish karengi.
  Galti se lag chuke nishaan `clearIndiaMartMarks()` se hat jaate hain (jo lead sach me CRM me
  hai, uska nishaan chhua nahi jaata).

* **Kisi salesperson ka data CRM me na bhejna ho** to uska naam `IMS_SKIP_ASSIGNED` me likh
  dijiye (abhi: `Anjali Sharma`). Aisi row na import hoti hai aur na hi uspar `send_to_crm` ka
  nishaan lagta hai — naam list se hatate hi wo leads normal tareeke se aane lagengi. Jo leads
  pehle hi CRM me aa chuki hain, unke liye CRM ke andar bhi wahi list hai (`HIDE_ASSIGNED`,
  IndiaMART module me): aisi leads list, KPI, badge, export aur Qualified section — kahin nahi
  dikhtin. **Record delete nahi hota**, backend sheet me jaisa hai waisa rehta hai; naam hatate
  hi wapas dikhne lagta hai.

**Ek baar ka setup** (Apps Script editor, `Code.gs` ke saath): file paste kijiye ->
`previewIndiaMartAutoSync` (kuch likhta nahi, sirf Logs) -> theek lage to `installIndiaMartAutoSync`
ek baar. Baaki helpers: `runIndiaMartAutoSyncNow`, `statusIndiaMartAutoSync`,
`markIndiaMartSyncedInSource` (purani rows par nishaan), `removeIndiaMartAutoSync`.

## `bad_collection` — backend ko naye collection ka naam batana padta hai

CRM ka web app har request par collection ka naam apni ek list se milata hai. Us list me
`indiamartLeads` nahi tha, isliye app ko `{"error":"bad_collection"}` milta tha aur IndiaMART
section khaali dikhta tha — jabki sheet ke `indiamartLeads` tab me data maujood hai (Apps Script
andar se seedha `_upsertMany()` bulata hai, jahan ye check lagta hi nahi).

`apps-script/CodeGs_AddIndiaMartCollection.gs` yahi theek karta hai: load hote hi backend ki wahi
list dhoondh kar usme `indiamartLeads` jod deta hai — list ka naam kuch bhi ho, kyunki naam se
nahi **content** se pehchanta hai (jis **array** me `enquiries` aur `orders` dono hon, wahi
allowed-list hai). Kisi maujooda naam ko na hataata hai na badalta hai, aur do baar chal jaye to
bhi naam ek hi baar judta hai. Is CRM me wo list `COLLECTIONS` naam ki hai.

`PREFERRED` / `FORM_OF` / `REQ_FORM_OF` jaise **config objects** ko patch jaan-boojh kar nahi
chhuta — wo allowed-list nahi, har collection ka apna setting hai (column order, form ka naam …),
aur `bad_collection` ka check unse hota bhi nahi. Naam wahan na hone par backend apna default le
leta hai, jo bilkul theek hai. `checkIndiaMartCollection()` unhe sirf report karta hai.

* **Lagana:** poora code **Code.gs ke sabse neeche** paste kar dijiye (sabse pakka), ya alag file
  ki tarah (tab wo Code.gs ke baad load honi chahiye).
* **Jaanch:** `checkIndiaMartCollection()` — log batata hai list mili ya nahi, naam juda ya nahi,
  aur seedha API se `list` ka jawab bhi dikhata hai.
* **Zaroori:** iske baad *Deploy → Manage deployments → edit (pencil) → Version: New version →
  Deploy*. URL wahi rehta hai; naye version ke bina web app purana code hi chalata rahega.
* List agar kisi function ke andar chhupi ho to patch imaandari se bata deta hai — us soorat me
  Code.gs me `bad_collection` search karke aas-paas waali list me naam haath se jod dijiye.

## Jo collection `getAll` nahi bhejta, CRM khud maang leta hai

`CLOUD.pull()` sirf `?action=getAll` maarta hai aur backend apni jaani-pehchani collections hi
bhejta hai — `indiamartLeads` uski list me nahi hai. Isliye IndiaMART leads backend sheet me likhi
to ja rahi thin (source row par `send_to_crm` bhi lag raha tha) par CRM ka section khaali dikhta
tha. Ab (build `2026.09.22.5`) CRM khud sambhaal leta hai, **Code.gs ko chhue bina**:

1. `getAll` ke jawab par nazar rakhi jaati hai — kaun si collection aayi, kaun si nahi.
2. Jo `CLOUD.keys` me hai par jawab me nahi aayi, use seedha `action:'list'` se maanga jaata hai
   (yahi API app pehle se `users` ke liye istemal karta hai).
3. Aayi hui rows local ke saath **merge** hoti hain — jis row ka local timestamp naya hai wo local
   hi rehti hai, isliye abhi-abhi badla hua status kabhi peeche nahi jaata.
4. Jis din backend `getAll` me ye collection bhejne lagega, ye extra call apne aap band ho jayegi.

Privacy wahi rehti hai: jo user poora data nahi dekh sakta, uske device par sirf uske apne (owner)
records hi rakhe jaate hain — wahi rule jo `scope()` UI me lagata hai. Console helpers:
`ocPullCollection('indiamartLeads')` aur `ocServedKeys()`.

## Lead kis-kis ko assign ho sakti hai

Har IndiaMART lead Ankush Goswami ke naam par chadh rahi thi (558 me se 558,
"Unassigned 0") — jabki wo Administrator hain, sales me hain hi nahi. Do jagah
ek hi kism ki galti thi:

`ims_ownerFor_()` (Apps Script) aur `emailOfName()` (app) sheet me likhe naam ko
CRM user se **character prefix** se milaate the:

```js
if(keys[i].indexOf(nm) === 0 || nm.indexOf(keys[i]) === 0) return roster.byName[keys[i]];
```

Isse sheet ka koi bhi aadha-adhoora naam ("A", "An") kisi bhi user ke naam ka
prefix ban jaata tha, aur loop **pehla** match lauta deta tha. Users list me
sabse upar Ankush Goswami hain — isliye saari aisi leads unke paas chali gayin.
Wahi bug pehle `ims_skipAssigned_()` me tha (ek-akshar ka naam "Anjali Sharma"
se mil jaata tha).

Ab milaan **poore shabd** par hota hai aur **do aadmi par shaq ho to kisi ko
nahi chunte** — lead unassigned rehti hai. `"Niti"` → Niti Kumari chalega,
`"Kumari"` (Niti Kumari + Pinki Kumari dono) → unassigned, `"An"` → unassigned.
Galat aadmi ko de dena unassigned chhodne se kahin zyada nuksaan karta hai.

Uske upar, lead sirf unhe di ja sakti hai **jo sach me leads uthate hain**:

| Kaun chhoot jaata hai | Kyun |
|---|---|
| Administrator, Sales Manager | role leads nahi uthata (`ims_takesLeads_` / `ocIsSalesRole`) |
| status Active nahi | CRM me chalu hi nahi |
| `IMS_NO_LEADS` / `OC_NO_LEADS` me likhe naam | role bhale sales ka ho, ye log leads par kaam nahi karte |

Ye list dono jagah hai — **ek jaisi rakhiye**:

* `apps-script/IndiaMartAutoSync.gs` → `IMS_NO_LEADS` (abhi: Arun Mourya, Pinki Kumari)
* `index.html` → `OC_NO_LEADS` (wahi naam)

Kisi ko wapas laana ho to naam list se hata dijiye, ya Users me uska role
"Sales Executive" kar dijiye — kuch aur badalne ki zarurat nahi.

CRM me "Assigned to" dropdown (IndiaMART aur Meta Leads, dono) ab isi chhoti
list se bharta hai (`leadRoster()` / `window.ocLeadRoster()`). `roster()` abhi
bhi saare users lautaata hai — `nameOf()` ko har user chahiye taaki kisi purane
owner ka naam bhi dikh sake. Jis lead par pehle se koi assign hai wo apni row me
dikhta rehta hai, chahe wo list me na ho — warna admin ke dobara save karte hi
kisi ki purani assignment chupke se badal jaati.

### Pehle se galat assign hui leads sudhaarna

Matcher theek ho gaya, par jo leads pehle hi import ho chuki hain unka owner CRM
me likha hai, sheet me nahi. Apps Script me:

```
previewIndiaMartOwners()   // kuch nahi badalta — sirf batata hai kya badlega
fixIndiaMartOwners()       // asli sudhaar
```

Preview har badlaav ko `purana -> naya  [sheet me likha: "..."]` ki shakal me
ginti ke saath dikhata hai, isliye chalane se pehle saaf pata chal jaata hai ki
sheet me asal me likha kya hai. Jis lead par **kaam shuru ho chuka hai** (status
CREATED se aage) uska owner jaan-boojh kar nahi chheda jaata — ho sakta hai kisi
ne CRM me khud sahi banda assign kiya ho; log me unki ginti alag dikhti hai.

## Qualified karte hi do sawaal

Jab bhi koi lead **Qualified** hoti hai — Enquiries, IndiaMART ya Meta Leads,
kahin se bhi — salesperson se do cheezein poochhi jaati hain:

**Purchase Quantity** ek number hai. **Customer Type** ki poori list groups me
hai (dropdown me `<optgroup>`):

| Group | Types |
|---|---|
| Trade / Channel partner | Architect · Interior Designer · Contractor / Turnkey · Reseller · Distributor · Furniture Retailer · OEM / White Label |
| Corporate / Office | Office Purchase · Corporate / MNC · Startup / SME · Co-working Space |
| Institution / Government | Government / PSU · School / College / University · Hospital / Clinic · Bank / Financial Institution |
| Hospitality / Retail | Hotel / Resort · Restaurant / Cafe / Bar · Banquet / Event / Auditorium · Retail Store / Showroom · Salon / Spa / Gym |
| Real estate | Builder / Developer |
| Individual | Individual |
| — | Other |

"Other" chunne par apna type likhne ka box khul jaata hai. Dono zaroori hain —
bina bhare status badalta hi nahi.

**Naya type jodna** — `TYPE_GROUPS` me bas ek line aur likh dijiye, aur kuch
nahi karna. **Purane naam mat badliye**: jo lead pehle bhar chuki hai uska type
record par usi likhawat me pada hai. Agar kisi lead par aisa type ho jo list me
na ho (purana ya hataya hua), to `optionsHTML()` use uski apni row me
"(purana)" likh kar dikha deta hai — chupchaap badalta nahi.

Jawab record par hi likhe jaate hain, isliye wo sheet tak pahunchte hain aur
Qualified section ki table + Excel dono me dikhte hain:

```
qualCustType        'Architect' | ... | 'Other'
qualCustTypeOther   'Other' chuna to salesperson ka likha hua
qualQty             purchase quantity
qualAskedAt         kab bhara gaya
```

### Qualified ka database kahan hai

**Qualified ka apna koi tab nahi hai — aur hona bhi nahi chahiye.** Wo ek
*view* hai, alag database nahi. Wo teen jagah se padhta hai —

```
enquiries  +  indiamartLeads  +  metaLeads
```

— aur jis record ka status Qualified / System Master / Quotation Sent / Won /
Lost hota hai, wahi Qualified section me dikh jaata hai. Agar uska apna tab
hota to ek hi lead ki **do copy** ban jaatin (ek lead wale tab me, ek Qualified
tab me) aur status badalte hi dono alag-alag ho jaatin — wahi purani "status
reset" wali bimari, nayi shakal me.

Isliye Qualified ke do sawaal ke jawab bhi **usi lead ke record par** likhe
jaate hain (`qualCustType`, `qualCustTypeOther`, `qualQty`, `qualAskedAt`).
Unka ghar wahi teen tab hain.

Ye sach me pahunche ya nahi, `apps-script/QualifiedFieldsCheck.gs` bata deta
hai — `checkQualifiedFields()` chalaiye. Wo kuch likhta nahi, sirf batata hai:
har collection me kitne record hain, kitno par jawab bhare hain, aur sheet ke
tab me `qual*` column bane ya nahi.

### Ek stage change par ek hi modal

Enquiries aur Meta Leads me pehle se ek **Reason / Remark** modal hai
(`gate()` → `askRemark()`), jo history me reason save karta hai. Agar sawaal
alag popup me aate to salesperson ko ek ke baad ek **do** modal dekhne padte.
Isliye Qualified par ye do fields usi remark modal ke andar jud jaate hain —
`gate()` `info.qual` bhejta hai, `askRemark()` fields daal deta hai, aur OK
par dono cheezein ek saath jaanchi jaati hain.

**v38 se IndiaMART bhi isi raaste par hai** (neeche dekhiye), isliye ab teeno
section me ek hi modal khulta hai. Fields, unki list aur jaanch ek hi jagah se
aate hain (`OCQ.fieldsHTML()` / `OCQ.read()` / `OCQ.write()`), isliye niyam
kabhi alag nahi ho sakte.

Cancel dabane par status **badalta nahi** — dropdown apni jagah wapas aa jaata
hai. Jis lead ke jawab pehle se maujood hain usse dobara nahi poochha jaata;
badalna ho to Qualified section me row ka **Details** button hai.

## IndiaMART me bhi remark zaroori, aur har lead ki history

Enquiries aur Meta Leads me rule pehle se tha: **status badlo to Reason /
Remark likhna padega**, aur wo remark naam aur time ke saath history me
hamesha ke liye ruk jaata hai. IndiaMART is rule se chhoot gaya tha.

**Wajah:** remark ka poora system (`gate()` / `askRemark()` / `PEND`) section 4
ke script block me hai, aur IndiaMART ka `IM` object us block ke **baad** bana
hai. Section 4 ne `window.IM` dekha hi nahi — jab wo chala, IM tha hi nahi.
Isliye Meta wrapper laga aur IndiaMART chhoot gaya.

**Ab (v38, section 39):**

* Section 4 teen cheezein export karta hai — `window.ocGate`,
  `window.ocTakePend`, `window.ocHasPend`.
* Section 39 `IM.setStatus` ko usi `ocGate` se lapet deta hai.
* Asli `IM.setStatus` history likhne se pehle `ocTakePend()` se remark utha
  leta hai, isliye **history ek hi baar likhi jaati hai** — wrapper dobara
  nahi likhta.

| Kya kiya | Kya hota hai |
|---|---|
| Status badla | Wahi "Reason / Remark" modal khulta hai; likhe bina status badalta hi nahi |
| 3 se kam akshar | `Please enter a reason of at least 3 characters.` — ruk jaata hai |
| **Cancel** | Kuch nahi badla, history me kuch nahi gaya, dropdown wapas purane status par |
| **Qualified** | USI modal me Customer Type + Purchase Quantity bhi aa jaate hain — alag popup **nahi** |
| Bina naam wali lead | Pehle remark, phir lead apne aap uthane wale ki (v37), phir status |

### Wrapper ka kram

`IM.setStatus` par teen wrapper hain. Sabse bahar gate hona zaroori hai,
warna Qualified par do popup dikh jayenge:

```
v38 remark gate  →  v37 claimBefore  →  v36 Qualified sawaal  →  asli IM.setStatus
```

v36 aur v37 apne hook `setTimeout(..., 0)` par lagate hain, isliye v38
thoda baad me (`60ms`) lagta hai aur `600ms` / `2500ms` par dobara koshish
karta hai — guard (`__ocRem`) ki wajah se lagta ek hi baar hai. Qualified par
sawaal remark modal me hi bhar jaate hain, isliye jab v36 ka hook chalta hai
tab uske paas jawab already hote hain aur wo chupchaap aage nikal jaata hai.

### History — row ka ⏱ button

IndiaMART row me ab wahi **⏱** button hai jo Meta Leads aur Qualified section
me hai. `ocTrackHistory('indiamartLeads', id)` pehle se `indiamartLeads` ko
samajhta tha, bas button nahi tha. Har entry me status ka badlaav, remark,
kisne kiya, kab kiya, kitni der us stage me rahi aur target se late tha ya
nahi — sab dikhta hai.

## `→ Enq` button hata diya

IndiaMART aur Meta Leads ki har row me ek `→ Enq` button tha jo lead ko
Enquiry me convert kar deta tha. Wo **hata diya** gaya hai. Saath me Meta ka
bulk toolbar wala `→ Enquiry` aur purane pipeline card ka button bhi gaya.

`ML.convert()` / `ML.selConvert()` / `IM.convert()` functions **rakhe gaye
hain** — koi purana raasta ya console se chalane wala kaam na toote. Sirf
button hata hai.

## Fallback se aayi rows wapas sheet par nahi jaatin

v34 (`getAll` ke bahar se collection maangna) rows seedha `localStorage` me
likhta tha, aur v32 ke sync guard ko iski khabar nahi hoti thi. Guard ko wo
rows "local badlaav" lagti thin, to har boot par **poori collection wapas
sheet par** chali jaati thi — 558 rows ka `saveMany`, bina kisi badlaav ke.

Ab v34 merge ke baad `window.ocLeadNoteServerRows(coll, rows)` bulata hai, jo
un rows ko guard ke snapshot me darj kar deta hai. Sirf wahi rows jo server se
**jaisi ki taisi** li gayin — jinpar local copy nayi thi wo darj nahi hotin,
unka push hona hi chahiye. `seen` list ko haath nahi lagaya jaata: `getAll` in
rows ko bhejta hi nahi, aur `seen` me daal dene par agla merge inhe "sheet se
delete ho gayi" maan kar hata deta.

## Meta Leads — the status no longer resets itself

Users reported that a status set in Meta Leads came back as **New / CREATED** a while later.
Three things together caused it, and all three are fixed:

1. **The whole collection was pushed on every save.** `metaLeads` had no row-level guard (orders
   and enquiries got one in v7/v8), so `store.set('metaLeads', …)` sent *every* row to the sheet
   with `saveMany`. Merely opening the section was enough — `renderMetaLeads()` normalises and
   saves on every render. A browser whose copy was a couple of minutes old therefore rewrote all
   the rows and pushed somebody else's fresh status back to `CREATED`.
   *Now:* only rows that really changed are sent, and only rows this user is allowed to write
   (owner / admin). A pure normalisation difference (alias fields like `name` / `phone`) is not
   sent at all, and the debounced full-collection push that was already queued at page load is
   cancelled.
2. **A push was never confirmed.** The old `fetch` was fired and forgotten, so a failed or
   rejected write was silently lost and the next sync overwrote the local copy.
   *Now:* the write goes out over XHR, the row is marked as synced only after the server
   acknowledges it, and anything unconfirmed sits in a pending queue that is retried every two
   minutes, after each pull and when the tab regains focus (`ocLeadPending()` in the console
   shows what is still waiting).
3. **A pull always overwrote local data.** The sheet's copy replaced localStorage even when the
   local record was newer, so a change made seconds earlier disappeared.
   *Now:* a pull merges. A row whose local timestamp is newer than the sheet's (or that is still
   pending) is kept and re-sent; everything else comes from the sheet. A row that is missing from
   the sheet is kept only if it never reached it — a row deleted on the sheet still goes away.

`apps-script/MetaAutoSync.gs` got the matching fix on the sheet side: a source row that already
carries `Sync_Done_CRM` in column H is never imported again (the row-number pointer could slip
after rows were inserted, deleted or the script property was lost, and the lead came back as a
brand-new `CREATED` record), and a name + mobile pair that already exists in the CRM is skipped
as well. `SYSTEM_MASTER` and `QUOTATION_SENT` map to the new stages. Re-paste that file in the
Apps Script editor to pick the change up; no trigger or pointer has to be touched.

The same guard covers `indiamartLeads`.

**The CRM also defends itself if that Apps Script file is not re-pasted.** After every sync it
looks for two Meta rows with the *same mobile* (last 10 digits) **and** the *same*
`created_time_ist` — that is what a re-import looks like; two genuine enquiries never share the
same second. The row that was worked on (status past `CREATED`, or any update on it) stays; the
untouched copy is marked `dupOf: <kept id>` and disappears from the Meta list, the counts, the
badge and the export. The mark travels to the sheet, so every device hides the same row, and the
sheet row itself is **never deleted** — nothing is destroyed, only hidden. If *both* copies have
been worked on, nothing is hidden and a warning is logged instead, because hiding either one
would lose somebody's work. Admin helpers in the browser console: `ocMetaDupReport()` lists what
is hidden, `ocMetaUnhideDup('<id>')` brings a row back.

**v48 — an edit made *while a sync is running* is no longer lost.** The background sync
(`CLOUD.pull`, every ~25 s) took its copy of the local leads when it *started*, and the
Apps Script `getAll` answer takes several seconds. If the user changed a status in that window,
the base pull wrote the sheet's older copy (`CREATED`) over it and the merge compared against
the copy taken at the start — which did not have the new status either — so the lead went back
to "New" and the user had to update it again (seen in the activity log as the same
`CREATED → CONTACTED` two to four times within minutes). Every running pull now keeps a journal
of the lead rows saved during it (`store.set` → `CLOUD.push`), and the merge compares the sheet
against the newest local copy. Build `2026.09.25.11`.

## Sidebar badges — Enquiries and Follow-ups (v49)

- **Enquiries** badge now shows exactly what the Enquiries list shows: same scope, same date
  range (All time / Day / Week / Month / Custom range), same Stage and Salesperson filter —
  the number on the list's "Enquiries" chip. It changes as soon as a filter changes. (The top
  search box is not counted; it is shared by every section.)
- **Follow-ups** badge counts every lead in the Follow-ups section (overdue, today, upcoming
  and no date). It used to count only overdue + today, so it showed 0 when every follow-up was
  in the future.

Build `2026.09.25.12`.

## Qualified — Salesperson filter (v50)

The Qualified section toolbar has an **All salespersons** dropdown next to *All sources*
(shown to admins, and to anyone whose list has more than one salesperson). It lists only the
people who own a lead in the section. Picking a name filters the table **and** the cards and
tab counts above it, and the Excel export follows the same filter. Build `2026.09.25.13`.

## Meta Leads — "New Meta Leads Assigned" email

`apps-script/LeadNotify.gs` mails each user one bulk summary of the leads newly assigned to
them whose `lead_status` is `CREATED`, at their registered address, subject
**"New Meta Leads Assigned"**. Setup is one-time, in the Apps Script editor:

1. paste the file next to `Code.gs`,
2. run **`installMetaNotifyTrigger`** once — it marks today's existing leads as already
   notified (so nobody gets a backlog) and installs a 15-minute trigger.

`previewMetaNotify` shows what would go out without sending; `runMetaNotifyNow` sends
immediately; `removeMetaNotifyTrigger` switches it off. Sent leads are logged in the hidden
`Meta_Notify_Log` tab, so nobody is mailed twice — a re-assignment notifies the new owner.

The file is already in the `Web_Sales_CRM` Apps Script project. Step 2 has to be done by the
account owner: Google asks for consent (send mail as you, sheets, triggers) the first time
`installMetaNotifyTrigger` runs, and only the owner can grant it.

## Build / test notes

* `android/build.sh` — no Gradle needed (aapt + javac + d8/dx + apksigner).
* Every `<script>` block is plain ES5/ES2017; check syntax with `node --check` after edits.

## Releasing an update (so users see "Update available")

* **Android:** nothing manual — every push to `main` that touches the web files or `android/`
  builds a release-signed APK and publishes a GitHub Release; the app compares the release's
  `versionCode` with its own (every 4 h / on "check update") and shows the update banner.
  `versionCode` is *minutes since the Unix epoch*, so it always increases — two builds in the
  same hour no longer share a code (they did while it was `yyMMddHH`, which meant the second
  build of an hour was never offered as an update).
* **Web / PWA:** bump `OC_WEB_BUILD` (near the end of `index.html`, format `YYYY.MM.DD.n`) in the
  same commit. Open browser tabs re-read the hosted `index.html` (cache bypassed) every 4 h, on
  tab focus and via the sidebar "check update" link, and show a "Reload & Update" banner when
  the stamp differs.

## Quotations — one builder for everything

`New Quotation` (header button, list button, and the enquiry's "→ Quote") opens
`quotation-builder.html`; the old in-CRM quotation form and the separate "PDF Builder"
button are gone. Each row in the Quotations list has **View · Edit · Delete**:

| Action | Opens | What happens |
|--------|-------|--------------|
| New Quotation | `#new` | fresh quotation, next shared number is reserved on save/download |
| Edit | `#edit=<QUOTE ID>` | the same quotation with all its data; saving updates that record (number never changes, counter never advances) |
| View | `#view=<QUOTE ID>` | read-only, and the quotation's current PDF is rendered on screen |

The full builder state travels inside the record as `qb` (client, rep, items, terms,
freight, GST), so re-opening a quotation gives back exactly the same form. Quotations made
before this change (and old CRM-form ones) still open — their product line, customer, rep
and validity are mapped into the builder.

**Item images.** An uploaded product photo is kept twice: the full picture goes into
`items[].image` (the same field orders use, so the Apps Script backend stores it in Drive and
returns a link — the record stays small), and a ~200 px inline JPEG goes into
`qb.items[].thumb`. The invoice row always draws the inline thumb, so the item picture appears
in the preview **and** in the generated PDF on every device — a Drive link cannot be drawn into
a PDF (cross-origin), which is why the thumb exists. Thumbs are shrunk further if a quotation
has many images, keeping the record far below the 50,000-character Sheet cell limit.

## Quotation PDF — page sequence

`quotation-builder.html` generates: **Our Clients → Achievements & Milestones → Why OakCraft →
Pro Forma Invoice page(s)**. The two presentation pages are built by `clientsHTML()` /
`achievementsHTML()` (data in `CLIENTS`, `SECTORS`, `CERTS`, `MILESTONES`, `ORDER_MEANS`;
client logos in `CLIENT_LOGOS`). The "Your organisation" card and the quotation number on
those pages are filled from the form.

## GP — every quotation, PI and order says whether it makes money

A quotation or order now shows its own gross profit while it is being written, from
the cost the [Sales GP Calculator](https://github.com/Weboakcraft/sales_gp_calcularot)
already holds. Nothing is typed twice and nothing is written back to that sheet.

**Where it shows.** `quotation-builder.html` gets a **GP · Fayda ya Ghata** panel under
the form (and a colour chip in the top bar, so the verdict is visible without
scrolling); the Orders form gets the same panel under Products, and the order detail
view gets a GP block. None of it is printed, none of it reaches the PDF, and the
client never sees it.

**What it computes.** `lib/gp-engine.js` is a verbatim copy of the calculator's own
engine, so the two never disagree:

```
net sales value = (list price − discount) × qty  + freight billed to the customer
BOM cost        = armrest + seat mechanism + base + wheels          (per piece × qty)
gross profit    = net sales value − BOM cost                        GST stays out of it
```

Per line it shows cost/pc, net rate/pc, GP/pc and GP%; per order the sale value, BOM
cost, gross profit, GP per piece, GST and invoice value, plus the approval level from
`M_ApprovalMatrix` and the price rise needed to reach the target GP. A line priced
below its own cost turns red.

**Where cost comes from.** The GP calculator's Google Sheet — `M_Products` for each
model's standard four parts, `M_Components` for their rates. The model is matched from
the product name typed on the line (exact, then a contains match, then whatever the
user picked last time for that name). A line that matches nothing can be pointed at a
model by hand, or given the four costs directly; both choices are saved on the record
(`qb.items[].gpModel` / `gpCost`, `items[].gpModel` / `gpCost` on orders) and remembered
for the next quotation with that name. Masters are cached in the browser for 6 hours,
so GP still works offline.

**Connecting it (once).** Admin Panel → API Integrations → **GP Calculator (cost
master)**: paste the calculator's Apps Script `/exec` URL and its `SHARED_TOKEN`, then
Save API settings — the setting syncs to the Sheet, so every device gets it. A browser
where someone already used the calculator's own **Connect Sheets** dialog needs nothing:
both sites sit on the same origin and the bridge reads those settings too. Until it is
connected, an admin sees a two-field connect box inside the GP panel; nothing else in
the CRM changes.

**Who sees what.** Owner, Administrator and Sales Manager see the full breakdown.
Everyone else sees only the verdict — Fayda / Ghata — with no rupee and no percentage,
because component cost is not a sales-floor number. The two lists are at the top of
`gp-bridge.js` (`GP_FULL_ROLES`, `GP_FULL_USERS`). This is a UI rule, not a secret: the
GP snapshot is stored on the record like any other field, so treat it as "not shown"
rather than "cannot be reached".

**Saved with the record.** Each quotation and order keeps a `gp` snapshot (sale value,
BOM cost, GP, GP%, verdict, per-line cost, and when it was taken) plus `gpPct` and
`gpAmount` at the top level, so a deal can be read back later as it was priced. If the
cost sheet is unreachable at save time the previous snapshot is kept — it is never
overwritten with zero.

**Customer auto-fill.** Typing a client name in the quotation builder now completes from
the CRM's customer master and fills contact person, billing and shipping address, GSTIN
and phone; place of supply follows the GSTIN's state code (or the city). Only empty
fields — and fields the auto-fill itself put there — are touched, so nothing typed by
hand is overwritten.

**Files.** `lib/gp-engine.js` (maths, copied verbatim — re-copy it if the calculator's
engine changes), `gp-bridge.js` (cost master + panel), `gp-quotation.js` and
`gp-order.js` (the glue for each page). After editing any of them bump the `?v=` on the
script tag, and `OC_WEB_BUILD`, as usual.

## v51 (build 2026.09.28.1)

**Quotation Builder — AMC optional.** "AMC Charges & Rules" ab zaroori nahi: years / free years / % khaali chhod kar bhi quotation save aur PDF download hoti hai. Sirf jin items ka AMC % bhara hai wahi AMC table aur Grand Total me jaate hain; koi % na bhara ho to PDF me AMC table aati hi nahi.

**IndiaMART — Date Range.** Meta Leads jaisa hi control IndiaMART toolbar me: All time / Day / Week / Month / Custom range (date = `query_time`). Range list, KPI cards aur Excel export teeno par lagti hai; toolbar me "Showing: … · N leads". Choice `oc_rangeIM` me yaad rehti hai (Meta se alag).

**Follow-up again.** Jo lead pehle se Follow-up par hai, uske status dropdown (IndiaMART, Meta Leads, Qualified, Follow-ups) me "↻ Follow-up again" option aata hai. Chunte hi Remark + Next follow-up date wala modal khulta hai; status Follow-up hi rehta hai, `followUpDate` / `followUpNote` naye ho jaate hain, `followUpCount` +1, aur history (⏱) me "Follow-up → Follow-up · ↻ Follow-up again (#n)" line remark, date, naam aur time ke saath likhi jaati hai. SLA / TAT par asar nahi (`field:'update'`).
