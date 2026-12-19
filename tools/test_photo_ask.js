// Asking for a photo in Partly, Not quite and Nudge (v31). node tools/test_photo_ask.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  const ids = await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    const L = listFor('sedona', AZ.today()).filter(r => !r.auto && r.kind !== 'weekly' && !r.win);
    const done = r => patch(r.id, Object.assign({}, stripVirtual(r), { status: 'done', finishedAt: Date.now(), earned: r.merit }));
    done(L[0]); done(L[1]); PARENT_UNLOCKED = true; go('check'); return [L[0].id, L[1].id, L[2].id]; });
  // Partly + photo
  await p.evaluate(id => partialSheet(get(id)), ids[0]); await p.waitForTimeout(100);
  await p.click('.modal-box button:has-text("Ask her for a photo")'); await p.click('.modal-box .btn.big'); await p.waitForTimeout(150);
  ok(await p.evaluate(id => get(id).fb.photo === true && get(id).quality === 'partial', ids[0]), 'Partly can ask for a photo');
  // Not quite + photo
  await p.evaluate(id => notQuite(get(id)), ids[1]); await p.waitForTimeout(100);
  await p.click('.modal-box button:has-text("Ask her for a photo")'); await p.click('.modal-box .btn.big'); await p.waitForTimeout(150);
  ok(await p.evaluate(id => get(id).photo === true && get(id).status === 'open', ids[1]), 'Not quite can ask for a photo');
  // Nudge + photo
  await p.evaluate(id => nudgeSheet(listFor('sedona', AZ.today()).find(r => r.id === id)), ids[2]); await p.waitForTimeout(100);
  await p.click('.modal-box button:has-text("Ask her for a photo")'); await p.click('.modal-box button:has-text("Send the nudge")'); await p.waitForTimeout(150);
  ok(await p.evaluate(id => get(id).photo === true && get(id).fb.kind === 'nudge', ids[2]), 'Nudge can ask for a photo');
  // her side
  await p.evaluate(() => { Local.set('me', 'sedona'); PARENT_UNLOCKED = false; go('today'); }); await p.waitForTimeout(150);
  ok(await p.locator('.notecard button:has-text("Send Dad a photo")').count() === 1, 'a partial note offers 📷 Send Dad a photo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.notecard button:has-text("Send Dad a photo")')]);
  await fc.setFiles({ name: 'bed.png', mimeType: 'image/png', buffer: PNG }); await p.waitForTimeout(400);
  ok(await p.evaluate(id => !!get(id).fb.photoData && !!get(id).photoData, ids[0]), 'her photo is saved with the task');
  // the redo needs a photo before Done
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  const title = await p.evaluate(id => get(id).title, ids[1]);
  await p.evaluate(id => expectSheet(get(id), 'sedona'), ids[1]); await p.waitForTimeout(100);
  ok(await p.locator('.modal-box:has-text("asked for a photo") button:has-text("Take the photo")').count() === 1, 'the redo asks for the photo in its sheet');
  await p.click('.modal-box button:has-text("Done")'); await p.waitForTimeout(150);
  ok(await p.evaluate(id => isDone(get(id)) && photoOwed(get(id)) && !counts(get(id)), ids[1]), 'Done works first; the tokens wait for the photo (v42)');
  await p.locator('.card:has-text("One more step") input[type=file]').setInputFiles({ name: 'x.png', mimeType: 'image/png', buffer: PNG }); await p.waitForTimeout(500);
  ok(await p.evaluate(id => isDone(get(id)) && !!get(id).photoData && counts(get(id)), ids[1]), 'then the photo comes after and it counts');
  // Dad sees the photo
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(150);
  ok(await p.locator('.card:has-text("sent a photo of"):has(button:has-text("Give full credit")) img.photo').count() === 1, 'Dad sees her photo with Give full credit');
  ok(await p.locator('.card:has-text("sent a photo of") img.photo').count() === 2, 'and the photo she added after Done on the redo (v42)');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
