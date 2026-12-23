// School breaks: resting routines leave every list, never count as missed, and come back by themselves. node tools/test_breaks.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`, SHOT = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: SHOT ? 2 : 1 }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-23T21:00:00-07:00') });
  const shot = n => SHOT ? p.screenshot({ path: SHOT + '/' + n + '.png' }) : null;
  const clearM = () => p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300); await clearM();
  const ev = (f, a) => p.evaluate(f, a), on = (kid, d) => ev(([k, d]) => listFor(k, d).map(r => r.taskId), [kid, d]);
  // River ticked homework tonight, nobody signed it; Sedona's was signed on the 21st; reading claimed as done; study on the 21st missed; homework paused by hand
  await ev(() => {
    const T = id => get('task_' + id), set = (id, kid, d, x) => { const r = routineFor(T(id), kid, d); put(Object.assign({}, r, x)); };
    set('homework', 'river', '2026-12-23', { status: 'done', finishedAt: Date.now(), earned: 15 });
    set('homework', 'sedona', '2026-12-21', { status: 'done', finishedAt: AZ.at('2026-12-21', '16:00'), earned: 15, signed: true, signedBy: 'chris', verified: true });
    set('study', 'river', '2026-12-22', { status: 'skipask', skipWhy: 'break' });
    PARENT_UNLOCKED = true; go('check');
  });
  ok((await on('river', '2026-12-23')).includes('task_homework'), 'before: homework is on her list');
  const before = await ev(() => ({ s: bank('sedona').merit, r: bank('river').merit, miss: periodStats('river', '2026-12-21', '2026-12-27').missed.filter(r => /homework|study/.test(r.taskId)).length, needs: needs().length }));
  ok(before.miss > 0 && before.needs === 1, 'before: break days count as missed (' + before.miss + ') and the skip request waits');
  await ev(() => patch('task_homework', { active: false }));
  await ev(() => go('library')); await p.waitForTimeout(200); await p.click('button:has-text("Add a school break")'); await p.waitForTimeout(150);
  const S = p.locator('.modal-box');
  ok(await S.locator('input').first().inputValue() === 'Winter break', 'named Winter break in December');
  const st = await S.locator('.toggle').evaluateAll(x => x.map(e => e.textContent + ':' + e.getAttribute('aria-pressed')));
  ok(st.some(x => /^Homework.*true$/.test(x)) && st.some(x => /^Study time.*true$/.test(x)) && st.some(x => /^Reading time.*false$/.test(x)), 'homework and study rest to start with, reading stays: ' + st.join(' | '));
  ok(await S.locator('text=paused, comes back after the break').count() === 1, 'a routine paused by hand says it will come back');
  await S.locator('button:has-text("Save")').click(); ok(await ev(() => breaks().length) === 0, 'no first day back: nothing saved');
  await S.locator('input[type=date]').nth(1).fill('2026-12-10'); await p.waitForTimeout(100); await S.locator('button:has-text("Save")').click(); ok(await ev(() => breaks().length) === 0, 'back before it starts: refused');
  await S.locator('input[type=date]').nth(0).fill('2026-12-21'); await p.waitForTimeout(100); await S.locator('input[type=date]').nth(1).fill('2027-01-05'); await p.waitForTimeout(150);
  ok(await S.locator('text=15 days off').count() === 1, 'says how long it is'); await shot('sheet');
  ok(await S.locator('button').evaluateAll(x => x.every(e => e.getBoundingClientRect().height >= 40)), 'buttons are big enough to tap');
  await S.locator('button:has-text("Save")').click(); await p.waitForTimeout(250); await shot('routines');
  ok(await ev(() => breaks().length === 1 && get('task_homework').active), 'saved, and homework is Active again (the break rests it)');
  for (const k of ['sedona', 'river']) { const l = await on(k, '2026-12-23'); ok(!l.includes('task_homework') && !l.includes('task_study') && l.includes('task_reading') && l.includes('task_teeth_am'), k + ': homework and study are off tonight, the rest stays'); }
  ok(!(await on('river', '2027-01-04')).includes('task_homework') && (await on('river', '2027-01-05')).includes('task_homework') && (await on('river', '2026-12-18')).includes('task_homework'), 'off through the day before, back by itself on Jan 5');
  ok((await on('sedona', '2026-12-21')).includes('task_homework'), 'homework already signed off stays');
  const after = await ev(() => ({ s: bank('sedona').merit, r: bank('river').merit, miss: periodStats('river', '2026-12-21', '2026-12-27').missed.filter(r => /homework|study/.test(r.taskId)).length, needs: needs().length }));
  ok(after.s === before.s && after.r === before.r, 'no tokens change hands'); ok(after.miss === 0 && after.needs === 0, 'nothing resting counts as missed or asks anything');
  await ev(() => go('check')); await p.waitForTimeout(200); await shot('tonight');
  ok(await p.locator('button:has-text("Sign off")').count() === 0 && await p.locator('[data-break]:has-text("Winter break")').count() === 1, 'Tonight: no Sign off, and it says why');
  await ev(() => { Local.set('me', 'river'); PARENT_UNLOCKED = false; go('today'); }); await p.waitForTimeout(900); await clearM(); await shot('kid');
  ok(await p.locator('[data-break]:has-text("until Tue, Jan 5")').count() === 1, 'her Today says what rests and until when');
  await ev(() => { BRIDGE.school = { tests: [], due: 0 }; }); ok(await ev(() => schoolCard('river')) === null, 'no Continue studying card');
  ok(await ev(() => { BRIDGE.school = { tests: [{ title: 'Math', date: '2027-01-06' }], due: 0 }; return !!schoolCard('river'); }), 'unless a test is coming');
  // one girl only, then remove it
  await ev(() => { const x = JSON.parse(JSON.stringify(breaks())); x[0].kids = ['river']; saveBreaks(x); });
  ok((await on('sedona', '2026-12-23')).includes('task_homework') && !(await on('river', '2026-12-23')).includes('task_homework'), 'a break can be for one girl');
  await ev(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('library'); }); await p.waitForTimeout(200);
  await p.click('.card:has-text("Winter break")'); await p.waitForTimeout(100); await p.click('button:has-text("Remove this break")'); await p.waitForTimeout(100); await p.click('button:has-text("Remove it")'); await p.waitForTimeout(150);
  ok((await on('river', '2026-12-23')).includes('task_homework'), 'removing it puts homework back');
  // Not quite on signed-off homework needs a new sign-off
  await ev(() => { const r = listFor('sedona', '2026-12-21').find(r => r.taskId === 'task_homework'); clear(document.body.appendChild(document.createElement('i'))); notQuite(r); }); await p.click('button:has-text("Send it back")'); await p.waitForTimeout(150);
  ok(await ev(() => { const r = get('d_homework_sedona_2026-12-21'); return r.status === 'open' && !r.signed; }), 'sent back after a sign-off: it needs a new one');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
