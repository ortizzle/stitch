// Restore from a Drive copy, and the 👌 rename (v32). node tools/test_restore.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  const backup = await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    put({ id: 'k_old', type: 'kudos', kid: 'river', by: 'kat', trait: 'kind', amt: 10, date: AZ.today(), at: Date.now() });
    put({ id: 'k_keep', type: 'kudos', kid: 'river', by: 'kat', trait: 'kind', amt: 10, date: AZ.today(), at: Date.now() });
    const copy = JSON.stringify({ records: Object.fromEntries(Object.entries(DB.records).filter(([, r]) => r.type !== 'passcode')) });
    del('k_old');                                                       // deleted since the copy
    delete DB.records.k_gone; DB.records.k_gone = undefined; delete DB.records.k_gone;
    put(Object.assign({}, get('k_keep'), { amt: 30 }));                 // changed since the copy: stays
    return copy; });
  const data = JSON.parse(backup); data.records.k_gone = { id: 'k_gone', type: 'kudos', kid: 'sedona', by: 'chris', trait: 'kind', amt: 10, date: '2026-12-10', at: Date.now() - 8 * 864e5, updatedAt: 5 };   // only in the copy
  await p.evaluate(() => { PARENT_UNLOCKED = true; Local.set('set_open', JSON.stringify(['drive'])); go('settings'); }); await p.waitForTimeout(150);
  ok(await p.locator('button:has-text("Restore from a backup")').count() === 1, 'the Drive card has Restore from a backup');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('button:has-text("Restore from a backup")')]);
  await fc.setFiles({ name: 'stitch-2026-12-17.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) }); await p.waitForTimeout(300);
  ok(/brings back 2 records/.test(await p.locator('.modal-box').innerText()), 'it says what it will bring back: ' + (await p.locator('.modal-box').innerText()).slice(0, 120));
  await p.click('.modal-box button:has-text("Bring them back")'); await p.waitForTimeout(150);
  const r = await p.evaluate(() => [!!get('k_old'), !!get('k_gone'), get('k_keep').amt]);
  ok(r[0] && r[1], 'the deleted and the missing records are back');
  ok(r[2] === 30, 'what changed since the copy is left alone');
  const [fc2] = await Promise.all([p.waitForEvent('filechooser'), p.click('button:has-text("Restore from a backup")')]);
  await fc2.setFiles({ name: 'nope.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') }); await p.waitForTimeout(200);
  ok(await p.locator('.toast:has-text("isn’t a Stitch backup")').count() === 1, 'a wrong file is refused');
  // 👌
  const t = await p.evaluate(() => { put(Object.assign({}, get('task_bed'), { title: 'Bed crisp 🧑‍🍳' })); delete DB.records.seeded_v32; migrateV32(); return get('task_bed').title; });
  ok(t === 'Bed crisp 👌', 'the chef becomes 👌');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
