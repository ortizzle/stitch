// A photo taken on the timer screen survives the redraw when she comes back from the camera, and Finished takes it (v41). node tools/test_timer_photo.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAAeAgMB1u2kWwAAAABJRU5ErkJggg==', 'base64');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("River")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); ['how_timed', 'how_oneoff'].forEach(k => Local.set(k + '_n', '3'));
    const t = Date.now();
    put({ id: 'x_ph', type: 'inst', kind: 'extra', kid: 'river', title: 'Clean the bathroom sink', merit: 30, est: 20, photo: true, owed: true, date: AZ.today(), slot: 'anytime', sent: t, from: 'chris', cat: 'quest', quest: true, status: 'started', startedAt: t - 600000, lockedAmt: 30, lockUntil: t + 18e5 });
    markQuestSeen('x_ph'); go('task', { id: 'x_ph' }); });
  await p.waitForTimeout(300);
  ok(await p.locator('button:has-text("Add a photo")').count() === 1, 'the timer screen asks for a photo');
  // the camera hands the file back as the page becomes visible again, which re-draws the screen
  await p.locator('input[type=file]').setInputFiles({ name: 'sink.png', mimeType: 'image/png', buffer: PNG });
  await p.evaluate(() => render()); await p.waitForTimeout(600); await p.evaluate(() => render()); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !!get('x_ph').photoData), 'the photo is saved on the task');
  ok(await p.locator('img.photo').count() === 1 && await p.locator('button:has-text("Retake the photo")').count() === 1, 'it stays on screen after a redraw');
  await p.click('button:has-text("Finished")'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => get('x_ph'));
  ok(r.status === 'done' && !!r.photoData && r.earned === 30, 'Finished takes it, with the photo');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
