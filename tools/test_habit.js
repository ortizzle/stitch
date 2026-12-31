// Check-ins, 5 good days of 7, closing the day, the story and the jokes. node tools/test_habit.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`, SHOT = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: SHOT ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-23T10:30:00-07:00') });
  const ev = (f, a) => p.evaluate(f, a), clearM = () => ev(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove())), shot = (n, o) => SHOT ? p.screenshot(Object.assign({ path: SHOT + '/' + n + '.png' }, o)) : null;
  const at = async t => { await p.clock.setFixedTime(new Date(t + ':00-07:00')); };
  await p.goto(URL); await p.waitForTimeout(400); await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300); await clearM();
  // a parent: the note and the cartoons
  await ev(() => go('check')); await p.fill('input[aria-label="A note for River’s morning"]', 'Thank you for feeding Sunny.'); await p.locator('input[aria-label="A note for River’s morning"] + button').click(); await p.waitForTimeout(100);
  ok(await p.locator('text=For the morning: “Thank you for feeding Sunny.”').count() === 1, 'a note for the morning is saved at Tonight');
  await ev(() => go('settings')); await p.click('button:has-text("Watch the girls’ cartoons")'); ok(await p.locator('.modal-box .item:not([disabled])').count() === 12, 'a parent can watch all 12 chapters any time');
  await p.click('.modal-box .item:has-text("Stitched together")'); await p.waitForTimeout(100); ok(await p.locator('.film .bub').count() === 1, 'and one plays'); await p.click('.film .x'); ok(await ev(() => !all('film').length && !all('checkin').length), 'watching as a parent saves nothing');
  // River's phone
  const as = (k, v) => ev(([k, v]) => { Local.set('me', k); PARENT_UNLOCKED = false; toastEl && toastEl.remove(); go(v || 'today'); }, [k, v]);
  const tick = (k, i) => ev(([k, i]) => { const r = listFor(k, AZ.today()).filter(r => !isDone(r) && !r.auto && r.kind !== 'weekly')[i || 0]; finishTask(r); render(); return r.id; }, [k, i]);
  const T = () => ev(() => all('checkin').map(c => c.kid + c.date + c.part + c.amt).sort());
  await as('river'); await p.waitForTimeout(700); await clearM();
  ok(!(await T()).length, 'opening the app earns nothing'); ok(await p.locator('[data-mnote]').count() === 0, 'tomorrow’s note waits for tomorrow');
  ok(/Tick one task by 11:00 am/.test(await p.locator('[data-habit]').innerText()), 'on a break: until 11:00'); ok(/chapter 1/.test(await p.locator('[data-close]').innerText()), 'by day: a teaser for tonight'); await shot('1-day', { fullPage: true });
  await p.click('[data-close]'); ok(await p.locator('.modal-box .item[disabled]').count() === 12, 'chapters stay shut until 5 PM on their night'); await clearM();
  const m0 = await ev(() => bank('river').merit), id = await tick('river'); const e0 = await ev(id => get(id).earned, id);
  ok((await T()).join() === 'river2026-12-23am3' && await ev(() => bank('river').merit) === m0 + e0 + 3, 'the first tick is the morning check-in, +3'); await tick('river'); ok((await T()).length === 1, 'only once');
  await ev(() => all('inst').filter(isDone).forEach(r => undoTask(r))); ok(!(await T()).length, 'her own Undo takes it back'); await tick('river'); ok((await T()).length === 1, 'and ticking again brings it back');
  ok(await ev(() => earnedOn('river', AZ.today()).merit === bank('river').merit && weekStats('river', AZ.weekKey(AZ.today())).merit === bank('river').merit), 'Today, Bank and the week agree');
  await at('2026-12-23T14:27'); await tick('river'); ok((await T()).length === 1, 'ticking everything at 2:27 PM is not the evening check-in');
  // closing
  await at('2026-12-23T18:30'); await ev(() => render()); ok(/Close your day/.test(await p.locator('[data-close]').innerText()), 'from 5 PM: Close your day'); await p.click('[data-close]'); await p.waitForTimeout(100); await shot('2-close', { fullPage: true });
  ok(await p.locator('[data-question]').count() === 1 && await p.locator('text=/\\d+ still open/').count() === 1, 'one question for the Wonder Jar; open tasks said plainly, never a lock');
  ok(await ev(() => document.querySelector('[data-question]').innerText.includes(WonderQ.tonight('river', AZ.today()))), 'it’s the question her Wonder Jar opens with (questions.js)');
  await p.click('button:has-text("Watch tonight’s cartoon")'); await p.waitForTimeout(200); ok(await p.locator('.film .fh').innerText() === 'The loose thread', 'the cartoon plays without a happy thought'); await shot('3-film');
  for (let i = 0; i < 7; i++) await p.click('.film .stage'); await p.waitForTimeout(100); ok(await p.locator('.film .quilt').count() === 1 && await ev(() => storyHas('river').join()) === '0', 'the first patch is sewn on'); if (SHOT) { await p.waitForTimeout(1500); await shot('4-patch'); }
  await p.click('.film button:has-text("Finish my day")'); await p.waitForTimeout(150); ok(await p.locator('h1:has-text("That’s your day, River")').count() === 1 && (await T()).join().includes('pm3'), 'day complete, and the evening check-in'); if (SHOT) { await p.waitForTimeout(2300); await shot('5-done', { fullPage: true }); }
  ok(await ev(() => habitWeek('river', '2026-12-21').filter(d => d.good).length) === 1, 'both make a good day');
  await ev(() => { const r = all('inst').find(isDone); patch(r.id, { status: 'open', finishedAt: null }); habitSync('river'); }); ok((await T()).length === 2, 'a parent’s Not quite never takes a check-in away');
  // next morning, the note
  await at('2026-12-24T08:00'); await as('river'); ok(/From Dad/.test(await p.locator('[data-mnote]').innerText()), 'the note is there in the morning'); await shot('6-note'); await p.click('[data-mnote] button'); ok(await p.locator('[data-mnote]').count() === 0, 'a heart back puts it away');
  // two nights missed
  await at('2026-12-26T18:00'); await as('river'); ok(await ev(() => filmTonight('river').n) === 1, 'missed nights: the story waits, in order');
  await ev(() => watchFilm('river', filmTonight('river'), true)); for (let i = 0; i < 7; i++) await p.click('.film .stage'); await p.click('.film button:has-text("Next chapter")'); await p.waitForTimeout(100); ok(await p.locator('.film .fh').innerText() === 'The gift with no name', 'and she can catch up right away'); await p.keyboard.press('Escape'); ok(await p.locator('.film').count() === 0 && await ev(() => storyHas('river').length) === 2, 'closing early doesn’t count that one');
  // last task in the evening opens closing
  await at('2026-12-27T19:00'); await as('sedona'); await clearM(); await ev(() => { const l = dayLeft('sedona'); l.slice(1).forEach(r => patch(r.id, Object.assign({}, stripVirtual(r), { status: 'done', finishedAt: Date.now(), earned: 1 }))); finishTask(l[0]); render(); }); await p.clock.runFor(1700); await p.waitForTimeout(50); ok(await ev(() => VIEW) === 'close', 'her last task of the evening opens closing');
  // 5 of 7, with a miss
  const day = async d => { await at(d + 'T06:40'); await as('river'); await tick('river'); await at(d + 'T19:00'); await ev(() => closeDay('river')); };
  for (const d of ['2027-01-04', '2027-01-05', '2027-01-07', '2027-01-08']) await day(d); ok(!(await T()).some(x => x.includes('week')), 'four good days: not yet'); await at('2027-01-09T10:59'); await as('river'); await tick('river'); await at('2027-01-09T19:00'); await ev(() => closeDay('river'));
  ok((await T()).filter(x => x.includes('week25')).length === 1, 'the fifth, after a missed Wednesday: +25, once'); await ev(() => go('today')); await clearM(); await shot('7-week', { fullPage: true });
  ok(await ev(() => habitCut('river', '2027-01-06')) === 420 && await ev(() => habitCut('river', '2027-01-10')) === 660, 'school days by 7:00, weekends by 11:00');
  await at('2027-01-11T07:05'); await as('river'); await tick('river'); ok(!(await T()).includes('river2027-01-11am3'), '7:05 on a school day is too late');
  // jokes
  await at('2027-01-12T18:00'); ok(await ev(() => { const a = filmTonight('river'), c = filmTonight('sedona'); return a.key === c.key && a.key.startsWith('joke_') && new Set(Array.from({ length: Film.JOKES.length }, (_, i) => Film.joke(i).key)).size === Film.JOKES.length; }), 'after the story: the same joke for both, none repeated for ' + await ev(() => Film.JOKES.length) + ' nights');
  ok(await ev(() => Film.JOKES.every(j => j.length === 2 && j[0] && j[1])), 'every joke has both halves');
  // peeking
  await ev(() => { Local.set('me', 'chris'); peekAt('sedona'); go('close'); }); await p.waitForTimeout(100); const n = await ev(() => Object.keys(DB.records).length); await p.click('button:has-text("Watch tonight’s cartoon")'); for (let i = 0; i < 5; i++) await p.click('.film .stage'); await p.click('.film button:has-text("Finish my day")'); ok(await ev(() => Object.keys(DB.records).length) === n, 'a parent peeking changes nothing'); await clearM();
  ok(await ev(() => { PEEK = null; Local.set('me', 'river'); go('today'); return [...document.querySelectorAll('#app button')].filter(x => x.offsetHeight && x.offsetHeight < 39).length === 0 && document.documentElement.scrollWidth <= 412; }), 'tap targets, no sideways scroll');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL crash ' + e); process.exit(1); });
