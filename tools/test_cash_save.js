// Cash into savings: the Cash box and Save's choice (v53). node tools/test_cash_save.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`, DIR = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: DIR ? 2 : 1 })).newPage(), errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-31T20:00:00Z') });
  await p.goto(URL); await p.waitForTimeout(300); await p.click('.modal-box button:has-text("Sedona")'); await p.waitForTimeout(200);
  const ev = (f, a) => p.evaluate(f, a), box = p.locator('.modal-box'), txt = () => box.innerText(), wait = () => p.waitForTimeout(100);
  const shot = async n => { if (DIR) { await ev(() => document.querySelectorAll('.toast,.confetti').forEach(t => t.remove())); await p.screenshot({ path: `${DIR}/${n}.png` }); } };
  const B = () => ev(() => { const x = bank('sedona'); return [x.merit, x.cents, x.saved].join(); });
  // Sedona's real numbers: 79 tokens, $5 cash from a job, $10.16 saved of $99.99
  await ev(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); ['how_timed', 'how_oneoff', 'how_parent'].forEach(k => Local.set(k + '_n', '3')); const at = Date.now() - 864e5;
    put({ id: 'a1', type: 'adjust', kid: 'sedona', kind: 'merit', amt: 1079, by: 'kat', at }); put({ id: 'a2', type: 'adjust', kid: 'sedona', kind: 'usd', amt: 500, by: 'kat', at });
    put({ id: 's1', type: 'swap', kid: 'sedona', from: 'merit', to: 'save', give: 1000, get: 1000, status: 'ok', at: at + 1, date: '2026-12-30' }); put({ id: 'int_sedona_2026-12-21', type: 'interest', kid: 'sedona', cents: 16, base: 800, rate: 2, week: '2026-12-21', at: at - 9e7 });
    put({ id: 'goal_sedona', type: 'goal', kid: 'sedona', title: 'Therapy pod', cents: 9999 }); go('bank'); });
  ok(await B() === '79,500,1016', 'starts where Sedona is: 79 tokens, $5 cash, $10.16 saved');
  const bb = await p.locator('[data-cash]').boundingBox(); ok(bb.height >= 44 && bb.width >= 44, 'the Cash box is a full-size button'); await shot('a-bank');
  await p.click('[data-cash]'); await wait();
  ok(/Move \$5 to savings/.test(await txt()) && /\$15\.16 of \$99\.99 for Therapy pod \(15%\)/.test(await txt()) && await box.locator('[aria-label=More]').isDisabled(), 'A: the whole $5 is filled in, and it shows where that gets her'); await shot('b-cash');
  await box.locator('[aria-label=Less]').click(); await box.locator('[aria-label=Less]').click(); ok(/Move \$3 to savings/.test(await txt()) && /\$2 stays as cash/.test(await txt()), 'she can move less');
  await box.locator('button', { hasText: 'Keep it as cash' }).click(); await wait(); ok(await B() === '79,500,1016' && await box.count() === 0, 'Keep it as cash changes nothing');
  await p.click('.act:has-text("Save")'); await wait();
  ok(/You have \$5 to collect/.test(await txt()) && /21 more tokens/.test(await txt()) && await p.locator('[data-from=tokens]').isDisabled(), 'B: Save offers her cash, though she’s 21 tokens short'); await shot('c-save');
  await p.click('[data-from=cash]'); await wait(); await box.locator('button', { hasText: 'Move $5' }).click(); await wait();
  ok(await B() === '79,0,1516', 'one tap: $15.16 saved, no cash left, tokens untouched');
  ok(await p.locator('[data-cash]').count() === 0 && await ev(() => tokenFlow(bank('sedona')).net === 79), 'no cash: the box goes back to plain, and her token rows still balance'); await shot('d-after');
  await p.click('.act:has-text("Save")'); await wait(); ok(await box.count() === 0 && await p.locator('#withdraw').count() === 0, 'no cash and too few tokens: just the usual message');
  await ev(() => { put({ id: 'a3', type: 'adjust', kid: 'sedona', kind: 'merit', amt: 100, by: 'kat', at: Date.now() }); render(); }); await p.click('.act:has-text("Save")'); await wait(); ok(await box.count() === 0 && await p.locator('#withdraw').count() === 1, 'no cash: Save goes straight to tokens, as before');
  await p.click('.act:has-text("Save")'); await wait(); ok(await p.locator('#withdraw').count() === 0, 'and tapping it again closes it');
  // odd cents, and cash that changes while the sheet is open
  await ev(() => { put({ id: 'a4', type: 'adjust', kid: 'sedona', kind: 'usd', amt: 240, by: 'kat', at: Date.now() }); render(); }); await p.click('#goal button:has-text("Add to savings")'); await wait(); await p.click('[data-from=cash]'); await wait();
  ok(/Move \$2\.40/.test(await txt()), 'the goal’s Add to savings asks too, cents included'); await box.locator('[aria-label=Less]').click(); ok(/Move \$2 to/.test(await txt()), 'then whole dollars'); await box.locator('[aria-label=More]').click();
  await ev(() => put({ id: 'po', type: 'payout', kid: 'sedona', cents: 240, at: Date.now(), by: 'chris', date: AZ.today() })); await box.locator('button', { hasText: 'Move $2.40' }).click(); await wait(); ok(await B() === '179,0,1516', 'cash Mom or Dad just paid out can’t be saved too');
  // her own money, used for a goal then saved again, stays her own
  ok(await ev(() => { const t = Date.now(); put({ id: 'o', type: 'own', kid: 'river', dir: 'in', cents: 1000, status: 'ok', at: t, answeredAt: t }); put({ id: 'u', type: 'swap', kid: 'river', from: 'save', to: 'usd', give: 1000, get: 1000, status: 'ok', at: t + 1 }); put({ id: 'v', type: 'swap', kid: 'river', from: 'usd', to: 'save', give: 600, get: 600, status: 'ok', at: t + 2 }); const q = ownPart('river'); return q.own === 600 && q.cash === 400; }), 'her own money put back in savings is still hers');
  ok(await ev(() => { put({ id: 'a5', type: 'adjust', kid: 'sedona', kind: 'usd', amt: 300, by: 'kat', at: Date.now() }); Local.set('me', 'chris'); peekAt('sedona'); go('bank'); document.querySelector('[data-cash]').click(); [...document.querySelectorAll('.modal-box button')].find(x => /^Move/.test(x.textContent)).click(); return bank('sedona').cents === 300; }), 'just looking moves nothing');
  ok(await ev(() => document.documentElement.scrollWidth <= 390), 'nothing runs off a 390 px screen'); ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
