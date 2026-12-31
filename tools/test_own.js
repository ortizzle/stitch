// Her own money into savings, and the interest lesson. node tools/test_own.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`, DIR = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: DIR ? 2 : 1 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2027-01-11T17:00:00Z') });
  await p.goto(URL); await p.waitForTimeout(300); await p.click('.modal-box button:has-text("River")'); await p.waitForTimeout(200);
  const ev = f => p.evaluate(f), txt = () => p.locator('body').innerText(), box = p.locator('.modal-box'), shot = async n => { if (DIR) { await ev(() => document.querySelectorAll('.toast,.confetti').forEach(t => t.remove())); await p.screenshot({ path: `${DIR}/${n}.png` }); } };
  await ev(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); ['how_timed', 'how_oneoff', 'how_parent'].forEach(k => Local.set(k + '_n', '3'));
    put({ id: 'a1', type: 'adjust', kid: 'river', kind: 'merit', amt: 700, by: 'kat', at: Date.now() - 1000 }); put({ id: 'goal_river', type: 'goal', kid: 'river', title: 'Skates', cents: 6000 }); askWithdraw('river', 'save', 5); go('today'); });
  // the lesson card on Today, then all five cards
  ok(await p.locator('[data-lesson-new]').count() === 1, 'her Today offers the lesson'); await p.locator('[data-lesson-new]').scrollIntoViewIfNeeded(); await shot('0-today');
  await p.click('[data-lesson-new] button:has-text("Show me")');
  ok(/\$10\s+→\s+\$10\.20/.test(await box.innerText()) && /2% a week/.test(await box.innerText()), 'card 1: $10 becomes $10.20 in a week'); await shot('1');
  await p.click('.modal-box button:has-text("Next")');
  for (let i = 0; i < 3; i++) await p.click('.modal-box button:has-text("Next week")');
  ok(/\$53\.06/.test(await box.innerText()) && /earning interest too/.test(await box.innerText()), 'card 2: $50 after 3 weeks is $53.06, and it points out interest on interest'); await shot('2');
  for (let i = 0; i < 13; i++) { const x = p.locator('.modal-box button:has-text("Skip 4 weeks")'); if (await x.count()) await x.click(); }
  ok(/After 52 weeks/.test(await box.innerText()) && await p.locator('.modal-box button:has-text("whole year")').isDisabled(), 'it stops at a year');
  await p.click('.modal-box .chip:has-text("$100")'); for (let i = 0; i < 2; i++) await p.click('.modal-box button:has-text("Next week")');
  ok(/\$104/.test(await box.innerText()) && /past \$100 the bank adds \$2 every week/.test(await box.innerText()), 'past $100 it says the bank adds $2 a week, not that interest keeps growing'); await shot('2b');
  await p.locator('.modal-box button', { hasText: /^Next$/ }).click(); await p.click('.modal-box button:has-text("the same")');
  ok(/Good guess, but look/.test(await box.innerText()) && /\$8\d\.\d\d.*\$50\.\d\d/.test(await box.innerText()), 'card 3: starting sooner earns more, and a wrong guess is kind'); await shot('3');
  await p.locator('.modal-box button', { hasText: /^Next$/ }).click(); await p.click('.modal-box .chip:has-text("200 tokens")');
  ok(await ev(() => document.querySelector('#lesson').innerText.includes(money(project('river', 200, 52).bal))), 'card 4: tokens a week use the same maths as the calculator'); await shot('4');
  await p.locator('.modal-box button', { hasText: /^Next$/ }).click();
  ok(/Sun, Jan 17/.test(await box.innerText()) && /Your \$5 would earn \$0\.10/.test(await box.innerText()) && /it’s \$0\.20/.test(await box.innerText()), 'card 5: her next payday and her own numbers'); await shot('5');
  await p.click('.modal-box button:has-text("I get it")'); await p.waitForTimeout(100);
  ok(await p.locator('[data-lesson-new]').count() === 0 && await ev(() => bank('river').merit === 200 && bank('river').saved === 500), 'finished: the card goes, and the lesson changed no money');
  // she says she has $20: nothing counts yet
  await ev(() => go('bank')); await p.click('#own button:has-text("Add my own money")'); await p.fill('.modal-box input', '20'); await p.click('.modal-box .chip:has-text("A gift")');
  ok(/\$25, 41% of the way to Skates/.test(await box.innerText()), 'she sees where it would get her'); await shot('6-add');
  await p.click('.modal-box button:has-text("Tell Mom or Dad")'); await p.waitForTimeout(100);
  ok(await ev(() => bank('river').saved === 500 && needs().filter(x => x.kind === 'own').length === 1) && /Hand it to Mom or Dad/.test(await txt()), 'it waits until a parent has the cash');
  // the parent confirms three days later
  await p.clock.setSystemTime(new Date('2027-01-14T17:00:00Z'));
  await ev(() => { Local.set('me', 'chris'); go('family'); }); ok(/Add \$20 of her own/.test(await txt()), 'Dad sees it in To talk about');
  await p.locator('.talk', { hasText: 'of her own' }).locator('button', { hasText: 'Decide' }).click(); await shot('7-dad'); await p.click('.modal-box button:has-text("I have the cash")'); await p.waitForTimeout(150);
  ok(await ev(() => { const x = bank('river'); return x.saved === 2500 && x.merit === 200 && x.cents === 0 && ownPart('river').own === 2000 && earnedOn('river', AZ.today()).merit === 0 && earnedOn('river', AZ.today()).cents === 0; }), 'yes: $20 is in savings, and nothing counts as earned');
  ok(await ev(() => savedAt('river', AZ.at('2027-01-13', '12:00')).total === 500 && tokenFlow(bank('river')).net === 200 && periodStats('river', '2027-01-11', '2027-01-17').saved === 2500), 'it starts the day Dad had the cash; token rows still balance; the Dashboard counts it as saved');
  await ev(() => { Local.set('me', 'river'); go('today'); }); ok(/Your \$20 is in your savings/.test(await txt()), 'her Today tells her');
  await ev(() => go('bank')); const t = await txt();
  ok(/From tokens \$5/.test(t) && /Your own \$20/.test(t) && /Your own money into savings/.test(t), 'the goal bar and the statement show it apart from her tokens'); await p.locator('#goal').scrollIntoViewIfNeeded(); await shot('8-bank');
  // can't become tokens or be taken as token savings
  await p.click('button:has-text("Need some early?")'); ok(/from the \$5 you built from tokens/.test(await box.innerText()), 'Need some early? covers only what tokens built'); await ev(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  // take some back
  await p.click('#own button:has-text("Take it back")'); await p.fill('.modal-box input', '21'); await p.click('.modal-box button:has-text("Ask for it back")'); ok(await ev(() => all('own').length === 1), 'never more than she put in');
  await p.fill('.modal-box input', '8'); await p.click('.modal-box button:has-text("Ask for it back")'); await p.waitForTimeout(80);
  ok(await ev(() => bank('river').saved === 1700 && ownPart('river').own === 1200), 'what she asked for stops earning at once');
  await ev(() => { const o = all('own').find(x => x.dir === 'out'); patch(o.id, { status: 'no', answeredBy: 'chris', answeredAt: Date.now() }); }); ok(await ev(() => bank('river').saved === 2500), 'Not yet puts it back in savings');
  await ev(() => { put({ id: 'o2', type: 'own', kid: 'river', dir: 'out', cents: 800, status: 'ok', at: Date.now(), answeredAt: Date.now(), answeredBy: 'chris' }); }); ok(await ev(() => bank('river').saved === 1700 && bank('river').cents === 0 && bank('river').merit === 200), 'handed back: out of savings, never into cash or tokens');
  // Sunday: the same interest on everything
  await p.clock.setSystemTime(new Date('2027-01-18T04:00:00Z')); ok(await ev(() => { accrueInterest(); const r = get('int_river_2027-01-11'); return r.base === 1700 && r.cents === 34; }), 'Sunday pays 2% on all $17');
  // a goal reached with her own money in it: that part can't turn into tokens
  ok(await ev(() => { put({ id: 'sw9', type: 'swap', kid: 'river', from: 'save', to: 'usd', give: 1734, get: 1734, status: 'ok', at: Date.now() + 1 }); const q = ownPart('river'), m = bank('river').merit; rebank('river', 'usd', 6); const a = bank('river').merit === m; rebank('river', 'usd', 5); return q.own === 0 && q.cash === 1200 && a && bank('river').merit > m; }), 'after using savings, only the part tokens built can go back to tokens');
  // a parent records it directly
  await ev(() => { Local.set('me', 'kat'); go('kid', { kid: 'sedona' }); }); await p.click('button:has-text("She gave me money to save")'); await p.fill('.modal-box input', '12.50'); await p.click('.modal-box button:has-text("I have the cash")'); await p.waitForTimeout(80);
  ok(await ev(() => bank('sedona').saved === 1250 && needs().length === 0), 'a parent can add it in one step, cents and all');
  ok(await ev(() => { Local.set('me', 'chris'); peekAt('river'); const n = all('own').length; go('bank'); ownSheet('river'); const i = document.querySelector('.modal-box input'); i.value = '5'; [...document.querySelectorAll('.modal-box button')].find(x => /Tell Mom/.test(x.textContent)).click(); return all('own').length === n; }), 'just looking at her screens adds nothing');
  ok(await ev(() => document.documentElement.scrollWidth <= 390), 'nothing runs off a 390 px screen');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
