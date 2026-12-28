// ⭐ She just did something: a reward for a job that was never on her list, and the celebration on her phone (v49). node tools/test_reward.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`, SHOT = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); let gist = { records: {} }; const errs = [];
  const phone = async who => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.route('https://api.github.com/gists/**', async route => { const q = route.request();
      if (q.method() === 'PATCH') { gist = JSON.parse(JSON.parse(q.postData()).files['stitch.json'].content); return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); }
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ files: { 'stitch.json': { content: JSON.stringify(gist) } } }) }); });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e)));
    await p.clock.install({ time: new Date('2027-02-03T16:00:00-07:00') });   // a Wednesday afternoon
    await p.goto(URL); await p.clock.runFor(500);
    await p.click(`.modal-box button:has-text("${who}")`); await p.clock.runFor(500);
    await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); ['how_oneoff', 'how_timed', 'how_parent'].forEach(k => Local.set(k + '_n', '3')); Store.set('gist_id', 'g'); Store.set('gist_token', 't'); });
    await p.evaluate(() => Sync.save()); return p;
  };
  const box = p => p.locator('.modal-box').last(), cheer = p => p.locator('.modal-box:has([data-cheer])');
  const reopen = async p => { await p.reload(); for (let i = 0; i < 8; i++) { await p.clock.runFor(500); await p.waitForTimeout(60); } };
  const A = await phone('Chris'), R = await phone('River');

  await A.evaluate(() => { put({ id: 'k_old', type: 'kudos', kid: 'river', by: 'kat', trait: 'kind', traits: ['kind'], amt: 10, date: AZ.today(), at: Date.now() }); render(); });
  await A.click('button:has-text("She just did something")');
  await box(A).locator('button.good').click(); ok(await A.locator('.toast').innerText() === 'Who did it?', 'nobody is picked to start with, and it asks');
  await box(A).locator('.chip:has-text("River")').click();
  await box(A).locator('button.good').click(); ok(/What did she do/.test(await A.locator('.toast').innerText()), 'it needs to know what she did');
  await box(A).locator('input.f').first().fill('Unloaded the groceries');
  await box(A).locator('button[aria-label="More"]').click();
  await box(A).locator('input.f').nth(1).fill('First time I asked!');
  if (SHOT) await A.screenshot({ path: SHOT + '/form.png' });
  ok(await box(A).locator('input.f').first().inputValue() === 'Unloaded the groceries', 'changing the amount keeps what was typed');
  ok(await A.evaluate(() => [...document.querySelectorAll('.modal-box button')].every(x => x.offsetHeight >= 44) && document.documentElement.scrollWidth <= 390), 'buttons are tappable and nothing scrolls sideways');
  await box(A).locator('button:has-text("Reward · +15")').click();
  const st = await A.evaluate(() => { const r = all('inst').find(x => x.reward); return { r, bank: bank('river').merit, today: earnedOn('river', AZ.today()).merit, check: checkItems(AZ.today()).length, dot: dotKind(r) }; });
  ok(st.r.verified && st.r.kid === 'river' && st.bank === 25 && st.today === 25, 'it counts at once in her Bank and today (15 + 10) ' + JSON.stringify([st.bank, st.today]));
  ok(st.check === 0 && st.dot === 'done', 'nothing left to confirm; its dot is done');
  await A.evaluate(() => Sync.save());

  await reopen(R);
  ok(await cheer(R).count() === 1, 'her phone celebrates on opening');
  const t = await cheer(R).innerText().catch(() => '');
  if (SHOT) await R.screenshot({ path: SHOT + '/cheer.png' });
  ok(/Dad noticed!/.test(t) && /Unloaded the groceries/.test(t) && /\+15/.test(t) && /First time I asked/.test(t), 'who, what, how much and the note');
  ok(!/Caught being/.test(t), 'kindness from before v49 doesn’t pop up');
  await R.click('button:has-text("Yay!")'); ok(await R.locator('.confetti').count() > 0, 'Yay! sets off confetti');
  ok(await R.locator('[data-reward]').count() === 1, 'a banner stays on her Today');
  if (SHOT) { await R.clock.runFor(3000); await R.screenshot({ path: SHOT + '/today.png' }); }
  ok(await R.evaluate(() => { habitSync('river'); return !all('checkin').length; }), 'a parent’s reward earns no check-in');
  await R.evaluate(() => Sync.save()); await reopen(R);
  ok(await cheer(R).count() === 0, 'it shows only once');
  await A.evaluate(async () => { await Sync.pull(); PARENT_UNLOCKED = true; go('check'); });
  ok(/rewarded by Dad.*she saw it/.test(await A.locator('.item:has-text("Unloaded the groceries")').first().innerText()), 'parents see that she saw it');

  // while Stitch is open: kindness and a repeat reward arrive within a minute or so, and wait behind an open sheet
  await A.evaluate(() => { go('family'); kudosSheet('river'); }); await box(A).locator('button:has-text("Send")').click();
  await A.click('button:has-text("She just did something")'); await box(A).locator('.chip:has-text("Both")').click();
  await box(A).locator('.chip:has-text("Unloaded the groceries · +15")').click(); await box(A).locator('button:has-text("Reward · +15 each")').click();
  ok(await A.evaluate(() => all('inst').filter(r => r.reward).length) === 3, 'a one-tap repeat for both girls');
  await A.evaluate(() => Sync.save());
  await R.evaluate(() => sheet('Something open', () => { })); await R.clock.runFor(61000); await R.waitForTimeout(300); await R.clock.runFor(2000);
  ok(await R.evaluate(() => cheersFor('river').length) === 2 && await cheer(R).count() === 0, 'it waits while another sheet is open');
  await R.evaluate(() => document.querySelector('.modal-overlay').remove()); await R.clock.runFor(2000);
  ok(await cheer(R).locator('[data-cheer]').count() === 2 && /Caught being kind/.test(await cheer(R).innerText()), 'then one celebration has both, kindness included');

  // undo and take back
  const n0 = await A.evaluate(() => bank('sedona').merit); await A.click('.toast button:has-text("Undo")');
  ok(n0 === 15 && await A.evaluate(() => bank('sedona').merit) === 0, 'Undo removes it for both');
  await A.evaluate(() => { const r = all('inst').find(x => x.reward); parentTaskSheet(r); });
  ok(await box(A).locator('button:has-text("Not quite")').count() === 0, 'no Not quite on a reward');
  await box(A).locator('button:has-text("Take it back")').click(); await box(A).locator('button.btn.big:has-text("Take it back")').click();
  ok(await A.evaluate(() => bank('river').merit) === 20, 'Take it back removes the tokens');
  await A.evaluate(() => Sync.save()); await reopen(A);
  ok(await A.evaluate(() => all('inst').filter(r => r.reward).length) === 0, 'and it stays gone after a reload and sync');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
