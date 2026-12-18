// Tutoring “No session” saves, shows, and can be undone. node tools/test_tutor_none.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  await p.evaluate(() => { PARENT_UNLOCKED = true; go('check'); });
  await p.waitForTimeout(200);
  const has = t => p.locator('text=' + t).count();
  ok(await has('Log tutoring · Sedona') > 0, 'Tonight offers Log tutoring');
  await p.click('button:has-text("Log tutoring · Sedona")'); await p.waitForTimeout(150);
  await p.click('button:has-text("No session")'); await p.waitForTimeout(150);
  const rec = await p.evaluate(() => get('tutor_sedona_' + AZ.today()));
  ok(rec && rec.none === true && rec.bonus === 0, 'No session is saved as a record');
  ok(await has('No tutoring tonight · Sedona') > 0, 'and shows “No tutoring tonight · Sedona ✓”');
  ok(await p.locator('.toast:has-text("No tutoring tonight for Sedona")').count() === 1, 'with a toast and Undo');
  ok(await p.locator('button:has-text("Log tutoring · Sedona")').count() === 0, 'the Log button is gone for her');
  ok(await p.evaluate(() => tutorKidCard('sedona', AZ.today()) === null), 'her Today shows no tutoring report');
  ok(await p.evaluate(() => bank('sedona').lines.every(l => !/Tutoring/.test(l.label))), 'nothing in her ledger');
  await p.locator('.card:has-text("No tutoring tonight") button:has-text("Undo")').click(); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !get('tutor_sedona_' + AZ.today())), 'Undo removes it');
  ok(await has('How did tutoring go? · Sedona') > 0, 'and reopens the form');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
