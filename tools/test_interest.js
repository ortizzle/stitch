// Interest on savings, the savings chart, and screen time in 30-min steps up to 2 h. node tools/test_interest.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2027-01-11T17:00:00Z') });   // Mon Jan 11, 10 AM Arizona
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Sedona")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    DB.records.settings = { id: 'settings', type: 'settings', v: { meritPerDollar: 50, meritPer30: 150, screenBlock: 30 }, updatedAt: 1 };   // these tests were written for 50 tokens = $1 and 150 per 30 min
    put({ id: 'a1', type: 'adjust', kid: 'sedona', kind: 'merit', amt: 1500, by: 'kat', at: Date.now() });
    put({ id: 'goal_sedona', type: 'goal', kid: 'sedona', title: 'Earbuds', cents: 2500 });
    askWithdraw('sedona', 'save', 10); accrueInterest(); });
  ok(await p.evaluate(() => bank('sedona').saved === 1000 && all('interest').length === 0), 'no interest on the day she saves');
  await p.clock.setSystemTime(new Date('2027-01-18T04:00:00Z')); // Sun Jan 17, 9 PM AZ
  ok(await p.evaluate(() => { accrueInterest(); return all('interest').length === 0; }), 'a Sunday in the middle of the month pays nothing');
  await p.clock.setSystemTime(new Date('2027-02-01T02:00:00Z')); // Jan 31, 7 PM AZ
  ok(await p.evaluate(() => { accrueInterest(); return all('interest').length === 0 && nextInterest('sedona').day === 'Tonight'; }), 'not before 8 PM on the last day; the card says Tonight');
  await p.clock.setSystemTime(new Date('2027-02-01T03:30:00Z')); // Jan 31, 8:30 PM AZ (already Feb 1 in UTC)
  ok(await p.evaluate(() => { accrueInterest(); accrueInterest(); const r = all('interest'); return r.length === 1 && r[0].cents === 20 && r[0].id === 'int_sedona_2027-01'; }), 'the last day at 8 PM pays 2% once: 20¢ on $10');
  ok(await p.evaluate(() => bank('sedona').saved === 1020 && bank('sedona').interest === 20 && nextPayday() === '2027-02-28'), 'interest goes into her savings; the next one is Feb 28');
  ok(await p.evaluate(() => { put({ id: 'int_sedona_2026-12-21', type: 'interest', kid: 'sedona', week: '2026-12-21', cents: 7, base: 350, rate: 2, at: AZ.at('2026-12-27', '20:00') });
    put({ id: 'int_sedona_2026-12-28', type: 'interest', kid: 'sedona', week: '2026-12-28', cents: 9, base: 450, rate: 2, at: AZ.at('2027-01-03', '20:00') }); const n = bank('sedona').interest; del('int_sedona_2026-12-21'); del('int_sedona_2026-12-28'); return n === 27; }), 'Sundays already paid stay; a weekly payment from an old version after the switch is ignored');
  // money she asked to take out doesn't earn; the next month compounds
  await p.clock.setSystemTime(new Date('2027-02-09T17:00:00Z'));
  await p.evaluate(() => { askFromSavings('sedona', 100, 'Book'); });
  await p.clock.setSystemTime(new Date('2027-03-01T04:00:00Z')); // Feb 28, 9 PM AZ
  ok(await p.evaluate(() => { accrueInterest(); const r = DB.records['int_sedona_2027-02']; return r && r.base === 920 && r.cents === 18; }), 'month 2: 2% on $9.20 still locked (the $1 asked out earns nothing)');
  // cap setting
  ok(await p.evaluate(() => { const c = get('settings') || { id: 'settings', type: 'settings', v: {} }; put(Object.assign({}, c, { v: Object.assign({}, c.v, { interestCapDollars: 5 }) })); const v = interestFor(2000); put(Object.assign({}, c, { v: Object.assign({}, c.v, { interestCapDollars: 0 }) })); return v === 10 && interestFor(2000) === 40; }), 'a cap, when set, limits interest; 0 means no cap');
  // Today cheer, goal card line, chart
  await p.clock.setSystemTime(new Date('2027-03-01T15:00:00Z')); // Mar 1, 8 AM
  await p.evaluate(() => go('today')); await p.waitForTimeout(200);
  ok(/Your savings grew by \$0\.18 while you slept/.test(await p.evaluate(() => document.body.innerText)), 'her Today cheers the interest');
  await p.evaluate(() => go('bank')); await p.waitForTimeout(200);
  ok(await p.locator('#goal button:has-text("How your savings grow")').count() === 1 && await p.locator('#goal svg[role=img]').count() === 0, 'the savings details fold behind “How your savings grow” (v28)');
  ok(/What’s interest\?/.test(await p.evaluate(() => document.body.innerText)), 'a one-line “What’s interest?” sits under the goal');
  await p.click('#goal button:has-text("How your savings grow")'); await p.waitForTimeout(150);
  const t = await p.evaluate(() => document.body.innerText);
  ok(/Your savings grow 2% every month/.test(t) && /On Wed, Mar 31: \+\$0\.\d\d interest/.test(t) && /earned \$0\.38 so far/.test(t), 'the goal card shows the rate, the next interest and its date and the total');
  ok(await p.evaluate(() => { put({ id: 'goal_sedona', type: 'goal', kid: 'sedona', title: 'Earbuds', cents: 20000 }); const w = interestSooner('sedona', { cents: 20000 }); const n = w.sooner; put({ id: 'goal_sedona', type: 'goal', kid: 'sedona', title: 'Earbuds', cents: 2500 }); return n > 0; }), 'interest gets her to a big goal sooner');
  ok(await p.evaluate(() => { const hit = []; for (let i = 1; i <= 53; i++) if (paydayIn(i, '2027-03-01')) hit.push(i); return hit.join() === '5,9,13,18,22,27,31,35,40,44,48,53'; }), 'looking ahead from Mar 1, each month end lands once, in its own week (Feb 29, 2028 is in week 53)');
  ok(await p.evaluate(() => { const svg = document.querySelector('#goal svg[role=img]'); return svg && svg.querySelectorAll('rect[fill="#E3A21A"]').length >= 1 && svg.querySelectorAll('rect[fill="#1F7A55"]').length >= 2 && /interest/.test(svg.getAttribute('aria-label')); }), 'the chart stacks interest on her deposits');
  ok(/You put in \$9\b/.test(t) && /Interest earned \$0\.38/.test(t) && /Interest \$0\.38/.test(t), 'the legend names both parts with their amounts (chart and goal bar)');
  ok(await p.evaluate(() => { const r = project('sedona', 1000, 52); return r.put === 52000 && r.int > 5000 && r.int < 8000 && r.bal === r.put + r.int + bank('sedona').saved; }), 'the projection adds up: deposits + interest + what she has');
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
