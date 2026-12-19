// "The sooner, the more it pays" steps can end on another day (v33). Clock: Fri Dec 18, 2026, 7:30 PM Arizona. node tools/test_step_days.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-19T02:30:00Z') });
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); PARENT_UNLOCKED = true; Local.set('how_parent_n', '3'); go('family'); sendSheet({ kid: 'sedona' }); }); await p.waitForTimeout(200);
  await p.fill('.modal-box input.f >> nth=0', 'Clean out the car');
  await p.click('.modal-box button:has-text("The sooner, the more it pays")'); await p.waitForTimeout(100);
  ok(await p.locator('.modal-box select[aria-label="Day"]').count() === 2, 'each step has a day');
  const sel = p.locator('.modal-box select[aria-label="Day"]');
  await sel.nth(0).selectOption({ label: 'Tomorrow' }); await p.locator('.modal-box input[type=time]').nth(0).fill('09:00');
  await sel.nth(1).selectOption({ label: 'Tomorrow' }); await p.locator('.modal-box input[type=time]').nth(1).fill('12:00');
  await p.locator('.modal-box button.btn.big').last().click(); await p.waitForTimeout(200);
  const r = await p.evaluate(() => { const x = all('inst').find(i => i.title === 'Clean out the car'); return x && { steps: x.steps.map(s => [AZ.dateKey(s.at), AZ._hm.format(new Date(s.at))]), kid: x.kid }; });
  ok(r && JSON.stringify(r.steps) === JSON.stringify([['2026-12-19', '09:00'], ['2026-12-19', '12:00']]), 'saved: by 9:00 tomorrow, then by noon tomorrow: ' + JSON.stringify(r && r.steps));
  // tomorrow 10 AM: still on her list, not late, paying the second step
  await p.clock.setSystemTime(new Date('2026-12-19T17:00:00Z'));
  const t = await p.evaluate(() => { const x = listFor('sedona', AZ.today()).find(i => i.title === 'Clean out the car'); return x && { u: urgency(x), pay: payNow(x), second: x.steps[1].amt }; });
  ok(t && t.u === null && t.pay === t.second, 'Saturday 10 AM: on her list, not late, at the second step');
  await p.clock.setSystemTime(new Date('2026-12-19T18:30:00Z'));
  ok(await p.evaluate(() => urgency(listFor('sedona', AZ.today()).find(i => i.title === 'Clean out the car')) === 'soon'), 'Saturday 11:30: due soon');
  await p.clock.setSystemTime(new Date('2026-12-19T13:00:00Z'));
  ok(await p.evaluate(() => { const x = listFor('sedona', AZ.today()).find(i => i.title === 'Clean out the car'); return x && urgency(x) === null && payNow(x) === x.steps[0].amt; }), 'Saturday 6 AM: not late, full price');
  await p.evaluate(() => { Local.set('me', 'sedona'); PARENT_UNLOCKED = false; go('today'); }); await p.waitForTimeout(150);
  ok(/by 9:00 AM/.test(await p.evaluate(() => document.querySelector('#app').innerText)), 'the price steps show the time');
  await p.clock.setSystemTime(new Date('2026-12-19T19:30:00Z'));
  ok(await p.evaluate(() => !listFor('sedona', AZ.today()).some(i => i.title === 'Clean out the car')), 'after noon Saturday, unstarted, it expires');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
