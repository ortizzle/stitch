// Notes from Mom and Dad: she sees them first, says Got it or writes back; a parent sees it and can give full credit or mark it read.
// node tools/test_notes.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  // Sedona made her bed; Dad gives partial credit with a note
  const id = await p.evaluate(() => { const r = listFor('sedona', AZ.today()).find(x => x.title === 'Make your bed'); patch(r.id, Object.assign({}, stripVirtual(r), { status: 'done', finishedAt: Date.now(), earned: r.merit })); return r.id; });
  await p.evaluate(() => { PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(200);
  await p.evaluate(id => partialSheet(get(id)), id); await p.waitForTimeout(150);
  await p.fill('.modal-box input.f', 'Pillows still on the floor'); await p.click('.modal-box .btn.big'); await p.waitForTimeout(150);
  let r = await p.evaluate(id => get(id), id);
  ok(r.fb && r.fb.kind === 'partial' && r.fb.text === 'Pillows still on the floor' && r.fb.by === 'chris', 'Partly leaves her a note');
  ok(r.earned < r.fullAmt, 'at partial credit (' + r.earned + ' of ' + r.fullAmt + ')');
  ok(await p.locator('text=note not seen yet').count() > 0, 'Tonight says the note isn’t seen yet');
  // Her phone
  await p.evaluate(() => { Local.set('me', 'sedona'); PARENT_UNLOCKED = false; go('today'); }); await p.waitForTimeout(200);
  const first = await p.evaluate(() => document.querySelector('#app .stack > *').className);
  ok(first === 'notecard', 'the note is the first thing on her Today');
  ok(await p.locator('.notecard:has-text("Dad left you a note")').count() === 1 && await p.locator('.notecard:has-text("Pillows still on the floor")').count() === 1, 'it says who and what');
  ok(await p.locator('.notecard:has-text("Partial credit")').count() === 1, 'and that it was partial credit');
  ok(await p.locator('.notecard button:has-text("Reply")').isDisabled(), 'Reply waits for words');
  await p.fill('.notecard textarea', 'I put them back after school!'); await p.click('.notecard button:has-text("Reply")'); await p.waitForTimeout(150);
  r = await p.evaluate(id => get(id), id);
  ok(r.fb.reply === 'I put them back after school!' && r.fb.seenAt, 'her reply is saved and counts as seen');
  ok(await p.locator('.notecard').count() === 0, 'the card goes away');
  // Back to Dad
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(200);
  ok(await p.locator('.card:has-text("Sedona wrote back about")').count() === 1, 'Dad sees her reply in Needs you');
  await p.click('button:has-text("Give full credit")'); await p.waitForTimeout(150);
  r = await p.evaluate(id => get(id), id);
  ok(r.earned === r.merit && r.quality === 'good' && r.fb.fullAt, 'full credit restores the whole amount');
  ok(await p.locator('.card:has-text("Sedona wrote back about")').count() === 0, 'and the reply leaves Needs you');
  await p.evaluate(() => { Local.set('me', 'sedona'); PARENT_UNLOCKED = false; go('today'); }); await p.waitForTimeout(200);
  ok(await p.locator('.notecard:has-text("gave you full credit")').count() === 1, 'she sees “Dad gave you full credit 🎉”');
  await p.click('.notecard button:has-text("Yay")'); await p.waitForTimeout(150);
  ok(await p.locator('.notecard').count() === 0, 'once');
  // Not quite + Got it + Mark as read
  const id2 = await p.evaluate(() => { const r = listFor('sedona', AZ.today()).find(x => x.title !== 'Make your bed' && !x.auto && x.kind !== 'weekly'); patch(r.id, Object.assign({}, stripVirtual(r), { status: 'done', finishedAt: Date.now(), earned: r.merit })); return r.id; });
  await p.evaluate(() => { Local.set('me', 'kat'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(150);
  await p.evaluate(id => notQuite(get(id)), id2); await p.fill('.modal-box input.f', 'Toothpaste cap off'); await p.click('.modal-box .btn.big'); await p.waitForTimeout(150);
  await p.evaluate(() => { Local.set('me', 'sedona'); PARENT_UNLOCKED = false; go('today'); }); await p.waitForTimeout(150);
  ok(await p.locator('.notecard:has-text("Mom left you a note"):has-text("Back on your list")').count() === 1, 'Not quite shows as Mom’s note, back on her list');
  await p.click('.notecard button:has-text("Got it")'); await p.waitForTimeout(150);
  ok(await p.evaluate(id => !!get(id).fb.seenAt, id2), 'Got it marks it seen');
  await p.evaluate(() => { Local.set('me', 'kat'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(150);
  ok(await p.locator('text=saw your note').count() > 0, 'Mom sees she saw it');
  const id3 = await p.evaluate(() => { const r = listFor('river', AZ.today()).find(x => !x.auto && x.kind !== 'weekly'); const x = Object.assign({}, stripVirtual(r), { status: 'done', finishedAt: Date.now(), earned: r.merit }); patch(r.id, x); rate(get(r.id), 'partial', ''); fbPatch(get(r.id), { reply: 'ok sorry', replyAt: Date.now(), seenAt: Date.now() }); render(); return r.id; });
  await p.waitForTimeout(150);
  await p.locator('.card:has-text("River wrote back about") button:has-text("Mark as read")').click(); await p.waitForTimeout(150);
  ok(await p.evaluate(id => { const r = get(id); return !!r.fb.readAt && r.quality === 'partial'; }, id3), 'Mark as read keeps partial credit');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
