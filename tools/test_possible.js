// Earned and possible (v54): the four parts always add up, for a day, a week and a month. node tools/test_possible.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`, DIR = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: DIR ? 2 : 1 })).newPage(), errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2027-01-14T01:00:00Z') });   // Wed Jan 13, 6 PM Arizona
  await p.goto(URL); await p.waitForTimeout(300); await p.click('.modal-box button:has-text("River")'); await p.waitForTimeout(200);
  const ev = (f, a) => p.evaluate(f, a), wait = () => p.waitForTimeout(100), box = p.locator('.modal-box').last();
  const shot = async n => { if (DIR) { await ev(() => document.querySelectorAll('.toast,.confetti').forEach(t => t.remove())); await p.screenshot({ path: `${DIR}/${n}.png` }); } };
  // routines of our own, so every number is known: A 10 (+5 on time by 7:30), B 20 after school, C 10 evening, W weekly 30
  await ev(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); ['how_timed', 'how_oneoff', 'how_parent'].forEach(k => Local.set(k + '_n', '3')); Local.set('lesson_weekly', 'done'); CLOSE_ASKED = AZ.today();
    all('task').forEach(t => put(Object.assign({}, t, { active: false }))); Object.values(DB.records).filter(r => ['checkin', 'inst', 'breaks'].includes(r.type)).forEach(r => delete DB.records[r.id]);
    const T = (id, title, slot, merit, x) => put(Object.assign({ id: 'task_' + id, type: 'task', title, kids: ['sedona', 'river'], days: [0, 1, 2, 3, 4, 5, 6], slot, merit, cat: 'room', active: true }, x));
    T('a', 'Bed', 'morning', 10, { by: '07:30' }); T('b', 'Study', 'afterschool', 20); T('c', 'Teeth', 'evening', 10);
    const D = (t, d, time, earned, x) => { const r = routineFor(get('task_' + t), 'river', d); patch(r.id, Object.assign({}, stripVirtual(r), { status: 'verified', finishedAt: AZ.at(d, time), earned, verified: true }, x)); };
    D('a', '2027-01-11', '07:00', 15); D('b', '2027-01-11', '16:00', 10, { quality: 'partial', fullAmt: 20 }); D('c', '2027-01-11', '20:00', 10);   // Mon: Study partly
    D('a', '2027-01-12', '08:00', 10); D('c', '2027-01-12', '20:00', 10);   // Tue: Bed late, Study not done
    D('a', '2027-01-13', '07:00', 15); { const r = routineFor(get('task_b'), 'river', '2027-01-13'); patch(r.id, Object.assign({}, stripVirtual(r), { status: 'done', claimed: true, finishedAt: AZ.at('2027-01-13', '16:00'), earned: 20 })); }   // Wed: Study waits for a check
    put({ id: 'k1', type: 'kudos', kid: 'river', by: 'chris', trait: 'kind', amt: 10, date: '2027-01-12', at: AZ.at('2027-01-12', '18:00') });
    [['2027-01-11', 'am'], ['2027-01-11', 'pm'], ['2027-01-12', 'am'], ['2027-01-13', 'am']].forEach(([d, q]) => put({ id: ckId('river', d, q), type: 'checkin', kid: 'river', date: d, part: q, at: AZ.at(d, q === 'am' ? '07:00' : '18:00'), amt: 3 })); go('bank'); });
  const P = (a, z, k) => ev(([a, z, k]) => possible(k || 'river', a, z).tot, [a, z, k]), eq = (t, e, w, s, l) => t.earned === e && t.wait === w && t.still === s && t.lost === l && t.all === e + w + s + l;
  // week so far: earned 15+10+10 + 10+10 + 15 + kind 10 + check-ins 12 = 92; waiting 20; still Teeth 10 + evening 3; lost: partial 10, bonus 5, Study 20, Tue pm 3
  let t = await P('2027-01-11', '2027-01-17'); ok(eq(t, 92, 20, 13, 38), 'the week: 92 earned, 20 waiting, 13 still to earn, 38 not earned = 163 ' + JSON.stringify(t));
  ok(await ev(() => earnedOn('river', '2027-01-11', '2027-01-17').merit === 92), 'earned is the same number as everywhere else');
  ok(eq(await P('2027-01-12', '2027-01-12'), 33, 0, 0, 28), 'one day: Tuesday 33 of 61'); ok(eq(await P('2027-01-13', '2027-01-13'), 18, 20, 13, 0), 'today: nothing counts as not earned while she can still do it');
  // her Bank
  const card = p.locator('[data-poss]'); ok(/92 of 163 possible tokens/.test(await card.innerText()) && /Not earned 38/.test(await card.innerText()), 'her Bank shows this week'); await card.scrollIntoViewIfNeeded(); await shot('a-bank');
  await card.click(); await wait(); let x = await box.innerText();
  ok(/Morning ›\s*40 of 45/.test(x) && /After school ›\s*10 of 60/.test(x) && /Evening ›\s*20 of 30/.test(x) && /Check-ins ›\s*12 of 18/.test(x) && /Kindness and tutoring ›\s*10 of 10/.test(x), 'by part of the day');
  ok(/Where the other 38 went/i.test(x) && /Study ›\s*Not done\s*20/.test(x) && /Study ›\s*Partial credit\s*10/.test(x) && /Bed ›\s*Missed the on-time bonus\s*5/.test(x) && /You can still earn 13 today/.test(x), 'where the rest went, and why'); await shot('b-week');
  await box.locator('.item', { hasText: 'After school' }).click(); await wait(); x = await box.innerText(); ok(/Wed, Jan 13 · 20 waiting for a check/.test(x) && /Tue, Jan 12 · Not done/.test(x) && /Earned 10 of 20 · partial credit/.test(x) && await box.locator('button.item').count() === 0, 'tap a row for each task; nothing to open for her'); await shot('c-rows');
  await box.locator('[aria-label=Close]').click(); await wait();
  await box.locator('.seg button:has-text("Day")').click(); ok(/18 of 51/.test(await box.innerText()) && /Today/.test(await box.innerText()), 'Day'); await box.locator('[aria-label=Earlier]').click(); ok(/33 of 61/.test(await box.innerText()) && /Yesterday/.test(await box.innerText()), 'and back a day'); await shot('d-day');
  await box.locator('.seg button:has-text("Month")').click(); ok(/Counting from Mon, Jan 11/.test(await box.innerText()) && /92 of 163/.test(await box.innerText()), 'Month counts from her first task, not before'); await box.locator('[aria-label=Earlier]').click(); ok(/Nothing to show/.test(await box.innerText()), 'a month before she started is empty');
  const small = await box.evaluate(m => [...m.querySelectorAll('button')].filter(q => { const r = q.getBoundingClientRect(); return r.width && (r.height < 44 || r.width < 44); }).length); ok(small === 0, 'every button is at least 44 px');
  await ev(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  // what shouldn't count against her
  ok(eq(await ev(() => { const r = routineFor(get('task_b'), 'river', '2027-01-12'); patch(r.id, Object.assign({}, stripVirtual(r), { status: 'excused', why: 'sick' })); return possible('river', '2027-01-12', '2027-01-12').tot; }), 33, 0, 0, 8), 'an allowed skip leaves possible');
  ok(await ev(() => { const r = routineFor(get('task_b'), 'river', '2027-01-12'); patch(r.id, Object.assign({}, stripVirtual(r), { status: 'skipask', skipWhy: 'tired' })); const q = possible('river', '2027-01-12', '2027-01-12').tot; return q.wait === 20 && q.lost === 8; }), 'a skip nobody answered is waiting');
  ok(await ev(() => { put({ id: 'school_breaks', type: 'breaks', list: [{ id: 'b1', name: 'Break', from: '2027-01-12', back: '2027-01-13', kids: ['river'], rest: ['task_b'] }] }); const q = possible('river', '2027-01-12', '2027-01-12').tot; del('school_breaks'); return q.wait === 0 && q.lost === 8; }), 'a school break leaves possible');
  // side quests: open ones are still to earn at today's price, a faded one isn't, dollars stay out
  ok(await ev(() => { const n = Date.now(), base = possible('river', '2027-01-11', '2027-01-17').tot, q = (id, x) => put(Object.assign({ id, type: 'inst', kind: 'extra', kid: 'river', title: id, date: '2027-01-11', cat: 'quest', quest: true, status: 'open', merit: 40 }, x));
    q('q1', { steps: [{ at: n - 36e5, amt: 40 }, { at: n + 36e5, amt: 25 }] }); q('q2', { steps: [{ at: n - 36e5, amt: 30 }] }); q('q3', { pay: 'usd', merit: 500 }); q('q4', { status: 'passed' }); const a = possible('river', '2027-01-11', '2027-01-17').tot; return a.still - base.still === 25 && a.lost - base.lost === 45; }), 'side quests: 25 still to earn, 15 faded, 30 gone; dollar jobs and passes left out');
  ok(await ev(() => { const put_ = d => { const r = possible('river', d, AZ.addDays(d, 6)); return r.items.length === new Set(r.items.map((i, n) => i.rec ? i.rec.id : n)).size; }; return put_('2027-01-11') && put_('2027-01-04'); }), 'no task is counted twice');
  // weekly tasks: open until the half-price day, then not earned on the due day
  await ev(() => { put({ id: 'task_w', type: 'task', title: 'Laundry', kids: ['river'], weekly: true, startDay: 6, dueDay: 0, merit: 30, cat: 'room', active: true }); });
  const wk = () => ev(() => possible('river', '2027-01-11', '2027-01-17').items.filter(i => i.title === 'Laundry').map(i => [i.day, i.still, i.lost].join()).join('|'));
  await p.clock.setSystemTime(new Date('2027-01-17T20:00:00Z')); ok(await wk() === '2027-01-17,30,0', 'a weekly task is still to earn on its due day');
  await p.clock.setSystemTime(new Date('2027-01-20T20:00:00Z')); ok(await wk() === '2027-01-17,0,30', 'and not earned once it leaves the list');
  // parents
  await p.clock.setSystemTime(new Date('2027-01-14T01:00:00Z')); await ev(() => { PARENT_UNLOCKED = true; Local.set('me', 'chris'); Local.set('dash_who2', 'both'); go('dash'); }); await wait(); const dc = p.locator('[data-poss]'); await dc.scrollIntoViewIfNeeded();
  ok(/Sedona/.test(await dc.innerText()) && /River/.test(await dc.innerText()) && /92/.test(await dc.innerText()), 'the Dashboard has a row for each girl'); await shot('e-dash');
  await dc.locator('.dc.big').last().click(); await wait(); ok(/River · earned and possible/.test(await box.innerText()), 'tap for her breakdown'); await box.locator('.item', { hasText: 'Morning' }).click(); await wait(); ok(await box.locator('button.item').count() === 3, 'a parent can open each task');
  await ev(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); Local.set('dash_who2', 'sedona'); go('dash', { who: 'sedona' }); }); ok(await dc.count() === 1, 'one girl on the Dashboard'); 
  await ev(() => { peekAt('river'); go('bank'); }); ok(await p.locator('[data-poss]').count() === 1, 'See her screens has it too');
  ok(await ev(() => document.documentElement.scrollWidth <= 390), 'nothing runs off a 390 px screen'); ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
