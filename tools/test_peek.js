// A parent sees a girl's screens in one tap, read-only, and returns in one tap. node tools/test_peek.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); put({ id: 'profile_sedona', type: 'profile', theme: 'crochet' }); put({ id: 'a1', type: 'adjust', kid: 'sedona', kind: 'merit', amt: 300, by: 'kat', at: Date.now() }); go('kid', { kid: 'sedona' }); });
  await p.waitForTimeout(150);
  await p.click('button:has-text("See Sedona’s screens")'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => me() === 'sedona' && realMe() === 'chris' && !parentMode() && VIEW === 'today'), 'one tap shows her Today, still Chris’s phone');
  ok(await p.locator('.peekbar:has-text("Sedona’s screens · just looking")').count() === 1, 'a bar says whose screens these are');
  ok(await p.evaluate(() => document.body.dataset.theme === 'crochet'), 'it shows her theme');
  ok(await p.evaluate(() => [...document.querySelectorAll('#nav button')].map(x => x.textContent).join(',').includes('Bank')), 'her own tabs: Today, Bank, Me');
  const n0 = await p.evaluate(() => Object.keys(DB.records).length + ':' + JSON.stringify(bank('sedona').merit));
  await p.locator('.item').first().click(); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  await p.evaluate(() => go('bank')); await p.waitForTimeout(150);
  ok(await p.evaluate(() => { askWithdraw('sedona', 'usd', 1); return true; }) && await p.evaluate(() => Object.keys(DB.records).length + ':' + JSON.stringify(bank('sedona').merit)) === n0, 'tapping things changes nothing');
  ok(/Just looking/.test(await p.evaluate(() => document.body.innerText)), 'it says so');
  await p.click('.peekbar button:has-text("Back to me")'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !PEEK && me() === 'chris' && parentMode() && VIEW === 'kid'), 'Back to me: straight to her parent view, no passcode');
  ok(await p.evaluate(() => { const n = Object.keys(DB.records).length; put({ id: 'z1', type: 'flag' }); return Object.keys(DB.records).length === n + 1; }), 'saving works again after');
  // Parent view button inside her Me tab also just ends the peek
  await p.click('button:has-text("See Sedona’s screens")'); await p.evaluate(() => go('me')); await p.waitForTimeout(150);
  await p.click('button:has-text("Parent view")'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !PEEK && parentMode() && !document.querySelector('.modal-overlay')), 'her Parent view button returns without a passcode prompt');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
