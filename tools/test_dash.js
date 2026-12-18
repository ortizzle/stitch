// Dashboard, direction B: Merit vs last week, done day by day, paid/screen/saved, Worth a word, Copy for Claude. node tools/test_dash.js [port]
// Clock: Sat Dec 19, 2026, 8:00 PM Arizona. Seeds Dec 7–19.
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-20T03:00:00Z') });
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  const seeded = await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    let n = 0;
    for (let d = '2026-12-07'; d <= '2026-12-19'; d = AZ.addDays(d, 1)) KIDS.forEach((k, ki) => listFor(k.id, d).forEach((r, i) => {
      if (r.kind === 'weekly' || r.date !== d) return;
      const skip = r.slot === 'evening' && (i + ki + +d.slice(8)) % 3 === 0;   // some evenings missed
      if (r.title === 'Study time' && k.id === 'sedona') return;   // she never does study time: Ask about
      if (skip) return;
      patch(r.id, Object.assign({}, stripVirtual(r), { status: 'done', finishedAt: AZ.at(d, '19:00'), earned: r.merit, verified: true })); n++;
    }));
    put({ id: 'py1', type: 'payout', kid: 'sedona', cents: 500, by: 'chris', method: 'cash', at: AZ.at('2026-12-16', '18:00') });
    put({ id: 'sv1', type: 'swap', kid: 'sedona', from: 'merit', to: 'save', give: 150, get: 300, status: 'ok', at: AZ.at('2026-12-15', '18:00') });
    put({ id: 'sc1', type: 'screen', kid: 'river', day: '2026-12-19', start: '14:00', mins: 60, status: 'ok' });
    PARENT_UNLOCKED = true; Local.set('dash_who2', 'sedona'); go('dash'); return n; });
  await p.waitForTimeout(250);
  ok(seeded > 50, 'seeded ' + seeded + ' done tasks');
  ok(await p.locator('#nav button:has-text("Dashboard")').count() === 1 && await p.locator('#nav button.on:has-text("Dashboard")').count() === 1, 'the Report tab is now Dashboard');
  const want = await p.evaluate(() => [periodStats('sedona', '2026-12-14', '2026-12-20').merit, earnedOn('sedona', '2026-12-07', '2026-12-12').merit]);
  const t = await p.evaluate(() => document.querySelector('#app').innerText);
  ok(t.includes(String(want[0])) && new RegExp((want[0] === want[1] ? 'same as' : '[+−]' + Math.abs(want[0] - want[1]) + ' vs') + ' last week by Saturday').test(t), 'Merit this week, against last week up to the same day: ' + JSON.stringify(want));
  { const want2 = await p.evaluate(() => [earnedOn('sedona', AZ.today(), AZ.today()).merit, earnedOn('sedona', '2026-12-01', AZ.today()).merit, earnedOn('sedona', '2000-01-01', AZ.today()).merit]); const mt = await p.locator('.card:has-text("Tokens earned") .dtab').innerText();
    ok(want2.every(v => mt.includes(String(v))) && /Today/i.test(mt) && /This month/i.test(mt) && /Ever/i.test(mt), 'Tokens earned today, this month and ever: ' + JSON.stringify(want2)); }
  ok(await p.locator('svg[role=img][aria-label^="Tokens so far"] path').count() === 2, 'a line for this week and a dashed one for last week');
  ok(await p.locator('.grow .gc').count() >= 21, 'Done, day by day: a square per part of the day per day');
  ok(/Morning/.test(t) && /Evening/.test(t) && /% done/.test(t), 'rows by part of the day, with the % done');
  ok(/PAID OUT\s*\$5/i.test(t) && /SAVED\s*\$3/i.test(t), 'paid out $5, saved $3');
  ok(/Worth a word with Sedona/i.test(t) && /Study time: not done \d+ times/.test(t), 'Worth a word asks about study time');
  ok(/Praise:/.test(t) && /days in a row of the whole morning routine|saved \$3/.test(t), 'and finds something to praise');
  await p.locator('.grow .gc:not([disabled])').first().click(); await p.waitForTimeout(150);
  ok(await p.locator('.modal-box .item').count() >= 1, 'tapping a square lists those tasks');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  // drill down: a number opens its lines; a % opens its tasks
  await p.locator('.card:has-text("Tokens earned") .dc.link').nth(1).click(); await p.waitForTimeout(150);
  ok(await p.locator('.modal-box .item').count() > 5 && /tokens/.test(await p.locator('.modal-box').innerText()), 'tapping a token total lists the lines behind it');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  ok(await p.locator('.grow .gc.gp').count() >= 5 && /\d+%/.test(await p.locator('.grow .gc.gp').last().innerText()), 'Done day by day has a Week % column and an All row');
  await p.locator('.grow .gc.gp').last().click(); await p.waitForTimeout(150);
  ok(await p.locator('.modal-box .item').count() > 10, 'the % opens its tasks');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  ok(await p.locator('.card.word button.chip:has-text("Not done · Study time")').count() === 1, 'Worth a word links to the tasks it means');
  // Both
  await p.click('.seg button:has-text("Both")'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => { const t = [...document.querySelectorAll('.card')].find(c => /^Tokens this week/.test(c.innerText)); return t && /Sedona[\s\S]*River[\s\S]*Total/.test(t.innerText); }), 'Both: tokens as a table, Sedona, River and Total');
  ok(await p.locator('.card:has-text("Money and screen time") .dtab').count() === 1, 'Both: money and screen time as a table');
  ok(await p.locator('svg[role=img][aria-label^="Tokens so far"] path').count() === 2 && /Worth a word with Sedona[\s\S]*Worth a word with River/i.test(await p.evaluate(() => document.querySelector('#app').innerText)), 'Both: a line per girl and a word for each');
  ok(/Total[\s\S]*1 h/.test(await p.locator('.card:has-text("Money and screen time")').innerText()), 'screen time used adds up across both');
  // Month and paging
  await p.click('.seg button:has-text("Month")'); await p.waitForTimeout(150);
  ok(/Done, week by week/.test(await p.evaluate(() => document.querySelector('#app').innerText)), 'Month groups the squares by week');
  await p.click('button[aria-label="Earlier"]'); await p.waitForTimeout(150);
  ok(/November 2026/.test(await p.evaluate(() => document.querySelector('#app').innerText)), '‹ goes back a month');
  // Copy for Claude
  await p.click('button[aria-label="Later"]'); await p.waitForTimeout(100);
  await p.click('button:has-text("Copy for Claude")'); await p.waitForTimeout(200);
  const clip = await p.evaluate(() => navigator.clipboard.readText()).catch(() => '');
  ok(/^I’m a parent\./.test(clip) && /## Sedona/.test(clip) && /## River/.test(clip) && /Not done: .*Study time/.test(clip), 'Copy for Claude puts a plain summary on the clipboard');
  ok(!/tutorName|gist|ghp_|sk-ant/i.test(clip), 'with nothing private in it');
  await p.click('button:has-text("Full report")'); await p.waitForTimeout(150);
  ok(/Weekly report/.test(await p.evaluate(() => document.querySelector('#app').innerText)) && await p.locator('#nav button.on:has-text("Dashboard")').count() === 1, 'the full report is a tap away');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await p.evaluate(() => go('dash', { who: 'both' })); await p.waitForTimeout(150);
  await p.screenshot({ path: process.env.SHOT || '/tmp/dash.png', fullPage: true });
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
