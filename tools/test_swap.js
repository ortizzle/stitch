// The Bank's swap converter: node tools/test_swap.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("River")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    Object.values(DB.records).filter(r => ['swap', 'adjust', 'inst', 'kudos', 'tutor', 'payout', 'screen'].includes(r.type)).forEach(r => delete DB.records[r.id]);
    put({ id: 'adj1', type: 'adjust', kid: 'river', kind: 'merit', amt: 500, by: 'chris', at: Date.now() });
    // an old one-way swap record still counts
    put({ id: 'old1', type: 'swap', kid: 'river', to: 'usd', merit: 50, qty: 100, at: Date.now(), date: AZ.today() });
    go('bank'); });
  await p.waitForTimeout(200);
  const B = () => p.evaluate(() => { const x = bank('river'); return [x.merit, x.cents, x.screen]; });
  ok(JSON.stringify(await B()) === '[450,100,0]', 'an old Merit → $1 swap still counts: ' + JSON.stringify(await B()));
  ok(await p.locator('#swap').count() === 1, 'the Bank shows the Swap card');
  // Merit → screen: step up to 2 blocks (300 Merit → 1 h)
  await p.click('#swap button[aria-label="More"]'); await p.waitForTimeout(100);
  ok(/300 Merit/.test(await p.locator('#swap').innerText()) && /for 1 h/.test(await p.locator('#swap').innerText()), 'the stepper shows what she gives and gets');
  ok(/After: 150 Merit/.test(await p.locator('#swap').innerText()), 'it shows what she will have left');
  await p.click('#swap button.btn.big'); await p.waitForTimeout(200);
  ok(JSON.stringify(await B()) === '[150,100,60]', 'Merit → screen time moved: ' + JSON.stringify(await B()));
  // reset to a known state through the engine
  const st = await B();
  // screen → Merit, back at the same rate
  await p.evaluate(() => { doSwap('river', 'screen', 'merit', 1); });
  const st2 = await B(); ok(st2[0] === st[0] + 150 && st2[2] === st[2] - 30, 'screen time swaps back to Merit at the same rate');
  // money → screen: $3 per 30 min
  await p.evaluate(() => { put({ id: 'adj2', type: 'adjust', kid: 'river', kind: 'usd', amt: 500, by: 'chris', at: Date.now() }); doSwap('river', 'usd', 'screen', 1); });
  const st3 = await B(); ok(st3[1] === st2[1] + 500 - 300 && st3[2] === st2[2] + 30, 'money → screen time is $3 per 30 min');
  // can't over-swap; booked screen can't move
  ok(await p.evaluate(() => { const n = all('swap').length; doSwap('river', 'merit', 'usd', 999); return all('swap').length === n; }), 'a swap bigger than her balance is refused');
  ok(await p.evaluate(() => { put({ id: 'bk1', type: 'screen', kid: 'river', day: AZ.today(), start: '13:00', mins: bank('river').screen, status: 'asked' }); return swapMax('river', 'screen', 'merit') === 0; }), 'booked screen time can’t be swapped');
  // ledger and report
  ok(await p.evaluate(() => bank('river').lines.some(l => /Swapped from 30 min/.test(l.label) && l.amt === 150)), 'the ledger shows Merit coming back from screen time');
  ok(await p.evaluate(() => { go('bank'); return /Booked screen time and money already paid out can’t move/.test(document.body.innerText); }), 'the card explains what can’t move');
  await p.evaluate(() => { CTX.sw = { from: 'merit', to: 'screen', n: 1 }; go('bank'); }); await p.waitForTimeout(150);
  await p.locator('#swap').scrollIntoViewIfNeeded(); await p.screenshot({ path: process.env.SHOT || '/tmp/swap.png' });
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
