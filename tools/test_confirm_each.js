// Tonight's check: act on each item, and a per-girl All good at her header (v39). node tools/test_confirm_each.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  const ids = await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    const S = listFor('sedona', AZ.today()), R = listFor('river', AZ.today());
    const pk = S.find(r => r.auto === 'pack'), a = S.find(r => !r.auto && !r.signoff && r.kind !== 'weekly'), c = R.find(r => !r.auto && !r.signoff && r.kind !== 'weekly');
    patch(pk.id, Object.assign({}, stripVirtual(pk), { status: 'done', auto_done: true, finishedAt: Date.now(), earned: pk.merit }));
    [a, c].forEach(r => patch(r.id, Object.assign({}, stripVirtual(r), { status: 'done', finishedAt: Date.now(), earned: r.merit })));
    PARENT_UNLOCKED = true; go('check'); return [pk.id, a.id, c.id]; });
  await p.waitForTimeout(150);
  ok(await p.locator('.item:has-text("Howler Pack updated") button:has-text("✓ OK")').count() === 1, 'an app-checked task has ✓ OK on its own row');
  await p.click('.item:has-text("Howler Pack updated") button:has-text("✓ OK")'); await p.waitForTimeout(150);
  ok(await p.evaluate(id => get(id).verified === true, ids[0]), '✓ OK confirms just that one');
  ok(await p.locator('button:has-text("✓ All good · 1")').count() === 2, 'each girl’s header has ✓ All good with her count');
  const y = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /✓ All good · 1/.test(x.textContent)); return b.getBoundingClientRect().top; });
  ok(y < 844, 'the first one is on screen without scrolling (' + Math.round(y) + ' px)');
  await p.locator('button:has-text("✓ All good · 1")').first().click(); await p.waitForTimeout(150);
  ok(await p.evaluate(ids => get(ids[1]).verified && get(ids[1]).quality === 'good' && !get(ids[2]).verified, ids), 'it confirms only that girl’s');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
