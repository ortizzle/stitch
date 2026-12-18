// Side quests and pitches in tokens (v31). node tools/test_quest.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("River")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); go('bank'); }); await p.waitForTimeout(150);
  const order = await p.evaluate(() => { const t = document.querySelector('#app').innerText; return [t.indexOf('Pitch a job'), t.search(/What you’ve earned so far/i)]; });
  ok(order[0] > 0 && order[1] > order[0], 'Pitch a job sits above What you’ve earned so far');
  await p.click('button:has-text("Pitch a job")'); await p.waitForTimeout(150);
  ok(/\+20 tokens/.test(await p.locator('.modal-box').innerText()), 'a pitch starts at +20 tokens');
  await p.fill('.modal-box input.f >> nth=0', 'Wipe the patio table'); await p.click('.modal-box button[aria-label="More"]'); await p.click('.modal-box button:has-text("Send to Mom and Dad")'); await p.waitForTimeout(150);
  const pit = await p.evaluate(() => all('pitch').find(x => x.title === 'Wipe the patio table'));
  ok(pit && pit.tok === true && pit.amt === 25, 'the pitch is saved in tokens: ' + (pit && pit.amt));
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(150);
  ok(await p.locator('.card:has-text("pitched a job"):has-text("+25 tokens")').count() === 1, 'parents see the ask in tokens');
  await p.click('.card:has-text("pitched a job") button:has-text("Deal")'); await p.waitForTimeout(150);
  const x = await p.evaluate(() => get('x_' + all('pitch').find(x => x.title === 'Wipe the patio table').id));
  ok(x && x.pay === 'merit' && x.merit === 25 && x.cat === 'pitch', 'the deal is a pitched job worth +25 tokens');
  // a parent sends a task: a side quest too
  await p.evaluate(() => put({ id: 'x_s1', type: 'inst', kind: 'extra', kid: 'river', title: 'Help carry groceries', merit: 15, date: AZ.today(), slot: 'anytime', sent: Date.now(), from: 'kat', cat: 'quest', quest: true, status: 'open' }));
  await p.evaluate(() => { Local.set('me', 'river'); PARENT_UNLOCKED = false; go('today'); }); await p.waitForTimeout(150);
  ok(await p.locator('.questcard:has-text("New side quest from Mom")').count() === 1 && await p.locator('.questcard:has-text("Your pitch is on your list")').count() === 1, 'her Today announces both');
  await p.click('.questcard:has-text("Mom") button:has-text("Later")'); await p.waitForTimeout(100);
  ok(await p.locator('.questcard:has-text("Mom")').count() === 0 && await p.locator('.item:has-text("Help carry groceries"):has-text("Side quest")').count() === 1, 'once seen it stays on her list, tagged ⚡ Side quest');
  await p.evaluate(() => go('bank')); await p.waitForTimeout(100);
  await p.click('.seg button:has-text("Ever")'); await p.waitForTimeout(100);
  ok(/You’ve earned \d+ tokens so far/.test(await p.evaluate(() => document.querySelector('#app').innerText)), 'the statement sums up Ever');
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('family'); }); await p.waitForTimeout(150);
  ok(await p.evaluate(() => { const dots = [...document.querySelectorAll('.dayrow')].find(d => /River/.test(d.textContent)).querySelectorAll('.ddb'); const q = [...dots].find(b => /Help carry groceries/.test(b.title)), pi = [...dots].find(b => /Wipe the patio table/.test(b.title)); return q && pi && /added task/.test(q.title) && /her pitch/.test(pi.title) && getComputedStyle(q.firstChild).boxShadow !== getComputedStyle(pi.firstChild).boxShadow && getComputedStyle(q.firstChild).boxShadow !== 'none'; }), 'Family dots ring an added task and her pitch in two colors');
  ok(await p.locator('.dlegend:has-text("added task"):has-text("her pitch")').count() === 1, 'the legend names both');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
