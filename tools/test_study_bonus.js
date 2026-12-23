// The optional study bonus in the last week of a school break. node tools/test_study_bonus.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`, SHOT = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: SHOT ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2027-01-02T15:00:00-07:00') });   // a Saturday, back Tue Jan 5
  const ev = (f, a) => p.evaluate(f, a), clearM = () => ev(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove())), shot = n => SHOT ? p.screenshot({ path: SHOT + '/' + n + '.png' }) : null;
  await p.goto(URL); await p.waitForTimeout(400); await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300); await clearM();
  await ev(() => saveBreaks([{ id: 'br1', name: 'Winter break', from: '2026-12-21', back: '2027-01-05', kids: ['sedona', 'river'], rest: ['task_homework', 'task_study', 'task_wk_study'] }]));   // as saved by v45, no bonus field
  const at = d => ev(d => ['sedona', 'river'].map(k => { const r = bonusStudy(k, d); return r && [r.merit, r.target, r.taskId]; }), d);
  ok(JSON.stringify(await at('2026-12-28')) === '[null,null]', 'eight days before school: nothing yet');
  ok(JSON.stringify(await at('2026-12-29')) === '[[5,20,"task_study"],[5,15,"task_study"]]', 'from Dec 29: +5, a school day of minutes, on a break already saved');
  ok(JSON.stringify(await at('2027-01-02')) === '[[5,20,"task_wk_study"],[5,15,"task_wk_study"]]', 'weekends too, with the same short minutes');
  ok(JSON.stringify(await at('2027-01-05')) === '[null,null]' && await ev(() => listFor('river', '2027-01-05').find(r => r.taskId === 'task_study').merit) === 15, 'back at school: study is its usual +15');
  const inList = d => ev(d => listFor('river', d).some(r => r.auto === 'study'), d);
  ok(!await inList('2027-01-02') && !await inList('2026-12-30'), 'not done: on no list, so never late or missed');
  await ev(() => { PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(150); ok(await p.locator('[data-break]:has-text("study bonus +5 a day now")').count() === 1, 'Tonight says the bonus is on');
  // River's phone
  await ev(() => { Local.set('me', 'river'); PARENT_UNLOCKED = false; toastEl && toastEl.remove(); BRIDGE.at = Date.now(); BRIDGE.study['2027-01-02'] = 6; go('today'); }); await p.waitForTimeout(800); await clearM();
  const card = p.locator('[data-bonus]'); ok(/only if you want to/.test(await card.innerText()) && /\+5/.test(await card.innerText()), 'her card: ' + (await card.innerText()).replace(/\s+/g, ' ')); await shot('bonus');
  await card.click(); await p.waitForTimeout(150); ok(await p.locator('.modal-box').count() === 1 && await p.locator('.modal-box >> text=Ask to skip').count() === 0, 'the sheet opens; no asking to skip something optional'); await clearM();
  await ev(() => { BRIDGE.at = Date.now(); BRIDGE.study['2027-01-02'] = 14; applyAuto('river'); }); ok(!await inList('2027-01-02'), '14 of 15 minutes: not yet');
  const m0 = await ev(() => bank('river').merit); await ev(() => { BRIDGE.study['2027-01-02'] = 15; applyAuto('river'); applyAuto('river'); render(); });
  ok(await ev(() => bank('river').merit) - m0 === 5 && await inList('2027-01-02'), '15 minutes ticks itself: +5, once'); ok(await p.locator('[data-bonus]').count() === 0, 'and the card goes');
  // without the app: waits for a parent
  await ev(() => { const r = bonusStudy('sedona', AZ.today()); claimSheet(r, 'sedona'); }); await p.click('button:has-text("Tell Mom and Dad")'); await p.waitForTimeout(100);
  ok(await ev(() => bank('sedona').merit === 0 && checkItems(AZ.today()).some(r => r.kid === 'sedona' && r.brk)), 'a claim waits in Tonight, no tokens yet');
  await ev(() => { const r = checkItems(AZ.today()).find(r => r.kid === 'sedona' && r.brk); patch(r.id, { verified: true, verifiedBy: 'chris' }); }); ok(await ev(() => bank('sedona').merit) === 5, 'confirmed: +5');
  ok(await ev(() => { const s = periodStats('river', '2026-12-28', '2027-01-03'); return !s.missed.some(r => r.auto === 'study'); }), 'days without it are not missed on the Dashboard');
  // off, and the sheet
  await ev(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('library'); }); await p.waitForTimeout(150); await p.click('.card:has-text("Winter break")'); await p.waitForTimeout(100);
  const inp = p.locator('.modal-box input[type=number]'); ok(await inp.inputValue() === '5', 'the break sheet shows 5'); await inp.scrollIntoViewIfNeeded(); await shot('bonus-sheet');
  await inp.fill('0'); await inp.blur(); await p.click('.modal-box button:text-is("Save")'); await p.waitForTimeout(150); ok(await ev(() => bonusStudy('river', '2027-01-03') === null && breaks()[0].bonus === 0), '0 turns it off');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
