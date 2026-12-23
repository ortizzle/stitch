// Stitch smoke test: node tools/test_smoke.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/fonts|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(400);
  ok(await p.locator('text=Whose phone is this?').count() > 0, 'fresh start asks whose phone');
  // a sibling app's data on this phone: River logged a workout today
  await p.evaluate(() => { const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Phoenix' }).format(new Date()); localStorage.setItem('pack_data', JSON.stringify({ records: { w1: { id: 'w1', type: 'workout', member: 'river', date: d, min: 25, act: 'walk' } } })); localStorage.setItem('wonderjar_data', JSON.stringify({ records: { e1: { id: 'e1', type: 'entry', kidId: 'river', date: d, text: 'secret' } } })); });
  await p.click('.modal-box button:has-text("River")'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => all('task').length === SEED_TASKS.length), 'routine library seeded');
  ok(await p.locator('.next').count() === 1, 'Next up card shows');
  ok(await p.evaluate(() => { const r = listFor('river', AZ.today()).find(x => x.taskId === 'task_pack'); return r && isDone(r) && r.auto_done; }), 'Howler Pack task ticked itself from pack_data');
  ok(await p.evaluate(() => { const r = listFor('river', AZ.today()).find(x => x.taskId === 'task_pack'); return r.earned === 1; }), 'Howler Pack is worth 1');
  ok(await p.evaluate(() => { const r = listFor('river', AZ.today()).find(x => x.taskId === 'task_jar'); return r && isDone(r) && r.earned === 5 && !JSON.stringify(DB.records).includes('secret'); }), 'Wonder Jar ticks itself for 5 and its words never reach Stitch');
  // tap a routine row → done, persists, undo works
  const row = p.locator('.item:has-text("Bed crisp 👌")');
  if (await row.count()) { await row.first().click(); await p.waitForTimeout(150);
    ok(await p.locator('.modal-box button:has-text("Done · ")').count() === 1 && await p.locator('.modal-box button:has-text("Ask to skip")').count() === 1, 'tapping a task in the list offers Done and Ask to skip');
    await p.click('.modal-box button:has-text("Done · ")'); }
  else await p.click('.next .btn.big');
  await p.waitForTimeout(200);
  const doneN = await p.evaluate(() => listFor('river', AZ.today()).filter(isDone).length);
  ok(doneN >= 2, 'tapping a task marks it done');
  await p.reload(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => listFor('river', AZ.today()).filter(isDone).length) === doneN, 'done survives reload');
  // bank: merit from done tasks
  const merit = await p.evaluate(() => bank('river').merit); ok(merit > 0, 'Bank shows earned Merit: ' + merit);
  // parent sends a timed dollar extra with steps to River, via the engine
  await p.evaluate(() => { const n = Date.now(); put({ id: 'x_t1', type: 'inst', kind: 'extra', kid: 'river', title: 'Car clean', pay: 'usd', merit: 500, steps: [{ at: n + 3600e3, amt: 500 }, { at: n + 7200e3, amt: 300 }], est: 40, date: AZ.today(), sent: true, from: 'chris', status: 'open' }); render(); });
  ok(await p.locator('.next .ti').innerText() === 'Car clean', 'parent-sent extra goes to the top of Next up');
  await p.click('.next .btn.big'); await p.waitForTimeout(200);
  ok(await p.locator('text=Start · lock in $5').count() === 1, 'timer screen offers Start · lock in $5');
  await p.click('text=Start · lock in $5'); await p.waitForTimeout(1300);
  { await p.waitForFunction(() => /^0:0[1-9]$/.test((document.getElementById('clock') || {}).textContent || ''), null, { timeout: 4000 }).catch(() => {}); const c = await p.locator('#clock').innerText(); ok(/^0:0[1-9]$/.test(c), 'stopwatch runs after Start (' + c + ')'); }
  await p.click('text=Finished'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => { const r = get('x_t1'); return r.status === 'done' && r.earned === 500 && r.took === 0; }), 'Finished keeps the locked $5 and records the time');
  ok(await p.evaluate(() => bank('river').cents) === 500, 'Bank money shows $5');
  // lock window passed → drops a step
  await p.evaluate(() => { const n = Date.now(); put({ id: 'x_t2', type: 'inst', kind: 'extra', kid: 'river', title: 'Slow job', merit: 20, steps: [{ at: n + 3600e3, amt: 20 }, { at: n + 7200e3, amt: 10 }], est: 10, date: AZ.today(), status: 'started', startedAt: n - 3600e3, lockedAmt: 20, lockUntil: n - 1 }); finishTask(get('x_t2')); });
  ok(await p.evaluate(() => get('x_t2').earned) === 10, 'finishing after the lock window drops one step');
  // expired extra disappears; owed stays
  await p.evaluate(() => { const n = Date.now(); put({ id: 'x_e', type: 'inst', kind: 'extra', kid: 'river', title: 'Gone', merit: 5, steps: [{ at: n - 60e3, amt: 5 }], date: AZ.today(), status: 'open' }); put({ id: 'x_o', type: 'inst', kind: 'extra', kid: 'river', title: 'Owed one', owed: true, merit: 5, steps: [{ at: n - 60e3, amt: 5 }], date: AZ.today(), status: 'open' }); go('today'); });
  ok(await p.locator('text=Gone').count() === 0 && await p.locator('text=Owed one').count() > 0, 'expired extra hides, owed one stays');
  // swap and delete-with-tombstone
  await p.evaluate(() => { for (let i = 0; i < 3; i++) put({ id: 'k' + i, type: 'kudos', kid: 'river', by: 'kat', trait: 'kind', amt: 60, date: AZ.today(), at: Date.now() }); go('bank'); });
  await p.evaluate(() => { askWithdraw('river', 'screen', 1); const s = all('swap').find(x => x.status === 'asked'); patch(s.id, { status: 'ok', answeredBy: 'kat', answeredAt: Date.now() }); });
  ok(await p.evaluate(() => bank('river').screen === blockMin()), 'withdraw Merit for one screen block, once approved');
  await p.evaluate(() => { del('k0'); }); await p.reload(); await p.waitForTimeout(300);
  ok(await p.evaluate(() => DB.records.k0.deleted === true && !get('k0')), 'delete is a tombstone and stays deleted after reload');
  // weekly fade
  ok(await p.evaluate(() => { const t = get('task_fold'); const r = routineFor(t, 'river', '2026-12-19'); return payNow(r, AZ.at('2026-12-20', '20:00')) === 30 && payNow(r, AZ.at('2026-12-21', '20:00')) === 15 && routineFor(t, 'river', '2026-12-22') === null; }), 'weekly fold: full Sun, half Mon, then leaves the list');
  ok(await p.evaluate(() => AZ.weekKey('2026-12-20') === '2026-12-14' && AZ.weekKey('2026-12-21') === '2026-12-21'), 'weeks run Monday to Sunday');
  // parent side: sample data screens
  await p.evaluate(() => { Local.set('me', 'chris'); go('family'); });
  await p.click('text=Preview with sample data').catch(async () => { await p.evaluate(() => go('settings')); await p.click('text=Preview with sample data'); });
  await p.waitForTimeout(300);
  for (const v of ['family', 'check', 'library', 'report', 'settings']) { await p.evaluate(v => go(v), v); await p.waitForTimeout(150); ok(await p.locator('#app h1').count() > 0, 'parent screen renders: ' + v); }
  await p.evaluate(() => go('check'));
  ok(await p.locator('text=Organize the garage shelves').count() > 0, 'pitch waits in tonight\'s check');
  await p.evaluate(() => { Local.set('how_parent_n', '3'); go('family'); }); await p.click('text=+ Send a task'); await p.waitForTimeout(200);
  ok(await p.locator('.modal-box >> text=Quick picks').count() > 0, 'send sheet opens');
  await p.click('.modal-box [aria-label="Close"]');
  // wide content check at 390px
  for (const v of ['family', 'check', 'report', 'kid']) { await p.evaluate(v => go(v, { kid: 'sedona' }), v); const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 390, 'no sideways scroll on ' + v + ' (' + w + ')'); }
  const small = await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.height && r.height < 40 && !b.classList.contains('link'); }).map(b => b.textContent.trim().slice(0, 20)));
  ok(small.length === 0, 'tap targets ≥ 40px ' + JSON.stringify(small));
  // Start fresh clears activity but keeps routines and settings
  await p.evaluate(() => exitPreview()); await p.waitForTimeout(300);
  const before = await p.evaluate(() => ({ t: all('task').length, a: all('inst').length + all('swap').length }));
  await p.evaluate(() => startFresh());
  const after = await p.evaluate(() => ({ t: all('task').length, a: all('inst').length + all('swap').length + all('kudos').length, tomb: Object.values(DB.records).filter(r => r.deleted).length }));
  ok(before.a > 0 && after.a === 0 && after.t === before.t && after.tomb >= before.a, 'Start fresh clears activity with tombstones and keeps routines');
  // The passcode: a girl's phone can never create it; once a parent sets it, it's one synced record
  await p.evaluate(() => { Local.set('me', 'sedona'); PARENT_UNLOCKED = false; go('me'); });
  await p.click('button:has-text("Parent view")'); await p.waitForTimeout(200);
  ok(await p.locator('.modal-box >> text=Ask Mom or Dad').count() === 1 && await p.locator('.modal-box input').count() === 0, 'with no passcode, a girl\'s phone cannot set one');
  await p.click('.modal-box button:has-text("OK")');
  await p.evaluate(async () => { put({ id: 'passcode', type: 'passcode', hash: await sha('2468'), by: 'chris' }); });
  await p.click('button:has-text("Parent view")'); await p.waitForTimeout(200);
  ok(await p.locator('.modal-box >> text=Stop asking').count() === 0, 'no "stop asking" on a girl\'s phone');
  await p.fill('.modal-box input', '1111'); await p.click('.modal-box button:has-text("Open")'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !parentMode()), 'wrong passcode keeps her out');
  await p.fill('.modal-box input', '2468'); await p.click('.modal-box button:has-text("Open")'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => parentMode() && DB.records.passcode && !localStorage.getItem('stitch_pass_hash')), 'right passcode opens the parent view; the code lives in synced data only');
  await p.evaluate(() => { Local.set('me', ''); PARENT_UNLOCKED = false; ownerPicker(); }); await p.waitForTimeout(150);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => me() === '') && await p.locator('.modal-box >> text=Parent passcode').count() === 1, 'answering "Chris" on first launch needs the passcode');
  // Me tab: links to her own apps; Sedona gets Ad Astra, River gets Wayfinder
  await p.evaluate(() => { PARENT_UNLOCKED = false; Local.set('me', 'sedona'); go('me'); });
  const sl = await p.$$eval('a.item', as => as.map(a => a.getAttribute('href')));
  await p.evaluate(() => { Local.set('me', 'river'); go('me'); });
  const rl = await p.$$eval('a.item', as => as.map(a => a.getAttribute('href')));
  ok(JSON.stringify(sl) === JSON.stringify(['../ad-astra/', '../howler-pack/', '../wonder-jar/?kid=sedona']) && JSON.stringify(rl) === JSON.stringify(['../wayfinder/', '../howler-pack/', '../wonder-jar/?kid=river']), 'Me tab links each girl to her own apps');
  ok(await p.locator('a.item:has-text("Howler Pack") >> text=✓ linked').count() === 1, 'an app with data on this phone shows as linked');
  // School: Sedona's Ad Astra data on this phone feeds her School card, deep links and a summary for parents
  await p.evaluate(() => new Promise(res => { const r = indexedDB.open('adastra_db', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { const db = r.result, today = AZ.today();
    const data = { records: { a1: { id: 'a1', type: 'assess', title: 'Physics test · Dynamics', date: AZ.addDays(today, 2), score: null }, a2: { id: 'a2', type: 'assess', title: 'Old quiz', date: AZ.addDays(today, -3), score: null },
      m1: { id: 'm1', type: 'miss', due: today }, m2: { id: 'm2', type: 'miss', due: today }, m3: { id: 'm3', type: 'miss', due: AZ.addDays(today, 4) }, l1: { id: 'l1', type: 'log', mode: 'quiz', date: today, seconds: 1500 } } };
    const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(data, 'data'); tx.oncomplete = () => { db.close(); res(); }; }; }));
  await p.evaluate(async () => { PARENT_UNLOCKED = false; Local.set('me', 'sedona'); await readBridges('sedona'); applyAuto('sedona'); shareSchool('sedona'); go('today'); });
  await p.waitForTimeout(200);
  ok(await p.locator('.card:has-text("School") >> text=Physics test · Dynamics').count() === 1 && await p.locator('text=Old quiz').count() === 0, 'School card shows the upcoming test, not past ones');
  ok(await p.locator('a[href="../ad-astra/#thread"]').count() >= 1 && await p.locator('a[href="../ad-astra/#growth"]:has-text("2 to review")').count() === 1, 'School card links to the next lesson and the 2 due reviews');
  ok(await p.evaluate(() => { const r = listFor('sedona', AZ.today()).find(x => x.taskId === 'task_study'); return AZ.weekday(AZ.today()) % 6 === 0 || (r && isDone(r)); }), 'Study time ticked itself from 25 min in Ad Astra (weekdays)');
  ok(await p.evaluate(() => JSON.stringify([deepLink({ auto: 'reading' }, 'sedona').href, deepLink({ auto: 'pack' }, 'river').href, deepLink({ auto: 'study' }, 'river').href])) === JSON.stringify(['../ad-astra/#reading', '../howler-pack/#log', '../wayfinder/#thread']), 'tasks deep-link to the right screen in each app');
  ok(await p.evaluate(() => { const r = get('school_sedona'); return r && r.due === 2 && r.tests.length === 1; }), 'her phone shares a school summary for parents');
  ok(await p.evaluate(() => get('task_homework').how && listFor('sedona', AZ.addDays(AZ.weekKey(AZ.today()), 1)).find(x => x.taskId === 'task_homework').how), 'homework carries what’s expected');
  await p.evaluate(() => { const r = routineFor(get('task_homework'), 'sedona', AZ.addDays(AZ.weekKey(AZ.today()), 1)); expectSheet(r, 'sedona'); });
  ok(await p.locator('.modal-box >> text=What’s expected').count() === 1 && await p.locator('.modal-box >> text=signs this off').count() === 1, 'homework opens a what’s-expected sheet with the sign-off note');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  // Parent overrides: she read without the app; a claim waits for a parent; excuse; Bank adjust
  const ov = await p.evaluate(() => {
    const day = AZ.addDays(AZ.weekKey(AZ.today()), 2), find = (k, t) => listFor(k, day).find(x => x.taskId === t);
    const m0 = bank('river').merit;
    patch(find('river', 'task_reading').id, Object.assign({}, stripVirtual(find('river', 'task_reading')), { status: 'done', claimed: true, claimMin: 25, finishedAt: AZ.at(day, '19:00'), earned: 15 }));
    const pending = bank('river').merit - m0;
    const c = find('river', 'task_reading'); patch(c.id, Object.assign({}, c, { verified: true, verifiedBy: 'chris' }));
    const confirmed = bank('river').merit - m0;
    const hw = find('sedona', 'task_homework'); Local.set('me', 'chris'); PARENT_UNLOCKED = false;
    patch(hw.id, Object.assign({}, stripVirtual(hw), { status: 'excused', why: 'Sick' }));
    const exc = excused(find('sedona', 'task_homework')) && !nextUp(listFor('sedona', day)).some(x => x.taskId === 'task_homework');
    const s0 = bank('sedona'); put({ id: 'adj1', type: 'adjust', kid: 'sedona', kind: 'merit', amt: 20, reason: 'Read with Grandma', by: 'chris', at: Date.now() }); put({ id: 'adj2', type: 'adjust', kid: 'sedona', kind: 'screen', amt: 30, by: 'kat', at: Date.now() });
    const s1 = bank('sedona');
    return { pending, confirmed, exc, merit: s1.merit - s0.merit, screen: s1.screen - s0.screen, line: s1.lines.some(l => /Read with Grandma/.test(l.label)) };
  });
  ok(ov.pending === 0 && ov.confirmed === 15, '“I did it without the app” counts only once a parent confirms');
  ok(ov.exc, 'an excused task leaves her list and Next up');
  ok(ov.merit === 20 && ov.screen === 30 && ov.line, 'a parent can add Merit and screen time, with the reason in her ledger');
  await p.evaluate(() => go('kid', { kid: 'river' })); await p.click('.list .item >> nth=0'); await p.waitForTimeout(150);
  ok(await p.locator('.modal-box >> text=Mark done for River').count() + await p.locator('.modal-box >> text=Save the amount').count() === 1, 'tapping a task in her view opens the override sheet');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  // Other apps open in their own tab
  await p.evaluate(() => { PARENT_UNLOCKED = false; Local.set('me', 'sedona'); go('me'); });
  ok(await p.$$eval('a.item', as => as.length > 0 && as.every(a => a.target === '_blank' && a.rel === 'noopener')), 'app links open in a new tab');
  await p.evaluate(() => go('today'));
  ok(await p.$$eval('a[href*="../"]', as => as.every(a => a.target === '_blank')), 'every link on Today to another app opens in a new tab');
  // Tutoring earns points for respect and effort
  const tp = await p.evaluate(() => [tutorPts({ respect: 'great', effort: 'strong' }), tutorPts({ respect: 'ok', effort: 'ok' }), tutorPts({ respect: 'needs work', effort: 'low' })]);
  ok(JSON.stringify(tp) === '[25,10,0]', 'tutoring: great+strong 25, OK+OK 10, needs work+low 0');
  // Report: a category opens its tasks; timed tasks show a trend and a chart
  await p.evaluate(() => { const n = Date.now(); [50, 46, 44, 34, 30, 28].forEach((m, i) => put({ id: 'tm' + i, type: 'inst', kind: 'extra', kid: 'river', title: 'Fold laundry', merit: 10, date: AZ.today(), status: 'verified', verified: true, startedAt: n - (7 - i) * 86400e3, finishedAt: n - (7 - i) * 86400e3 + m * 60e3, took: m, earned: 10 })); Local.set('me', 'chris'); go('report'); });
  await p.waitForTimeout(200);
  ok(await p.locator('button:has-text("Fold laundry") >> text=↓ faster').count() === 1, 'timing list shows Fold laundry getting faster');
  await p.click('button:has-text("Fold laundry")'); await p.waitForTimeout(150);
  ok(await p.locator('.modal-box svg[role="img"] path').count() === 6 && await p.locator('.modal-box >> text=Every time, newest first').count() === 1, 'timing sheet draws a bar per time and lists them');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  await p.click('table.rep tr[role="button"] >> nth=0'); await p.waitForTimeout(150);
  ok(await p.locator('.modal-box .list .item').count() > 0, 'tapping a report category lists exactly what was done');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  // Tutoring has no fixed days: a parent logs it in Tonight's check whenever it happens
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); });
  await p.waitForTimeout(150);
  ok(await p.locator('button:has-text("Log tutoring · Sedona")').count() === 1 && await p.locator('button:has-text("Log tutoring · River")').count() === 1, 'Tonight\'s check offers Log tutoring for each girl');
  await p.click('button:has-text("Log tutoring · River")'); await p.waitForTimeout(100);
  for (const c of ['Yes', 'Strong', 'Great']) await p.click('.card:has-text("How did tutoring go? · River") .chip:has-text("' + c + '")');
  await p.click('.card:has-text("How did tutoring go? · River") button:has-text("Save report")'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => (get('tutor_river_' + AZ.today()) || {}).bonus === 25), 'logged session saves +25 for River');
  ok(await p.locator('button:has-text("Log tutoring · River")').count() === 0, 'River\'s button gives way to her saved report');
  await p.click('button:has-text("Log tutoring · Sedona")'); await p.click('button:has-text("No session")'); await p.waitForTimeout(100);
  ok(await p.locator('button:has-text("Log tutoring · Sedona")').count() === 0 && (await p.evaluate(() => (get('tutor_sedona_' + AZ.today()) || {}).none)) === true && await p.locator('text=No tutoring tonight · Sedona').count() === 1, 'No session is saved and shown (v28)');
  await p.evaluate(() => { PARENT_UNLOCKED = false; Local.set('me', 'river'); go('today'); }); await p.waitForTimeout(100);
  ok(await p.locator('text=Tutoring report · +25').count() === 1, 'River sees her tutoring report on Today');
  await p.evaluate(() => { Local.set('me', 'sedona'); go('today'); }); await p.waitForTimeout(100);
  ok(await p.locator('text=Tutoring report').count() === 0, 'no tutoring card on a no-session night');
  // v8: an old library moves the Pack from 10 to 1 and gains the Wonder Jar, once
  ok(await p.evaluate(() => { const pk = get('task_pack'); put(Object.assign({}, pk, { merit: 10 })); del('task_jar'); delete DB.records.task_jar; del('seeded_v8'); delete DB.records.seeded_v8; seedLibrary(); return get('task_pack').merit === 1 && get('task_jar').merit === 5; }), 'older library: Pack becomes 1, Wonder Jar added at 5');
  ok(await p.evaluate(() => { const pk = get('task_pack'); put(Object.assign({}, pk, { merit: 3 })); delete DB.records.seeded_v8; seedLibrary(); return get('task_pack').merit === 3; }), 'a Pack value a parent changed is left alone');
  // listening kudos
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('family'); kudosSheet('river'); }); await p.waitForTimeout(100);
  ok(await p.locator('.modal-box .chip:has-text("a good listener")').count() === 1, 'kudos list has a good listener');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  await p.evaluate(() => { kudosSheet('river'); }); await p.waitForTimeout(100);
  await p.click('.modal-box .chip:has-text("hardworking")'); await p.click('.modal-box .chip:has-text("a good listener")');
  ok(await p.locator('.modal-box button:has-text("Send · +30")').count() === 1, 'three kudos picked: +30');
  await p.click('.modal-box button:has-text("Send · +30")'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => { const k = all('kudos').filter(x => x.kid === 'river').pop(); return k.amt === 30 && k.trait === 'kind, hardworking and a good listener'; }), 'kudos saves all three traits for +30');
  // family Colors come from the Howler Pack
  ok(await p.evaluate(() => { localStorage.setItem('pack_data', JSON.stringify({ records: { member_river: { id: 'member_river', type: 'member', mid: 'river', house: 'Pink' } } })); syncColors(); return colorName('river') === 'Pink' && kidColor('river') === '#d44a8a' && colorName('sedona') === 'Violet'; }), 'River takes her Pack Color (Pink); Sedona keeps the Pack default (Violet)');
  await p.evaluate(() => go('family')); await p.waitForTimeout(100);
  ok(await p.evaluate(() => [...document.querySelectorAll('.famtile')].some(t => /River/.test(t.textContent) && getComputedStyle(t).borderTopColor === 'rgb(212, 74, 138)')), 'River\'s family tile wears her Color');
  // partial credit: Good / Partly / Not quite in Tonight's check
  await p.evaluate(() => { put({ id: 'qbed1', type: 'inst', kind: 'extra', kid: 'sedona', title: 'Bed crisp 👌', merit: 6, pay: 'merit', date: AZ.today(), status: 'done', finishedAt: Date.now(), earned: 6 }); go('check'); }); await p.waitForTimeout(150);
  await p.click('.item:has-text("Bed crisp 👌") button:has-text("Partly")'); await p.waitForTimeout(100);
  await p.fill('.modal-box input.f', 'Pillows on the floor'); await p.click('.modal-box button:has-text("Give")'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => { const r = get('qbed1'); return r.quality === 'partial' && r.earned === 3 && r.fullAmt === 6 && r.verified && r.partialWhy === 'Pillows on the floor'; }), 'Partly gives half (3 of 6), keeps the full amount and the reason');
  ok(await p.evaluate(() => { rate(get('qbed1'), 'good'); const r = get('qbed1'); return r.earned === 6 && r.quality === 'good' && r.fullAmt == null; }), 'changing it to Good restores the full amount');
  await p.evaluate(() => { Local.set('me', 'sedona'); PARENT_UNLOCKED = false; patch('qbed1', Object.assign({}, get('qbed1'), { quality: 'partial', earned: 3, fullAmt: 6, partialWhy: 'Pillows on the floor' })); go('today'); CTX.showDone = true; render(); }); await p.waitForTimeout(100);
  ok(await p.locator('text=Partial credit: Pillows on the floor').count() >= 1, 'she sees partial credit and why on her done task');
  // quality trend in the report
  await p.evaluate(() => { const n = Date.now(); ['partial', 'partial', 'partial', 'good', 'good', 'good'].forEach((q, i) => put({ id: 'qt' + i, type: 'inst', kind: 'extra', kid: 'river', title: 'Tidy your room', merit: 5, date: AZ.today(), status: 'verified', verified: true, quality: q, redone: i === 0 ? 1 : 0, finishedAt: n - (7 - i) * 864e5, earned: 5 })); Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('report'); }); await p.waitForTimeout(150);
  ok(await p.locator('button:has-text("Tidy your room") >> text=getting better').count() === 1, 'report shows Tidy your room getting better');
  await p.click('button:has-text("Tidy your room") >> text=getting better'); await p.waitForTimeout(100);
  ok(await p.locator('.modal-box >> text=Redone, then partly').count() === 1, 'quality sheet lists a redo and what came after');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  // weekly app tasks: Saturday + Sunday minutes add up toward one weekend goal
  ok(await p.evaluate(() => {
    put({ id: 'task_wkr2', type: 'task', title: 'Weekend reading test', kids: ['river'], weekly: true, startDay: 6, dueDay: 0, merit: 20, cat: 'school', auto: 'reading', target: { river: 30 }, active: true });
    const sat = (() => { let d = AZ.today(); while (AZ.weekday(d) !== 6) d = AZ.addDays(d, -1); return d; })(), sun = AZ.addDays(sat, 1);
    const r = routineFor(get('task_wkr2'), 'river', sun); BRIDGE.reading = { [sat]: 18, [sun]: 15 };
    const real = AZ.today; AZ.today = () => sun; const a = autoProgress(r), met = autoMet(r); BRIDGE.reading = { [sat]: 18 }; const b = autoMet(r); AZ.today = real; del('task_wkr2');
    return a === 33 && met && !b;
  }), 'weekly reading: 18 min Sat + 15 min Sun = 33, meets a 30-min weekend goal (18 alone does not)');
  // the three new themes render without sideways scroll
  for (const th of ['crayon', 'water', 'diner']) {
    await p.evaluate(t => { Local.set('me', 'sedona'); PARENT_UNLOCKED = false; put({ id: 'profile_sedona', type: 'profile', theme: t, house: colorName('sedona') }); go('today'); }, th); await p.waitForTimeout(150);
    ok(await p.evaluate(t => document.body.dataset.theme === t && document.documentElement.scrollWidth <= innerWidth + 1, th), 'theme ' + th + ' applies with no sideways scroll');
  }
  await p.evaluate(() => put({ id: 'profile_sedona', type: 'profile', theme: 'clean', house: colorName('sedona') }));
  // locking activity: Clear all activity goes away for good
  await p.evaluate(() => { Local.set('me', 'chris'); Local.set('set_open', '[]'); PARENT_UNLOCKED = true; go('settings'); }); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.querySelectorAll('.card.fold .foldhead[aria-expanded="false"]').length >= 4 && /Your theme[\s\S]*Crayon/.test(document.querySelector('#app').innerText) && /Whose phone is this\?[\s\S]*Sedona/.test(document.querySelector('#app').innerText) && !document.querySelector('#app').textContent.includes('Tokens for $1')), 'Settings: theme and whose phone open, the rest one line each (v36)');
  ok(/100 tokens = \$1/.test(await p.locator('.foldhead:has-text("Rates")').innerText()), 'folded Rates still says the rate');
  await p.click('.foldhead:has-text("Start fresh")'); await p.waitForTimeout(100);
  ok(await p.locator('button:has-text("Clear all activity")').count() === 1, 'before the lock, Clear all activity is offered');
  await p.click('button:has-text("lock it")'); await p.click('.modal-box button:has-text("Lock it")'); await p.waitForTimeout(150);
  ok(await p.locator('button:has-text("Clear all activity")').count() === 0 && await p.locator('text=Activity is locked').count() >= 1, 'after the lock, Clear all activity is gone and Settings says it is locked');
  ok(await p.evaluate(() => { put({ id: 'kudos_lk', type: 'kudos', kid: 'river', by: 'chris', trait: 'kind', amt: 10, date: AZ.today(), at: Date.now() }); startFresh(); return !!get('kudos_lk'); }), 'a locked app refuses to clear activity');
  // passing on an Extra: it leaves her list and goes back to the parents
  await p.evaluate(() => { PARENT_UNLOCKED = false; Local.set('me', 'river'); put({ id: 'x_pass1', type: 'inst', kind: 'extra', kid: 'river', title: 'Wash the porch chairs', pay: 'usd', merit: 400, date: AZ.today(), status: 'open', from: 'chris', sent: Date.now() }); go('task', { id: 'x_pass1' }); }); await p.waitForTimeout(150);
  await p.click('button:has-text("Pass on this one")'); await p.fill('.modal-box input.f', 'Big test tomorrow'); await p.click('.modal-box button:has-text("Pass on it")'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => get('x_pass1').status === 'passed' && !listFor('river', AZ.today()).some(r => r.id === 'x_pass1')), 'a passed Extra leaves her list');
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(150);
  ok(await p.locator('text=River passed on an Extra').count() === 1 && await p.locator('text=“Big test tomorrow”').count() === 1, 'parents see who passed and why');
  await p.fill('.card:has-text("River passed on an Extra") input.f', '6'); await p.click('.card:has-text("River passed on an Extra") button[aria-label="Offer to Sedona"]'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => { const r = get('x_pass1'); return r.kid === 'sedona' && r.status === 'open' && r.merit === 600 && listFor('sedona', AZ.today()).some(x => x.id === 'x_pass1'); }), 'offered to Sedona at a new price ($6)');
  ok(await p.evaluate(() => { PARENT_UNLOCKED = false; Local.set('me', 'river'); go('today'); const l = [...document.querySelectorAll('.next button')].map(b => b.textContent).join('|'); Local.set('me', 'chris'); PARENT_UNLOCKED = true; return /Ask to skip ›|Pass on it ›/.test(l); }), 'Next up shows Ask to skip (or Pass) in plain sight');
  // routines: ask to skip, counts only if a parent says yes
  ok(await p.evaluate(() => { const r = listFor('river', AZ.today()).find(x => x.taskId === 'task_tidy'); return r && canAskSkip(r) && !canPass(r); }), 'a routine can be asked to skip, not passed');
  await p.evaluate(() => { PARENT_UNLOCKED = false; Local.set('me', 'river'); const r = listFor('river', AZ.today()).find(x => x.taskId === 'task_tidy'); passSheet(r, 'river'); }); await p.waitForTimeout(100);
  await p.click('.modal-box button:has-text("Ask Mom and Dad")'); await p.waitForTimeout(100);
  ok(await p.locator('.modal-box').count() === 1, 'asking to skip needs a reason');
  await p.fill('.modal-box input.f', 'Sore wrist'); await p.click('.modal-box button:has-text("Ask Mom and Dad")'); await p.waitForTimeout(150);
  ok(await p.locator('text=You asked to skip · waiting for Mom or Dad').count() === 1, 'she sees her request waiting');
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(150);
  await p.click('.card:has-text("River asks to skip") button:has-text("Yes, skip it")'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => { const r = listFor('river', AZ.today()).find(x => x.taskId === 'task_tidy'); return r.status === 'excused' && /Sore wrist/.test(r.why); }), 'yes makes it excused with her reason');
  ok(await p.evaluate(() => { const o = put({ id: 'x_owed1', type: 'inst', kind: 'extra', owed: true, kid: 'river', title: 'Slime cleanup', merit: 10, date: AZ.today(), status: 'open' }); return !canPass(get('x_owed1')) && !canAskSkip(get('x_owed1')); }), 'an Owed task can\'t be passed');
  // Sunday weekly summary
  ok(await p.evaluate(() => { const real = AZ.today; let d = real.call(AZ); while (AZ.weekday(d) !== 0) d = AZ.addDays(d, 1); AZ.today = () => d; const sun = summaryWeek() === AZ.weekKey(d); AZ.today = () => AZ.addDays(d, 1); const mon = summaryWeek() === AZ.weekKey(d); AZ.today = () => AZ.addDays(d, 2); const tue = summaryWeek() === null; AZ.today = real; return sun && mon && tue; }), 'summary covers this week on Sunday, last week on Monday, nothing Tuesday');
  ok(await p.evaluate(() => { const s = weekStats('river', AZ.weekKey(AZ.today())); return s.merit > 0 && s.rows.length > 0 && typeof s.pct === 'number'; }), 'weekStats adds up River\'s week');
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('report'); }); await p.waitForTimeout(150);
  await p.click('.card:has-text("River") button:has-text("Weekly summary")'); await p.waitForTimeout(150);
  ok(await p.locator('.modal-box >> text=River’s week').count() === 1 && await p.locator('.modal-box >> text=Tokens earned').count() === 1 && await p.locator('.modal-box >> text=Wins').count() === 1, 'parent summary sheet opens with tokens and Wins');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  ok(await p.evaluate(() => { const real = AZ.today; let d = real.call(AZ); while (AZ.weekday(d) !== 0) d = AZ.addDays(d, 1); AZ.today = () => d; Local.set('me', 'river'); PARENT_UNLOCKED = false; go('today'); const has = !!document.querySelector('button.btn') && [...document.querySelectorAll('.card b')].some(b => /Your week/.test(b.textContent)); AZ.today = real; go('today'); return has; }), 'on Sunday her Today starts with Your week');
  // Tonight shows the whole day: done (checked or not), still to do, and whether her phone is syncing
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; const r = listFor('river', AZ.today()).find(x => x.taskId === 'task_teeth_pm'); if (r && !isDone(r)) put(Object.assign({}, stripVirtual(r), { status: 'verified', verified: true, finishedAt: Date.now(), earned: 5 })); go('check'); }); await p.waitForTimeout(150);
  ok(await p.evaluate(() => { const sec = [...document.querySelectorAll('.list')].find(l => /Teeth sparkling before bed ✨/.test(l.textContent) && /checked/.test(l.textContent)); return !!sec; }), 'a done-and-checked task still shows in Tonight');
  ok(await p.locator('text=Still to do').count() >= 1, 'Tonight lists what each girl still has to do');
  ok(await p.locator('text=No word from River’s phone yet').count() === 1, 'with no heartbeat, Tonight says her phone hasn\'t synced');
  await p.evaluate(() => { put({ id: 'phone_river', type: 'phone', kid: 'river', at: Date.now(), v: APP_VERSION }); render(); }); await p.waitForTimeout(100);
  ok(await p.locator('text=/River’s phone last synced/').count() === 1, 'with a heartbeat, Tonight shows when her phone last synced');
  // tutoring folds to one line once saved
  ok(await p.locator('.card:has-text("Tutoring · River") button:has-text("Edit")').count() === 1 && await p.locator('text=How did tutoring go? · River').count() === 0, 'a saved tutoring report folds to one line with Edit');
  // a workout someone else logged in the Howler Pack counts, read from the Pack's family Gist
  await p.route('https://api.github.com/gists/packgist1', route => { const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Phoenix' }).format(new Date()); route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ files: { 'howler-pack.json': { content: JSON.stringify({ records: { w_fam: { id: 'w_fam', type: 'workout', member: 'sedona', date: d, min: 40, act: 'walk', by: 'kat', updatedAt: Date.now() } } }) } } }) }); });
  ok(await p.evaluate(async () => { localStorage.setItem('pack_gist_id', JSON.stringify('packgist1')); localStorage.setItem('pack_gist_token', JSON.stringify('tok')); localStorage.removeItem('pack_data'); PACK_REMOTE = { at: 0, recs: null }; await readBridges('sedona'); return BRIDGE.pack[AZ.today()] === 40; }), 'a walk Kat logged for Sedona in the Pack counts from the Pack Gist');
  await p.evaluate(() => { localStorage.removeItem('pack_gist_id'); localStorage.removeItem('pack_gist_token'); });
  // tapping an app task offers a choice instead of forcing the app
  await p.evaluate(() => { PARENT_UNLOCKED = false; Local.set('me', 'sedona'); BRIDGE.pack = {}; BRIDGE.at = Date.now(); go('today'); }); await p.waitForTimeout(150);
  await p.click('.item:has-text("Howler Pack updated")'); await p.waitForTimeout(150);
  ok(await p.locator('.modal-box >> text=Log it in the Howler Pack').count() === 1 && await p.locator('.modal-box button:has-text("I moved, but it’s not in the Pack")').count() === 1, 'the Pack task opens a sheet: log it, or say she moved');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  // Routines: both girls first, then each girl's own
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('library'); }); await p.waitForTimeout(150);
  ok(await p.evaluate(() => { const e = [...document.querySelectorAll('.eyebrow')].map(x => x.textContent); const i = e.findIndex(x => /Both girls/.test(x)), s = e.findIndex(x => /Sedona only/.test(x)), r = e.findIndex(x => /River only/.test(x)); return i >= 0 && s > i && r > s; }), 'Routines: Both girls, then Sedona only, then River only');
  ok(await p.evaluate(() => document.querySelectorAll('.libgrp[aria-expanded="false"]').length >= 3 && !document.querySelector('#app').textContent.includes('Feed the dogs breakfast')), 'Routines groups start folded (v29)');
  await p.click('button:has-text("Open them all")'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => { const s = [...document.querySelectorAll('.eyebrow')].find(x => /Sedona only/.test(x.textContent)); return s && s.nextElementSibling.textContent.includes('Feed the dogs breakfast') && !s.nextElementSibling.textContent.includes('Feed Sunny'); }), 'Sedona only holds her own routines and not River\'s');
  // the Pack's records only in its IndexedDB (pack_db) still tick her Pack task
  ok(await p.evaluate(async () => { const d = AZ.today(); localStorage.removeItem('pack_data'); localStorage.removeItem('pack_gist_id'); localStorage.removeItem('pack_gist_token');
    await new Promise(res => { const rq = indexedDB.open('pack_db', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('kv'); rq.onsuccess = () => { const tx = rq.result.transaction('kv', 'readwrite'); tx.objectStore('kv').put({ records: { w_idb: { id: 'w_idb', type: 'workout', member: 'sedona', date: d, act: 'walk', min: 25, updatedAt: Date.now() } } }, 'data'); tx.oncomplete = () => { rq.result.close(); res(); }; }; });
    PACK_REMOTE = { at: 0, recs: null }; await readBridges('sedona'); return BRIDGE.pack[d] === 25; }), 'a workout only in the Pack’s IndexedDB counts for her Pack task');
  // a tap after an Undo sticks (the Undo tombstoned the day's record; patch used to keep it deleted)
  ok(await p.evaluate(() => { Local.set('me', 'river'); PARENT_UNLOCKED = false; const d = AZ.today(); const t = tasks().find(x => /Feed Sunny/.test(x.title)); if (!t) return 'no task';
    const id = 'd_' + t.id.replace(/^task_/, '') + '_river_' + d; delete DB.records[id];
    const r0 = routineFor(t, 'river', d); finishTask(r0); del(id);                     // done, then Undo
    const before = bank('river').merit; finishTask(routineFor(t, 'river', d));          // tap it again
    const r = get(id); return !!r && isDone(r) && isDone(routineFor(t, 'river', d)) && bank('river').merit > before; }) === true, 'a task tapped again after an Undo stays done and pays');
  ok(await p.evaluate(async () => { Local.set('me', 'river'); go('today'); const d = AZ.today(); const t = tasks().find(x => /Feed Sunny/.test(x.title)); const id = 'd_' + t.id.replace(/^task_/, '') + '_river_' + d; delete DB.records[id];
    quickDone(routineFor(t, 'river', d)); await new Promise(r => setTimeout(r, 50)); const btn = [...document.querySelectorAll('.toast button')].find(b => /Undo/.test(b.textContent)); if (!btn) return 'no undo'; btn.click();
    const r = DB.records[id]; return !!r && !r.deleted && r.status === 'open' && !isDone(routineFor(t, 'river', d)); }) === true, 'Undo on the toast puts the task back to open, not deleted');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
