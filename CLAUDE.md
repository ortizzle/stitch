# Stitch: notes for Claude

The Ortiz family's task, Extras and Merit-bank app. Parents (Chris, Kat) send and check tasks; the kids (Sedona, River) do them on their phones and earn Merit or dollars, which they swap for weekend screen time or cash. It follows the family-app standards skill (`family-app-standards`): read it before changing anything. Designed on a mockup canvas in Dec 2026 (directions A–D, themes, Extras, Bank); the chosen layout is **D: a Next up card on top of a list grouped by time of day**.

> **This repo will be public** (GitHub Pages on a free account). Keep names of people outside the family (the girls' tutor, teachers) and any token or key out of every tracked file. Family data lives only in the private Gist.

## Shape of the code

- **`index.html` is the whole app**: inline CSS and JS, no build step. Sections are marked `// ────`: helpers, dates, storage, sync, people/settings, routine library, instances, doing things, Bank, other apps, Next up, then UI (modal/toast, kid screens, parent screens, sample data, boot).
- **`sw.js`**: network-first for `/stitch/` only, so a reopen picks up a new version; it never touches the Gist API or the other family apps. Bump `SHELL` when the cached file list changes, and `APP_VERSION` with notable releases.
- **DOM**: build with `h()`, events with `addEventListener`. No `innerHTML`, no inline `onclick`, no `alert`/`confirm`/`prompt` (use `sheet`, `confirmSheet`, `toast`).
- **Dates**: always `AZ` (America/Phoenix). `AZ.addDays` uses `toISOString` on a UTC-midnight date: pure calendar arithmetic, safe. Never derive "today" from it. Weeks run **Mon–Sun** (`AZ.weekKey`), like the Howler Pack.
- **Storage**: records live in **IndexedDB** (`stitch_db`, store `kv`, key `data`) since v16; see v16 below. Don't move them back to localStorage.
- **Tests**: `node tools/test_smoke.js <port>`, `node tools/test_storage.js <port>`, `node tools/test_urgency.js <port>`, `node tools/test_swap.js <port>`, `node tools/test_interest.js <port>`, `node tools/test_routine_edit.js <port>`, `node tools/test_peek.js <port>` and `node tools/test_swipe.js <port>` with `python3 -m http.server <port>` running in this folder. Sample data: Settings → *Preview with sample data* (in memory only).

## Data (one private Gist file, `stitch.json`, `{ records }`)

Every record has `id`, `type`, `updatedAt`; change records only through `put` / `patch` / `del`. Deletes are tombstones (kept 180 days). Sync is fetch → merge (newest wins) → write, and **a failed fetch writes nothing**.

| type | what |
|---|---|
| `task` | the routine library: `kids`, `days` + `slot` (daily) or `weekly` + `startDay`/`dueDay`, `merit`, `by` (on-time bonus), `auto` (`study`/`reading`/`pack`) + `target` minutes per kid, `signoff` |
| `inst` | a task on a kid's list. Routine copies are **virtual** until touched, with deterministic ids `d_<task>_<kid>_<date>` / `w_<task>_<kid>_<cycleStart>`, so two phones can't mint two. Sent tasks and Extras are stored (`kind:'extra'`, `kid`, or `kids` for "first to take it" until `claimedBy`). Fields: `pay` (`merit`/`usd`; amounts in points or **cents**), `merit` (the amount), `steps` `[{at, amt}]`, `owed`, `est`, `photo` (required), `note`, `boost`, `sent`/`from`, `status` (`open`/`started`/`done`/`verified`/`rejected`/`excused`/`skipask`/`passed`/`dropped`/`missed`, with `missedBy`, `missedAt`), `startedAt`, `lockedAmt`, `lockUntil`, `finishedAt`, `took` (min), `earned`, `signoff`/`signed`, `photoData` (dropped after 14 days) |
| `kudos` | "Caught being…": parents only; `traits` (several allowed), `trait` (the joined words), `amt` = the kudos rate × how many traits |
| `tutor` | `tutor_<kid>_<date>`: work / effort / respect + note, logged by a parent; `work:'yes'` signs off that day's homework; `bonus` = `tutorPts()` (respect great +15 / OK +5, effort strong +10 / OK +5, so up to +25) |
| `swap` | `from` / `to` (`merit` / `usd` cents / `screen` minutes / `save` cents), `give`, `get`, `status` (`asked` / `ok` / `no` / `cancel`), `for` (what cash is for), `goal` (v21). Older records are Merit → `to` with `merit` and `qty`; `swapOf()` reads both |
| `screen` | a weekend screen-time booking: `day`, `start`, `mins`, `status` `asked`/`ok`/`no` |
| `payout` | cash handed over (Stitch only keeps track; it never moves money) |
| `pitch` | a job a kid proposes with her price; parents approve, counter (`counterCents`, `counterNote`) or decline; approval creates an Extra `x_<pitch>` |
| `goal` | `goal_<kid>`: savings goal `title`, `cents`; `done`, `doneAt` once her savings are used for it |
| `settings` | singleton `v`: `meritPerDollar` 50, `meritPer30` 150, `screenCapMin` 180, `ontime` 5, `kudos` 10, `lockFactor` 1.5, `tRespGreat` 15, `tRespOk` 5, `tEffStrong` 10, `tEffOk` 5, `interestPct` 2, `interestCapDollars` 0 (no cap), `tutorName` (the tutor's name lives only here, in the private Gist, never in the repo) |
| `profile` | `profile_<person>`: chosen theme, and `house`: her Red Rising Color copied from the Howler Pack |
| `adjust` | a parent's Bank change: `kind` `merit`/`usd`/`screen`, signed `amt`, `reason` (shown in her ledger) |
| `passcode` | singleton: the parent passcode's SHA-256 hash, set on a parent's phone and synced to every phone |
| `phone` | `phone_<kid>`: her phone's heartbeat (`at`, `v` = APP_VERSION), written on open at most every 10 min when sync is on |
| `interest` | `int_<kid>_<Monday>`: one per girl per week, `cents`, `base` (her savings then), `rate`, `at` (that Sunday 8 PM) |
| `lock` | singleton `locked`: `by`, `at`. Once it exists, Clear all activity is gone on every phone |

**Balances are derived, never stored** (`bank(kid)`): earned (done and not waiting on sign-off) + kudos + tutor bonuses − swaps − bookings − payouts.

## Rules that are the point (Chris, Dec 16, 2026)

- **Start / Finished.** Start locks the price showing at that moment (`lockedAmt`); Finished records `took`. The locked price holds for `est × lockFactor`, then drops one step. Without Start, a task pays what it's worth at the moment of Done.
- **Extras fade.** `steps`: e.g. $5 by 4:00, $3 by 5:30, then an Extra nobody started expires; an **Owed** one (cleaning up her own mess) never expires: it pays nothing after the last step but stays on the list.
- **Weekly tasks**: full Merit through `dueDay`, half the next day, then they leave the list and count as missed in the report. Send an Owed task when one lingers.
- **Cash isn't capped** (Chris). Dollars come from paid Extras, approved pitches and Merit swaps.
- **Screen time** is the top reward: weekend only, capped by `screenCapMin`, booked by the kid and confirmed by a parent; family time and obligations come first. Folding laundry in front of a show is quiet free screen time: never mention it in the app.
- **Homework needs a real sign-off**: the tutor's report or a parent's tap. **Tutoring has no fixed days** (Chris, Dec 16, 2026: the tutor may help both girls on many days): Tonight's check has **Log tutoring · <name>** for each girl every night; it opens the report form (**No session** closes it unsaved). Her Today shows the report once it's logged. Respect toward the tutor matters.
- **Nightly check**: parents confirm the day in one tap or send items back with **Not quite** (back on her list with the note, amount comes off).
- **Other apps tick tasks** on the kid's own phone only (same origin, read only): Ad Astra (Sedona) / Wayfinder (River) IndexedDB `<ns>db` → study and reading minutes; Howler Pack `pack_data` → any workout; Wonder Jar `wonderjar_data` (and its IndexedDB copy `wonderjar_db`, since Dec 17, 2026) → ticks “Wonder Jar happy thought” (+5; only the entry's date is read, never its words). `readIDB` checks `indexedDB.databases()` first and aborts any upgrade, so it can **never create** another app's database.
- **Themes**: clean default; each person picks Scrapbook, Pencil, Crochet, or (v10) **Crayon** (ruled paper, waxy borders and buttons in her family Color via `--mine`, darkened 15% so white text passes), **Water** (sky-to-sea gradient, frosted cards, drop checkboxes; eyebrows sit on white pills so they stay readable over dark water) or **Diner menu** (checkered border, Lobster titles, Oswald labels, red buttons). Mockups on the design canvas.
- **One parent passcode for every phone** (Chris, Dec 16, 2026: “don't I NOT want them to access parental views?”). It's a synced record set from a parent's Settings. A girl's phone can never create it (Parent view says to ask Mom or Dad), has no “stop asking” option, and answering a parent's name to “Whose phone is this?” needs it once it exists. A joined phone pulls before asking whose it is, so the passcode is already there. It deters; it isn't real security.
- **Stitch is the girls' starting point for school** (Chris, Dec 16, 2026: “a central app that is affected by the others … helps them do as little as possible to get moving”). The School card on Today shows her study app's daily note (`week-note.json`, same site), tests in the next 14 days (`assess` with no score) and reviews due (`miss` records, which have no `date`, only `due`), with **Continue studying** (`#thread`) and **N to review** (`#growth`). App tasks deep-link (`deepLink`): study → `#thread`, reading → `#reading`, Pack → `../howler-pack/#log`, Wonder Jar → `?kid=`. Routines carry `how` (“What's expected”), shown on Next up and in the sheet homework opens; parents edit it under Routines. Her phone writes `school_<kid>` (tests, due, daily) so parents see it in her view.
- **Parent overrides, a check and balance** (Chris, Dec 16, 2026: “they'll just read and then they'll let me know … parental overrides for anything that the apps didn't bring over”). Tapping any task in a girl's view (`parentTaskSheet`): **Mark done for her** (minutes optional, amount editable; sets `byParent`, verified, and signs off homework), **Excuse it** (`status:'excused'` + `why`: off her list, out of the report's counts, can be put back), or the note/boost sheet; a done task can have its amount changed, be confirmed, or go back with Not quite. A girl can say **“I did it without the app”** on study, reading and Pack tasks (`claimed`, `claimMin`): it shows as waiting, sorts first in Tonight's check, and **counts only once a parent confirms** (`counts()`). **Adjust her Bank** writes an `adjust` record, never a silent edit.

## v6 (Dec 16, 2026)

- **Other apps open in a new tab** (Chris: closing it should land back in Stitch). Every cross-app link is `target:'_blank'`, `rel:'noopener'`, and `openApp()` uses `window.open`, falling back to the same tab only if a pop-up is blocked.
- **Report drill-down.** Each category row in the weekly report opens `catSheet`: every task in it that week, with its date and `statusOf()` (done time, how long, by her app / marked by a parent / claimed / checked; or Missed, Excused, Sent back).
- **Timing over time.** Under each girl's report, `timingList()` lists every task she has ever timed with Start → Finished (all time, not just the week), its average and last time, and a trend (`trendOf`: last 3 against the 3 before, ±10% → faster / slower / steady). Tapping one opens `timingSheet()`: a bar chart of the last 12 times (one series, accent bars, hover label per bar) and every time listed underneath.
- **Tutoring earns points for respect and effort** (Chris: respect toward the tutor and a better tutoring experience). Rates are in Settings. Since v7 there are no fixed tutoring days and no pre-session card: the report appears on her Today once a parent logs it.

## v8 (Dec 16, 2026)

- **Points** (Chris): Howler Pack updated is a check-in worth **1** (it doesn't need to be daily); **Wonder Jar happy thought** is a new evening task worth **5** (`auto:'jar'`, category Heart). `seedLibrary` moves an existing library once (`seeded_v8`): the Pack from 10 to 1 only if a parent hadn't changed it, and adds the Jar task.
- **“A good listener”** joins the Caught being… list.
- **Partial credit and quality** (Chris: “she made her bed, but it's sloppy… see the trends”). Tonight's check rates each done item **Good** (full), **Partly** (`partialPct`, 50% by default, in Rates; keeps `fullAmt` so it can be changed back) or **Not quite** (back on her list; `redone` counts). All good · confirm marks the rest Good. Tasks her app checked only get Not quite. She sees “Partial credit” on the task. The report's **How well · all time** list shows each rated task's dots and trend (`qualityTrend`: always good / never fully / getting better / slipping / steady), and tapping one lists every rating with the note from a redo.

## v9 (Dec 17, 2026)

- **Kudos**: “hardworking” joins the list (`KUDOS_TRAITS`), and a parent can pick several: each adds the kudos rate (kind + hardworking + a good listener = +30).
- **Family Colors** (Chris: in the parent view it was hard to tell the girls apart). Each person wears the Red Rising Color they picked in the Howler Pack (`HOUSES`, same hex values as the Pack). `syncColors()` at boot copies `member_<id>.house` from the Pack's `pack_data` into `profile_<id>.house`, so every phone shows it even without the Pack; before that, the Pack's defaults (`HOUSE_DEFAULT`: Chris Red, Kat Obsidian, Sedona Violet, River Copper). Shown as a swatch and colored edge on the Family tiles, her parent view, Tonight's check and the report. Names stay in the text color.
- **Partial credit has a reason**: Partly opens a sheet asking “What would make it full credit?” (optional, `partialWhy`); she sees “Partial credit: …” on the task, and the quality sheet shows it.

## v10 (Dec 17, 2026)

- **Weekly tasks can check themselves, and minutes add up** (Chris switched Weekend reading to Weekly). A weekly instance carries `auto` and `target`; `autoProgress` sums every day of the cycle so far (`autoProgressOn` per day), so 18 min Saturday + 15 Sunday meets a 30-min weekend goal. A Daily task on Sat + Sun still counts each day on its own.
- **Three new themes**: Crayon, Water, Diner menu (see Themes above).

## v11 (Dec 17, 2026)

- **Lock activity** (Chris: “after a point we should not be able to delete activity”; he chose a parent's tap over a date). Settings → Start fresh has **We're using Stitch for real · lock it**. It writes the synced `locked` record; from then on `freshCard()` shows “Activity is locked” with who and when, and `startFresh()` refuses. No screen can remove the lock, and `lock` isn't in `ACTIVITY`. Single fixes (Not quite, Excuse it, Adjust her Bank, Undo) still work, and each leaves a record.

## v12 (Dec 17, 2026)

- **Passing** (Chris: “an option for if the kid wants to pass on the task”; he chose Extras + ask-to-skip routines, and passed Extras back to the parents).
  - **Extras** (not Owed): **Pass on this one** (Next up's Later sheet, the task screen, the expect sheet) with an optional reason → `status:'passed'`, `passedBy`, `passWhy`; it leaves her list. Parents get it in Needs you / Tonight's check (`passedDecision`): edit the price and **Offer to** either girl (a fresh open Extra, steps dropped, `offeredAfterPass`), or **Drop it** (`status:'dropped'`). `gone()` keeps both off every list.
  - **Routines and weekly tasks**: **Can't today? Ask to skip** needs a reason → `status:'skipask'`, `skipWhy`; it stays on her list as “waiting”. Parents (`skipDecision`): **Yes, skip it** → excused with “Skip OK: <reason>”; **No, it's still on** → back to open with `skipNo` (she sees “still on today”).
  - Owed tasks can't be passed or skipped (`canPass`, `canAskSkip`).

## v13 (Dec 17, 2026)

- **Sunday weekly summary** (Chris). `weekStats(kid, wk)` gathers the week (Merit and cash earned, % done with the change from last week, best and weakest category with 3+ tasks, on-time, quality, tasks that got faster, kudos traits, tutoring, unfinished weekly tasks that started that week, skips and passes). `summarySheet(kid, wk, forParent)`: for her “What went well” then at most two “Next week, try”; for parents “Wins”, up to four “Room to grow”, skip/pass/redo counts and Full report. `summaryCard` shows on her Today and on the parents' Family view on **Sunday (this week) and Monday (the week just ended)**, hideable per week on that device (`sum_seen_…`). Every report card has **Weekly summary ›**.

## v14 (Dec 17, 2026)

- **Tonight shows each girl's whole day** (Chris: Tonight said “0 things done” though River had ticked things off). Per girl: a heartbeat line (`phoneLine`: “River's phone last synced 4:32 PM · v14”, amber after 36 h, or “No word from her phone yet… open the join link on it”), **everything done today** (`doneRow`: time, took, by her app / claimed / marked by a parent; unchecked rows have Good / Partly / Not quite, homework has Sign off, checked rows show ✓ and open the parent task sheet), and **Still to do** (`todoRow`, sorted by slot then due time, late ones say so; first 5, then Show all). Parent screens pull every 2 minutes while open.
- Likely cause of the empty Tonight: a girl's phone that isn't in family sync keeps its ticks to itself. The heartbeat makes that visible.
- **Tutoring report folds** to one line once saved (Edit reopens it).
- **More stitches in Crochet**: buttons, chips, pills, notes, fields, the nav, sheets, eyebrows, the title underline and stitched check marks.
- **Icon**: a blue circle with a stitched ring and a stitched yellow check (`icon.svg`); `icon-maskable.svg` plus PNGs (`apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) for home screens. All in the SW shell.

## v15 (Dec 17, 2026)

- **Workouts someone else logged count** (Chris: Sedona moved, family logged it, but Stitch sent her into the Pack). `packRecords()` merges the phone's `pack_data` with a read-only GET of the Howler Pack's family Gist (`pack_gist_id` / `pack_gist_token`, JSON strings in localStorage, file `howler-pack.json`), at most every 3 minutes (`PACK_REMOTE`), newest `updatedAt` wins; offline or refused, the phone's copy still counts. Like Fuel, Stitch never writes to it. **Don't rename those keys in the Pack without updating Stitch.**
- **Tapping an app task opens its sheet** instead of jumping into the app: the deep link, plus **I moved, but it's not in the Pack** / **I did it without the app** (counts once a parent confirms) and the pass/skip link. Parents can still **Mark done for her** from Tonight's Still to do.

## v16 (Dec 17, 2026)

- **Saves even when the phone's storage is full** (Chris: Sedona tapped Brush your teeth, got “+5”, could do it again and again, and nothing reached the parents). Every family app on ortizzle.github.io shares one ~5 MB localStorage (Ad Astra moved out in Oct 2026 because it filled up). When it's full, Stitch's writes failed silently: the tap looked done until the app reopened, and if it was full when she joined, the sync keys didn't save either, so nothing synced. Reproduced in `tools/test_storage.js`.
- `KV` is an IndexedDB key–value store; `loadDB()` (first thing in `boot`) reads it, merges any old `stitch_data` from localStorage once and removes it (freeing the shared space). `Data.save` writes immediately on every change (no debounce: a kid who taps and closes must not lose it). `Store.set` falls back to IndexedDB when localStorage refuses, and `Store.get` reads it, so sync keys survive a full localStorage. Opening or reading IndexedDB gives up after 3 s and falls back to localStorage; a failed read is never written back as an empty store. If nothing can save, a red card says so (`Store.failed`).
- After updating, a phone whose sync keys were lost needs the join link again: Tonight's “No word from her phone yet” line shows which.

## v17 (Dec 17, 2026)

- **Routines, by who does them** (Chris: “both girls' tasks, then each girl in a separate section… an easier way to read”). Two tiles on top (each girl's routine count, today's most Merit and the weekly Merit), then **Both girls**, **Sedona only**, **River only**, each a list edged in that girl's Color and grouped Morning / After school / Evening / Anytime / Weekly. Rows (`routineRow`) show only what differs from a plain every-day task (days, on-time bonus, checks itself with each girl's minutes, sign-off). Paused routines sit behind a button at the bottom. (With two girls every routine is either both or one; a third child would need a section for each pair.)
- Reads Wonder Jar's new IndexedDB copy too (see the Other apps rule).

## v18 (Dec 17, 2026)

- **Reads the Howler Pack's IndexedDB copy** (Pack storage plan, step 2). `packRecords()` merges `pack_data` (localStorage) with `pack_db`'s `data` (newest `updatedAt` wins) and falls back to `pack_db`'s `gist_id` / `gist_token` when localStorage lacks them. `readIDB(name, key)` takes an optional key and still never creates a database.

## v19 (Dec 17, 2026)

- **A tick after an Undo sticks** (Chris: River's Feed Sunny gave the toast but no points and stayed on the list). Undo on a routine she had never touched deletes that day's record (a tombstone), and `patch()` copied the tombstone's `deleted: true` onto every later write, so each tap saved a done record nobody could see. `patch()` now starts fresh from `{ id, type }` when the record is a tombstone. A parent's Clear all activity left the same trap for that day.
- **Undo goes back to open** (Chris: “an undo should go back to open. The kid can select to skip or do later instead”). The toast's Undo restores the record as it was (e.g. started) or, for a task she hadn't touched, saves it as `open` via `undoTask`; it never deletes. Skipping and leaving it for later stay her separate choices.

## v20 (Dec 17, 2026)

- **Late and due-soon tasks stand out on Tonight's check** (Chris: “shaded or signified… for quick spotting… chat with the girls about outstanding items”). `deadlineAt(r)`: the `by` time, else the last step of an Extra, else the end of its slot (Morning 9:00, After school 6:00, Evening 9:30, Anytime 11:59), else the weekly due day's end. `urgency(r)` is `late` past it (or carried from an earlier day), `soon` within `SOON_MIN` (60 min), never for skip requests. Still to do rows get a red or amber tint with an edge and a **LATE** / **DUE SOON** flag before the title, and each girl's header adds “· N late”. **Late first, then due soon** (Chris: “move timely requirements to the top”): Tonight's Still to do sorts by urgency before slot, and her own Today has a **Do these first** group (tagged, late before due soon) above the time-of-day groups, which no longer repeat those tasks; Next up says “late · was due …” or “due soon”. A weekly task is only late after its due day. Test: `tools/test_urgency.js` (clock pinned to 5:47 PM).

## v21 (Dec 17, 2026)

- **The Bank works like a bank** (Chris: “Merits are the credits she earns that can be transferred to cash or screen time. Eventually maybe other items… what does she want to do with her merits? … how much… what's possible and what she has earned”; and “if she banks money or screen time, it needs to be approved… an opportunity for it to be rebanked”). A first try with free swaps in every direction was replaced before it went live.
  - **Her balance first** (`bankHero`): Merit in her bank, earned this week and in all (`earnedTotals`), and “Could be $6 or 1 h screen time” (`couldBe`).
  - **Withdraw** (`withdrawCard`): “What do you want to do with your Merit?” → a tile per reward in `WITHDRAW` (Cash, Screen time; add a row there for a new reward) → how much (− / +) → **Ask Mom or Dad**. That writes a swap with `status:'asked'`; `bank()` takes the Merit off and counts it as `held`, giving nothing yet. Parents answer in Needs you (`withdrawDecision`): **Yes** (`ok`) or **Not this time** with an optional note (`no`: the Merit is back in her bank). She can cancel a waiting request (`cancel`). Her answers show under **Your requests** for 7 days.
  - **Put it back** (`walletCard`, `rebank`): cash or screen time she was given and hasn't used (booked time and paid-out cash can't) goes back into Merit at the same rate, no approval.
  - No direct cash ↔ screen time.
- **Saving for a goal** (Chris: “praise and encourage her saving for cash toward specific goals and desires”). `goalCard`: progress counts her Merit (at the cash rate) plus her cash (`goalCents`), so saving Merit counts; stars at 25 / 50 / 75 / 100% with a line of praise (`goalPraise`), what's left in dollars and Merit, and “about N weeks at your pace” (last 4 weeks, `goalPace`). Her Today shows a one-time cheer when she passes a milestone (`goalMilestone`, seen per phone). Withdrawing screen time with a goal set says the goal would wait a little longer; withdrawing cash doesn't, since cash still counts.
- **Three choices, and savings that lock in** (Chris, same day: “1 cash for some requirement like a book fair… 2 a transfer to screen time… broken down into how many minutes… 3 put towards the savings for the big goal… put away over time and sort of lock that in”). `WITHDRAW` is Cash (asks **What's it for?**: Book fair, A book, A toy, Something else; saved as `for`, parents see it), Screen time (shows Merit a minute, `perMinute()`), and **Save for <goal>** (`to:'save'`, no approval, confetti and “Saved $4. 28% of the way to …”). `bank()` keeps a `saved` pool. Her cash can go to savings too (`cashToSavings`, **Save $1** under Yours to use). Savings are locked: **Need some early?** asks a parent with a reason (`askFromSavings`, held as `heldSaved`; a no puts it back in savings). The goal card now counts only locked savings (`goalCents`), with the pace from what she saved over the last 4 weeks; at 100% she gets **Use my savings for <goal>**, and a parent's Yes marks the goal `done`, so the card celebrates (“You saved up for …”, 14 days) and asks what's next.
- **Interest on savings** (Chris, option A: “I really like the idea of actually displaying interest”; no cap for now, “revisit that as the amount grows”). Every Sunday at 8 PM (`INT_HOUR`) what's locked in savings earns `interestPct` (2%), rounded to the cent, at least 1¢. `accrueInterest()` (boot, after sync, on reopen) writes one `interest` record per girl per finished week from her first deposit on; its id is deterministic, so two phones can't pay twice, and a removed one is never re-paid. `savedAt(kid, t)` gives her savings at that moment; money she has asked to take out doesn't earn. Interest goes into savings, so it compounds. `interestCapDollars` in Rates (0 = no cap) limits it to the first $N when set. Shown on the goal card (“🌱 Your savings grow 2% every Sunday · This Sunday: +$0.19 · You’ve earned $0.38 so far”), a what-if (`interestSooner`: “If you lock in $2.50 a week, interest gets you to Earbuds 1 week sooner”), a Monday cheer on her Today (`interestCheer`, once), the ledger (🌱 Interest · 2% on $10), and **Your savings, week by week** (`savingsChart`): a stacked bar per week, what she put in (green `#1F7A55`) with interest on top (gold `#E3A21A`, 2px gap), the total on the latest bar, a hover label per week, and a legend with both amounts (the gold is under 3:1, so the numbers are always written out). Colors checked with the dataviz validator.
- **Screen time: 30 minutes at a time, at most 2 h a request** (Chris). `WITHDRAW` screen `maxN: 4`; the stepper stops at 2 h and `askWithdraw` refuses more.

## v22 (Dec 17, 2026)

- **Where saving leads** (Chris, option C over a higher rate: “the lesson is more valuable that way”; a table showed 9–12% a week compounding to $10k–$34k in a year at $10 a week, so the rate stays 2%). Under the savings chart, `projectionCard`: chips for $2 / $5 / $10 a week and her own pace, then “In a year you’d have $935, and $409 of it is interest the bank paid you” and the 6-month figure (`project(kid, perWeek, weeks)`: her current savings plus weekly deposits and Sunday interest, honoring a cap if one is set; whole dollars). Raising the rate is a Rates setting; check the table first.
- **🧮 Plan your earnings** (Chris: “a calculator too, so the girls can project their earnings”). A button under her balance opens `calcSheet`: Merit she earns a week (− / + by 25, or **Your pace** from the last 4 weeks, `weeklyMeritPace`, or **Everything on your list**, `weeklyMeritAll`: every routine, every time), how much she saves (0–100%), for how long (1 month to 1 year). `calcPlan` shows what she'd have saved with the interest part (`project`), the Merit left to spend as cash or screen time, and when she'd reach her goal. Says it's a plan, not a promise.
- **Routine edits stick** (Chris: “I've updated the name of the hair routine and it reverts each time I go back to the app”). `seedLibrary()` runs at boot before the first pull and stamped the starter routines “now”, so any phone that started empty (joining, or storage that can't keep anything) put the defaults back as the newest records and the merge overwrote parents' edits in the Gist. The starter routines and seed flags are now stamped `updatedAt: 1`: they only fill in what's missing. Test: `tools/test_routine_edit.js` (two phones and a stubbed Gist; it failed before the fix). An edit lost before this has to be made once more.

## v23 (Dec 17, 2026)

- **👀 See her screens** (Chris: “an easier way for me to see the girls' view… settings, select their environment… parent code… re-switch my name back”). Her parent view has **👀 See Sedona's screens**: `peekAt(kid)` sets `PEEK`, so `me()` is her (her theme, her Today / Bank / Me tabs) while `realMe()` stays the phone's owner and `parentMode()` is false. A dark bar on top (`.peekbar`) says “Sedona's screens · just looking” with **Back to me** (`peekEnd`, straight to her parent view, no passcode); her Me tab's Parent view button does the same. It's read-only: `put`/`del` refuse while peeking, a toast says “Just looking…” (and replaces any success toast that would follow; no confetti), and boot / reopen / interest use `realMe()` and skip while peeking. Minutes her study and Pack apps report live on her phone, so “0 of 15 min” on a self-checking task can differ from what she sees.

## v24 (Dec 17, 2026)

- **The calculator takes typed amounts** (Chris: “calculators where they can enter in amounts”). `calcSheet` has three number boxes, **Merit I earn a week**, **For how many weeks** (up to 520) as typed boxes with quick buttons (Your pace / Everything on your list; 1 month … 1 year), and how much she saves as a **slider** (0–100% in 5% steps, “🎯 Save 200 (40%) · Spend 300 💵📺”; Chris: “show what the variety of the merits can do”). Above the slider, **Each week, 500 Merit could become** three tiles: $ saved, $ cash, screen time, at the current rates. Only the answer redraws as she types, so the box keeps focus. Same `calcPlan` / `project` maths as before.

## v25 (Dec 17, 2026)

- **Ask to skip / Pass, in plain sight** (Chris: “I'm not seeing where it says pass on a task. I just see done and later”). It used to hide behind Next up's **Later** sheet. Now **Later** just moves on, and under Done / Later the card shows **Can't do it today? Ask to skip ›** (routines) or **Don't want this one? Pass on it ›** (Extras), opening `passSheet`. Owed tasks show neither. A task further down the list reaches Next up when she taps Later on the ones above it.

## v26 (Dec 18, 2026)

- **Every task offers Done or Ask to skip** (Chris: “if someone wants to do a task that's shown later … only during the next up task can you actually select later, let alone to skip it”). Tapping a row in her list used to tick it at once unless the routine had a “What's expected” note; now every row opens `expectSheet`: what's expected (if any), **Done · +N** (or the self-checking app's options), and a full-size **Can't today? Ask to skip** (routines) / **Pass on this one** (Extras). Timed tasks and tasks needing a photo still open their task screen; Next up keeps its one-tap Done. One extra tap per task in exchange for a consistent choice.

## v27 (Dec 18, 2026)

- **Swipe right: didn't do** (Chris, on Tonight's Still to do: “Maybe I can swipe right for didn't do”). `swipeRight(row, label, onSwipe)` wraps each Still to do row: a drag that starts sideways slides the row over a red “✕ Didn't do” strip (solid red once past 90 px); letting go there calls `markMissed(r)` (`status:'missed'`, `missedBy`, `missedAt`, toast with Undo). A short drag snaps back; a vertical drag scrolls (`touch-action: pan-y`); a tap still opens the task sheet, which now also has **✕ Didn't do today**. The header says “swipe right → didn't do”. Marked tasks leave Still to do for a **Didn't do · N** list with Undo per row (`unMiss`). `missed(r)` keeps them off her list, Next up, carry-over and late/due-soon; she sees one line, “Marked didn't do today: … Talk to Dad if that's not right.” It earns nothing and isn't excused, so the report counts it as missed (`statusOf`: “Didn't do · marked by Dad”).
