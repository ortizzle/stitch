// Where the tokens went, the statement and the goal planner (v50). node tools/test_bankflow.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`, SHOT = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOT ? 2 : 1 })).newPage(); p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-29T17:03:00-07:00') });   // a Tuesday
  await p.goto(URL); await p.clock.runFor(500); await p.click('.modal-box button:has-text("River")'); await p.clock.runFor(500);
  const row = async k => (await p.locator(`[data-flow=${k}] .fl-n`).allInnerTexts()).join(), left = async () => (await p.locator('.fl-sum .fl-n').last().innerText());
  const sums = () => p.evaluate(() => { const B = bank('river'), f = tokenFlow(B); return f.net === B.merit && f.earn + f.usd + f.screen + f.save + f.hold + f.adj === B.merit; });
  // River's real numbers: 531 earned (109 this week), 300 into savings
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); ['how_oneoff', 'how_timed'].forEach(k => Local.set(k + '_n', '3'));
    Object.values(DB.records).filter(r => ['swap', 'adjust', 'inst', 'kudos', 'tutor', 'payout', 'screen', 'goal', 'checkin', 'interest'].includes(r.type)).forEach(r => delete DB.records[r.id]);
    const D = (d, t) => AZ.at(d, t), k = (id, amt, d, t) => put({ id, type: 'kudos', kid: 'river', by: 'kat', trait: 'helpful', amt, date: d, at: D(d, t) });
    k('a', 422, '2026-12-22', '16:00'); k('b', 79, '2026-12-28', '09:00'); k('c', 30, '2026-12-28', '18:00');
    put({ id: 's1', type: 'swap', kid: 'river', from: 'merit', to: 'save', give: 300, get: 300, status: 'ok', at: D('2026-12-23', '12:00'), date: '2026-12-23' });
    put({ id: 'int1', type: 'interest', kid: 'river', cents: 4, base: 300, rate: 2, at: D('2026-12-27', '20:00') });
    put({ id: 'goal_river', type: 'goal', kid: 'river', title: 'Television (in my room)', cents: 30000 }); go('bank'); });
  ok(await row('earn') === '109,531' && await row('save') === '0,−300' && await left() === '231' && await sums(), 'earned 531 (109 this week) − 300 saved = 231 left');
  ok(await row('usd') === '0,0' && await row('screen') === '0,0', 'cash and screen time show even at 0');
  ok(/Savings\s*\$3\.04/.test(await p.locator('.places').innerText()), 'savings has its own place: $3.04');
  const g = await p.locator('#goal').innerText();
  ok(/Next stop: \$5/.test(g) && /\$1\.96 more \(196 tokens\)/.test(g) && !/weeks/.test(g) && !/29696/.test(g), 'the goal shows the next stop, not 396 weeks');
  if (SHOT) await p.screenshot({ path: SHOT + '/bank1.png', fullPage: true });
  // cash (yes), screen time (yes), one waiting, some put back, a parent's change, a job paid in dollars
  await p.evaluate(() => { const at = AZ.at('2026-12-29', '08:00'), sw = (id, from, to, give, get, status, m) => put({ id, type: 'swap', kid: 'river', from, to, give, get, status, at: at + m * 60000, date: AZ.today(), for: to === 'usd' ? 'Book fair' : undefined });
    put({ id: 'd', type: 'kudos', kid: 'river', by: 'chris', trait: 'kind', amt: 600, date: AZ.today(), at });
    sw('c1', 'merit', 'usd', 200, 200, 'ok', 1); sw('sc', 'merit', 'screen', 200, 90, 'ok', 2); sw('bk', 'screen', 'merit', 45, 100, 'ok', 3); sw('no', 'merit', 'usd', 100, 100, 'no', 4); sw('ask', 'merit', 'usd', 100, 100, 'asked', 5);
    put({ id: 'ad', type: 'adjust', kid: 'river', kind: 'merit', amt: -10, reason: 'counted twice', by: 'chris', at: at + 6 * 60000, date: AZ.today() });
    put({ id: 'job', type: 'inst', kind: 'extra', kid: 'river', title: 'Wash the car', pay: 'usd', merit: 500, earned: 500, status: 'verified', verified: true, date: AZ.today(), finishedAt: at + 7 * 60000 }); go('bank'); });
  ok(await row('usd') === '−200,−200' && await row('screen') === '−100,−100' && await row('hold') === '−100,−100' && await row('adj') === '−10,−10', 'cashed out 200, screen time 100 after putting some back, 100 on hold, 10 taken off');
  ok(await left() === '421' && await p.evaluate(() => bank('river').merit) === 421 && await sums(), 'the rows still come to her balance: 421');
  ok(/for \$2/.test(await p.locator('[data-flow=usd]').innerText()) && /for 45 min/.test(await p.locator('[data-flow=screen]').innerText()) && /earned \$5 in cash from jobs/.test(await p.locator('#flow').innerText()), 'it says what they bought, and cash from jobs apart');
  await p.click('[data-flow=usd]'); ok(/Book fair/.test(await p.locator('.modal-box').innerText()) && /1 transaction/.test(await p.locator('.modal-box').innerText()), 'tapping a row lists what is behind it'); await p.click('.modal-box button[aria-label=Close]');
  // the statement
  const st = await p.locator('#statement .st-sum').innerText();
  ok(/On Monday\s*122\s*In\s*\+809\s*Out\s*−510\s*Now\s*421/.test(st), 'started with, in, out, now: ' + st.replace(/\s+/g, ' '));
  const t = await p.locator('#statement').innerText();
  ok(/TODAY/i.test(t) && /YESTERDAY/i.test(t) && /421 left/.test(t) && /Wash the car/.test(t), 'by day, with the balance after each line');
  await p.click('#statement .seg button:has-text("All")'); await p.click('#statement button:has-text("See all")');
  ok(await p.locator('#statement .item').count() === await p.evaluate(() => bank('river').lines.length) && /Tue, Dec 22/i.test(await p.locator('#statement').innerText()) && /422 left/.test(await p.locator('#statement').innerText()), 'All lists every transaction, back to the first');
  if (SHOT) await p.screenshot({ path: SHOT + '/bank2.png', fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390 && [...document.querySelectorAll('.fl-r[data-flow]')].every(x => x.offsetHeight >= 44)), 'fits the phone; rows are tappable');
  // the goal planner
  await p.click('#goal button:has-text("Help me plan this goal")');
  ok(/A big dream/.test(await p.locator('#goalplan').innerText()) && /First stop: \$5/.test(await p.locator('#goalplan').innerText()), '$300 is a big dream with a first stop');
  if (SHOT) await p.screenshot({ path: SHOT + '/plan.png' });
  const q = p.locator('.modal-box input.f'); await q.nth(0).fill('Earbuds'); await q.nth(1).fill('For music on walks'); await q.nth(2).fill('20');
  await p.locator('.modal-box button[aria-label=More]').click(); await p.locator('.modal-box button[aria-label=More]').click();
  const pl = await p.locator('#goalplan').innerText(), per = await p.evaluate(() => /(\d+) tokens/.exec(document.querySelector('.modal-box').innerText)[1]);
  ok(/A steady goal|A quick win/.test(pl) && /around/.test(pl) && await q.nth(0).inputValue() === 'Earbuds', 'a closer goal updates as she types: ' + pl.replace(/\n/g, ' '));
  await p.click('.modal-box button:has-text("Save my goal")');
  const g2 = await p.locator('#goal').innerText();
  ok(/Earbuds/.test(g2) && /For music on walks/.test(g2) && new RegExp('My plan: save ' + per + ' tokens a week. This week: 0').test(g2), 'her goal card keeps the why and the plan');
  ok(await p.evaluate(() => { askWithdraw('river', 'save', 1); return /This week: 100/.test(document.getElementById('goal').innerText); }) && await sums(), 'saving counts toward this week’s plan');
  await p.evaluate(() => { del('goal_river'); render(); }); await p.click('button:has-text("Help me set a goal")');
  ok(await p.locator('.modal-box .chip').count() === 4, 'with no goal it starts with what kind of thing');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
