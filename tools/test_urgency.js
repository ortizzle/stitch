// Late and due-soon tasks stand out on Tonight's check: node tools/test_urgency.js [port]
// The clock is pinned to Thu Dec 17, 2026 5:47 PM Arizona (00:47 UTC Dec 18).
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-18T00:47:00Z') });
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(300);
  const u = await p.evaluate(() => { const L = listFor('sedona', AZ.today()); const f = t => { const r = L.find(x => x.title === t); return r ? urgency(r) : 'missing'; }; return { dogs: f('Feed the dogs breakfast'), bed: f('Bed crisp 🧑‍🍳'), hw: f('Homework complete') }; });
  ok(u.dogs === 'late', 'a task past its by-time is late (' + u.dogs + ')');
  ok(u.bed === 'late', 'a morning task after 9 AM is late (' + u.bed + ')');
  ok(u.hw === 'soon', 'an after-school task at 5:47 PM is due soon (' + u.hw + ')');
  ok(await p.evaluate(() => urgency({ status: 'open', date: AZ.today(), slot: 'evening' }) === null), 'an evening task at 5:47 PM is neither');
  ok(await p.evaluate(() => urgency({ status: 'skipask', date: AZ.today(), slot: 'morning' }) === null), 'a skip request is not flagged');
  ok(await p.evaluate(() => urgency({ status: 'open', kind: 'extra', date: AZ.addDays(AZ.today(), -1), carried: true }) === 'late'), 'a task carried from yesterday is late');
  ok(await p.locator('.item.late .flag.late').count() >= 2 && await p.locator('.item.soon .flag.soon').count() >= 1, 'Tonight shades and flags late and due-soon rows');
  ok(await p.evaluate(() => /SEDONA · 0 DONE · \d+ TO GO · \d+ LATE/i.test([...document.querySelectorAll('.eyebrow')].map(e => e.textContent).join('|'))), 'the header counts what is late');
  ok(await p.evaluate(() => { const f = document.querySelector('.flag.late'); const c = getComputedStyle(f); return c.color === 'rgb(255, 255, 255)'; }), 'the LATE flag is white on red');
  ok(await p.evaluate(() => urgency({ status: 'open', kind: 'weekly', date: AZ.addDays(AZ.today(), -3), due: AZ.addDays(AZ.today(), 2) }) === null), 'a weekly task due later this week is not late');
  ok(await p.evaluate(() => { const rows = [...document.querySelectorAll('.list')].find(l => /Still|LATE/.test(l.textContent) && l.querySelector('.flag')); const items = [...rows.querySelectorAll('.item')].filter(i => !/Show all/.test(i.textContent)); const rank = i => i.classList.contains('late') ? 0 : i.classList.contains('soon') ? 1 : 2; return items.every((it, k) => k === 0 || rank(items[k - 1]) <= rank(it)); }), 'Tonight lists late, then due soon, then the rest');
  await p.screenshot({ path: process.env.SHOT || '/tmp/urgency.png' });
  // her own Today: a tagged 'Do these first' group on top
  await p.evaluate(() => { Local.set('me', 'sedona'); PARENT_UNLOCKED = false; go('today'); }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const e = [...document.querySelectorAll('.eyebrow')].map(x => x.textContent); const f = e.indexOf('Do these first'), m = e.findIndex(x => /Morning|After school|Evening|Anytime/.test(x)); return f >= 0 && (m < 0 || f < m); }), 'her Today puts Do these first above the time-of-day groups');
  ok(await p.evaluate(() => { const ey = [...document.querySelectorAll('.eyebrow')].find(x => x.textContent === 'Do these first'); const l = ey.nextElementSibling; const t = l.textContent; return /⏰ Still time/.test(t) && /⏰ Due soon/.test(t) && !/LATE/.test(t) && !l.querySelector('.item.late'); }), 'her rows say ⏰ Still time / ⏰ Due soon in amber, never a red LATE (v28)');
  ok(await p.evaluate(() => ![...document.querySelectorAll('.eyebrow')].filter(x => /Morning/.test(x.textContent)).some(x => x.nextElementSibling.querySelector('.still'))), 'a tagged task is not listed twice');
  await p.screenshot({ path: (process.env.SHOT || '/tmp/urgency.png').replace('.png', '-kid.png') });
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
