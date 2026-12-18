// Swipe right on Tonight's Still to do = didn't do. node tools/test_swipe.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); PARENT_UNLOCKED = true; CHK_ALL.river = true; go('check'); }); await p.waitForTimeout(200);
  const rowOf = t => p.locator('.swipe:has-text("' + t + '")').first();
  const drag = async (t, dist) => { await rowOf(t).scrollIntoViewIfNeeded(); const bx = await rowOf(t).boundingBox(); const y = bx.y + bx.height / 2;
    await p.mouse.move(bx.x + 40, y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(bx.x + 40 + dist * i / 8, y); await p.mouse.up(); await p.waitForTimeout(250); };
  ok(await p.locator('text=swipe right → didn’t do').count() >= 1, 'Still to do says swipe right → didn’t do');
  const id = await p.evaluate(() => listFor('river', AZ.today()).find(r => r.title === 'Feed Sunny').id);
  await drag('Feed Sunny', 40);
  ok(await p.evaluate(id => !DB.records[id] || DB.records[id].status !== 'missed', id), 'a short drag snaps back and changes nothing');
  ok(await p.locator('.modal-overlay').count() === 0, 'and doesn’t open the task sheet');
  await drag('Feed Sunny', 160);
  ok(await p.evaluate(id => { const r = DB.records[id]; return r && r.status === 'missed' && r.missedBy === 'chris'; }, id), 'a full swipe marks it didn’t do');
  ok(await p.locator('.modal-overlay').count() === 0, 'no sheet opens after the swipe');
  ok(await p.evaluate(() => { const t = document.body.innerText; return /Didn’t do · 1/.test(t) && /Feed Sunny\s*Didn’t do · Dad/.test(t); }), 'it moves to a Didn’t do list');
  ok(await p.evaluate(id => statusOf(DB.records[id]).startsWith('Didn’t do'), id), 'the report says Didn’t do');
  ok(await p.evaluate(id => { const r = DB.records[id]; return !isDone(r) && !excused(r) && !counts(r); }, id), 'it earns nothing and isn’t excused (counts as missed)');
  // her side
  ok(await p.evaluate(() => { PARENT_UNLOCKED = false; Local.set('me', 'river'); go('today'); const t = document.body.innerText; const inList = [...document.querySelectorAll('.item')].some(i => /Feed Sunny/.test(i.textContent)); Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); return !inList && /Marked didn’t do today: Feed Sunny/.test(t); }), 'her Today drops it and says it was marked');
  // undo
  await p.click('.item:has-text("Feed Sunny") button:has-text("Undo")'); await p.waitForTimeout(150);
  ok(await p.evaluate(id => DB.records[id].status === 'open', id) && await rowOf('Feed Sunny').count() === 1, 'Undo puts it back in Still to do');
  // a tap still opens the sheet, which also has Didn't do today
  await rowOf('Feed Sunny').locator('.item').click(); await p.waitForTimeout(200);
  ok(await p.locator('.modal-box button:has-text("Didn’t do today")').count() === 1, 'a tap opens the task sheet, with ✕ Didn’t do today');
  await p.click('.modal-box button:has-text("Didn’t do today")'); await p.waitForTimeout(150);
  ok(await p.evaluate(id => DB.records[id].status === 'missed', id), 'the sheet button marks it too');
  await p.screenshot({ path: process.env.SHOT || '/tmp/swipe.png' });
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
