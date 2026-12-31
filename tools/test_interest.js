// Interest on savings, the savings chart, and screen time in 30-min steps up to 2 h. node tools/test_interest.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-14T17:00:00Z') });   // Mon Dec 14, 10 AM Arizona
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Sedona")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    DB.records.settings = { id: 'settings', type: 'settings', v: { meritPerDollar: 50, meritPer30: 150, screenBlock: 30 }, updatedAt: 1 };   // these tests were written for 50 tokens = $1 and 150 per 30 min
    put({ id: 'a1', type: 'adjust', kid: 'sedona', kind: 'merit', amt: 1500, by: 'kat', at: Date.now() });
    put({ id: 'goal_sedona', type: 'goal', kid: 'sedona', title: 'Earbuds', cents: 2500 });
    askWithdraw('sedona', 'save', 10); accrueInterest(); });
  ok(await p.evaluate(() => bank('sedona').saved === 1000 && all('interest').length === 0), 'no interest before Sunday');
  // Sunday 7 PM: not yet; 8 PM: paid
  await p.clock.setSystemTime(new Date('2026-12-21T02:00:00Z')); // Sun Dec 20, 7 PM AZ
  ok(await p.evaluate(() => { accrueInterest(); return all('interest').length === 0; }), 'not before 8 PM Sunday');
  await p.clock.setSystemTime(new Date('2026-12-21T03:30:00Z')); // Sun 8:30 PM AZ
  ok(await p.evaluate(() => { accrueInterest(); accrueInterest(); const r = all('interest'); return r.length === 1 && r[0].cents === 20 && r[0].id === 'int_sedona_2026-12-14'; }), 'Sunday 8 PM pays 2% once: 20¢ on $10');
  ok(await p.evaluate(() => bank('sedona').saved === 1020 && bank('sedona').interest === 20), 'interest goes into her savings');
  ok(await p.evaluate(() => { put({ id: 'int_sedona_2027-01', type: 'interest', kid: 'sedona', month: '2027-01', cents: 9, base: 450, rate: 2, at: Date.now() }); const n = bank('sedona').interest; delete DB.records['int_sedona_2027-01']; _ver++; return n === 20; }), 'a monthly payment from a phone still on v52 or v53 is ignored');
  // money she asked to take out doesn't earn; next week compounds
  await p.clock.setSystemTime(new Date('2026-12-22T17:00:00Z')); // Tue
  await p.evaluate(() => { askFromSavings('sedona', 100, 'Book'); });
  await p.clock.setSystemTime(new Date('2026-12-28T04:00:00Z')); // Sun Dec 27, 9 PM AZ
  ok(await p.evaluate(() => { accrueInterest(); const r = DB.records['int_sedona_2026-12-21']; return r && r.base === 920 && r.cents === 18; }), 'week 2: 2% on $9.20 still locked (the $1 asked out earns nothing)');
  // cap setting
  ok(await p.evaluate(() => { const c = get('settings') || { id: 'settings', type: 'settings', v: {} }; put(Object.assign({}, c, { v: Object.assign({}, c.v, { interestCapDollars: 5 }) })); const v = interestFor(2000); put(Object.assign({}, c, { v: Object.assign({}, c.v, { interestCapDollars: 0 }) })); return v === 10 && interestFor(2000) === 40; }), 'a cap, when set, limits interest; 0 means no cap');
  // the $100 limit (v55): the default, set once on a family that had none, and a parent's own choice afterwards stays
  ok(await p.evaluate(() => { const c = get('settings'), set = n => put(Object.assign({}, get('settings'), { v: Object.assign({}, c.v, { interestCapDollars: n }) })), at = () => settings().interestCapDollars, out = [DEFAULTS.interestCapDollars === 100];
    delete DB.records.seeded_v55; set(0); migrateV55(); out.push(at() === 100, interestFor(10000) === 200, interestFor(25000) === 200, interestFor(4000) === 80);
    set(0); migrateV55(); out.push(at() === 0); delete DB.records.seeded_v55; set(250); migrateV55(); out.push(at() === 250);
    set(100); let v = 10000; for (let i = 0; i < 52; i++) v += interestFor(v); out.push(v === 20400, capTail() === ' on the first $100'); set(0); out.push(capTail() === ''); set(100); return out.every(Boolean) || JSON.stringify(out); }) === true, 'interest is on the first $100: $2 a week at most, set once, and a parent can change it');
  // Today cheer, goal card line, chart
  await p.clock.setSystemTime(new Date('2026-12-28T15:00:00Z')); // Mon 8 AM
  await p.evaluate(() => go('today')); await p.waitForTimeout(200);
  ok(/Your savings grew by \$0\.18 while you slept/.test(await p.evaluate(() => document.body.innerText)), 'her Today cheers the interest');
  await p.evaluate(() => go('bank')); await p.waitForTimeout(200);
  ok(await p.locator('#goal button:has-text("How your savings grow")').count() === 1 && await p.locator('#goal svg[role=img]').count() === 0, 'the savings details fold behind “How your savings grow” (v28)');
  ok(/What’s interest\?/.test(await p.evaluate(() => document.body.innerText)), 'a one-line “What’s interest?” sits under the goal');
  await p.click('#goal button:has-text("How your savings grow")'); await p.waitForTimeout(150);
  const t = await p.evaluate(() => document.body.innerText);
  ok(/Your savings grow 2% every Sunday/.test(t) && /This Sunday: \+\$0\.\d\d interest/.test(t) && /earned \$0\.38 so far/.test(t), 'the goal card shows the rate, this Sunday’s interest and the total');
  ok(/interest gets you to Earbuds \d+ weeks? sooner/.test(t), 'it says how much sooner interest gets her there');
  ok(await p.evaluate(() => { const svg = document.querySelector('#goal svg[role=img]'); return svg && svg.querySelectorAll('rect[fill="#E3A21A"]').length >= 1 && svg.querySelectorAll('rect[fill="#1F7A55"]').length >= 2 && /interest/.test(svg.getAttribute('aria-label')); }), 'the chart stacks interest on her deposits');
  ok(/You put in \$9\b/.test(t) && /Interest earned \$0\.38/.test(t) && /Interest \$0\.38/.test(t), 'the legend names both parts with their amounts (chart and goal bar)');
  ok(await p.evaluate(() => { const r = project('sedona', 1000, 52); return r.put === 52000 && r.int > 8000 && r.int < 10400 && r.bal === r.put + r.int + bank('sedona').saved; }), 'the projection adds up: deposits + interest + what she has');
  await p.click('#goal .chip:has-text("$10 a week")'); await p.waitForTimeout(100);
  ok(/In a year you’d have \$[\d,]+, and \$[\d,]+ of it is interest the bank paid you/.test(await p.locator('#goal').innerText()) && /In 6 months:/.test(await p.locator('#goal').innerText()), 'the goal card shows where saving $10 a week leads');
  await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));
  await p.locator('#goal').screenshot({ path: process.env.SHOT || '/tmp/interest.png' });
  // the earnings calculator
  ok(await p.evaluate(() => { const r = calcPlan('sedona', 500, 100, 52), pr = project('sedona', 1000, 52); return r.saveWk === 1000 && r.saved === pr.bal && r.int === pr.int && r.spendMerit === 0; }), 'calculator: 500 tokens a week, all saved, is $10 a week into savings');
  ok(await p.evaluate(() => { const r = calcPlan('sedona', 600, 50, 4); return r.saveWk === 600 && r.spendMerit === 1200 && r.cash === 2400 && r.screen === 240; }), 'calculator: half saved, the rest shown as cash or screen time');
  ok(await p.evaluate(() => { const r = calcPlan('sedona', 500, 50, 26); return r.goal && r.goalWk > 0; }), 'calculator: says when she’d reach her goal');
  ok(await p.evaluate(() => weeklyMeritAll('sedona') > 0), 'calculator: knows what doing everything on her list is worth');
  await p.evaluate(() => { go('bank'); }); await p.waitForTimeout(150);
  await p.click('.act:has-text("Plan")'); await p.waitForTimeout(150);
  await p.fill('.modal-box input[aria-label="Tokens you earn a week"]', '500');
  await p.evaluate(() => { const sl = document.querySelector('.modal-box input[type=range]'); sl.value = 100; sl.dispatchEvent(new Event('input')); });
  await p.fill('.modal-box input[aria-label="Weeks"]', '52'); await p.waitForTimeout(100);
  const want = await p.evaluate(() => money(project('sedona', 1000, 52).bal));
  ok((await p.locator('#calc-out').innerText()).includes('After 52 weeks') && (await p.locator('#calc-out').innerText()).includes(want + ' saved'), 'typed amounts and the slider: 500 earned, all saved, 52 weeks → ' + want);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.getAttribute('aria-label') === 'Weeks'), 'typing keeps her in the box (only the answer redraws)');
  ok(/Each week, 500 tokens could become/.test(await p.locator('.modal-box').innerText()) && /\$10\.00\s*saved|\$10\s*saved/.test(await p.locator('.modal-box').innerText()) && /1 h 30\s*screen time/.test(await p.locator('.modal-box').innerText()), 'it shows what her week of Merit can become: saved, cash or screen time');
  await p.evaluate(() => { const sl = document.querySelector('.modal-box input[type=range]'); sl.value = 40; sl.dispatchEvent(new Event('input')); }); await p.waitForTimeout(50);
  ok(/Save 200 \(40%\)/.test(await p.locator('.modal-box').innerText()) && /Spend 300/.test(await p.locator('.modal-box').innerText()), 'the slider splits save and spend');
  await p.locator('.modal-box').screenshot({ path: (process.env.SHOT || '/tmp/interest.png').replace('.png', '-calc.png') });
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  // screen time: 30-min steps, at most 2 h
  ok(await p.evaluate(() => { CTX.wd = { to: 'screen', n: 9 }; render(); return /2 h/.test(document.querySelector('#withdraw').innerText) && document.querySelector('#withdraw button[aria-label="More"]').disabled; }), 'screen time stops at 2 h a request');
  ok(await p.evaluate(() => { const n = all('swap').length; askWithdraw('sedona', 'screen', 5); return all('swap').length === n; }), 'more than 2 h at once is refused');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
