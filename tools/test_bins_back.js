// Bins back in: a same-day window after the truck, with a photo a parent can waive; and the morning "Last night" check-in (v44). node tools/test_bins_back.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAAeAgMB1u2kWwAAAABJRU5ErkJggg==', 'base64');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-23T15:00:00Z') });   // Wed Dec 23, 8:00 AM Arizona: trash pickup day
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Sedona")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); ['how_timed', 'how_oneoff'].forEach(k => Local.set(k + '_n', '3')); });
  const bin = () => p.evaluate(() => { const r = listFor('sedona', AZ.today()).find(x => x.taskId === 'task_trashin'); return r ? { st: winState(r), line: winLine(r), photo: !!r.photo, done: isDone(r), counts: counts(r), id: r.id } : null; });
  let t = await bin();
  ok(t && t.st === 'before' && t.photo && /After pickup · from 3:00 pm/i.test(t.line), 'Wed 8 AM: Sedona’s bring-in is waiting for the truck (' + (t && t.line) + ')');
  await p.evaluate(() => go('today')); await p.waitForTimeout(150);
  await p.locator('.item:has-text("Bring in the trash bin")').first().click(); await p.waitForTimeout(200);
  ok(!(await bin()).done && await p.locator('.modal-box').count() === 0, 'it can’t be ticked before the window opens');
  ok(await p.evaluate(() => !nextUp(listFor('sedona', AZ.today())).some(r => r.taskId === 'task_trashin')), 'and it isn’t Next up yet');
  await p.clock.setSystemTime(new Date('2026-12-23T23:00:00Z'));   // Wed 4 PM
  await p.evaluate(() => render()); await p.waitForTimeout(200);
  t = await bin(); ok(t.st === 'open' && /Bring it in by 9:30 pm/i.test(t.line), 'Wed 4 PM: the window is open');
  ok(/Bring in the trash bin!/.test(await p.locator('#app').innerText()), 'a banner on her Today');
  await p.click('.winb button'); await p.waitForTimeout(200);
  ok(/photo/i.test(await p.locator('.modal-box').innerText()), 'Done asks for the photo');
  await p.click('.modal-box button:has-text("Done")'); await p.waitForTimeout(200);
  t = await bin(); ok(t.done && !t.counts, 'done without the photo: the tokens wait for it');
  // Dad saw it with his own eyes: Good counts it anyway
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(200);
  const row = '.item:has-text("Bring in the trash bin")';
  ok(/photo not sent yet/.test(await p.locator(row).first().innerText()), 'Tonight says the photo isn’t in yet');
  await p.locator(row + ' button:has-text("Good")').first().click(); await p.waitForTimeout(200);
  ok((await bin()).counts, 'Good from a parent counts it without the photo');
  // Last night: the morning check-in
  await p.clock.setSystemTime(new Date('2026-12-24T14:30:00Z'));   // Thu 7:30 AM
  await p.evaluate(() => { Local.set('me', 'river'); PARENT_UNLOCKED = false; go('today'); }); await p.waitForTimeout(300);
  const items = await p.evaluate(() => lastNightItems('river').map(r => r.title));
  ok(items.length > 0 && items.some(x => /Teeth/i.test(x)), 'Thu 7:30 AM: last night’s evening routines show (' + items.length + ')');
  ok(await p.locator('.card:has-text("Last night")').count() === 1, 'a “Last night” card on her Today');
  const tid = await p.evaluate(() => lastNightItems('river').find(r => /Teeth/i.test(r.title)).id);
  await p.locator('.card:has-text("Last night") .between:has-text("Teeth") button:has-text("Yes, I did")').first().click(); await p.waitForTimeout(200);
  ok(await p.evaluate(id => { const r = get(id); return isDone(r) && r.lateClaim && !counts(r); }, tid), 'Yes waits for a parent');
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(200);
  ok(/she said she did it last night/.test(await p.locator('#app').innerText()), 'it shows on Tonight with what she said');
  await p.evaluate(id => { const r = get(id); patch(id, Object.assign({}, r, { verified: true, verifiedBy: 'chris' })); }, tid);
  ok(await p.evaluate(id => counts(get(id)), tid), 'confirmed, it counts');
  await p.clock.setSystemTime(new Date('2026-12-24T19:30:00Z'));   // Thu 12:30 PM
  await p.evaluate(() => { Local.set('me', 'river'); PARENT_UNLOCKED = false; go('today'); }); await p.waitForTimeout(200);
  ok(await p.locator('.card:has-text("Last night")').count() === 0, 'gone after noon');
  // routines editor offers the window and the photo
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; }); 
  ok(await p.evaluate(() => typeof migrateV44 === 'function' && get('task_trashin').win.same && get('task_recyclein').photo), 'both bring-in routines have the window and the photo');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
