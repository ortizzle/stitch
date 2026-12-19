// "How this works" pop-ups for timed / sooner-pays tasks, for her and for parents (v37). node tools/test_howto.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Sedona")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); Local.set('how_timed_n', '0'); Local.set('how_timed_d', '');
    put({ id: 'x_room', type: 'inst', kind: 'extra', kid: 'sedona', title: 'Room reset', merit: 100, est: 30, owed: true, steps: [{ at: Date.now() + 3 * 36e5, amt: 100 }, { at: Date.now() + 20 * 36e5, amt: 50 }], date: AZ.today(), slot: 'evening', sent: Date.now(), from: 'chris', cat: 'extra', status: 'open' });
    listFor('sedona', AZ.today()).filter(r => r.id !== 'x_room' && !isDone(r)).forEach(r => SKIP.add(r.id)); markQuestSeen('x_room'); go('today'); });
  await p.waitForTimeout(1000);
  const t = await p.locator('.modal-box').innerText().catch(() => '');
  ok(/How this one works/.test(t), 'the first time she meets one, it explains itself');
  ok(/Tap Start to lock in/.test(t) && /about 45 min/.test(t) && /This one is owed/.test(t) && /stays on your list/.test(t), 'timer, lock-in time and owed, in plain words');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  await p.evaluate(() => render()); await p.waitForTimeout(800);
  ok(await p.locator('.modal-box').count() === 0, 'once a day, not on every open');
  ok(await p.locator('.next button:has-text("How this works")').count() === 1, 'Next up keeps a “How this works” link');
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; Local.set('how_parent_n', '3'); go('family'); sendSheet({ kid: 'river' }); }); await p.waitForTimeout(150);
  await p.click('.modal-box button:has-text("The sooner, the more it pays")'); await p.waitForTimeout(100);
  await p.click('.modal-box button:has-text("How this works")'); await p.waitForTimeout(150);
  const pt = await p.locator('.modal-box').last().innerText();
  ok(/Price steps/.test(pt) && /1\.5× your estimate/.test(pt) && /Owed/.test(pt), 'parents get their own explainer from the send sheet');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
