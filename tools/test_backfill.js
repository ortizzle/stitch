// Partial-credit notes from before v28 come back as notes she can answer (v34). node tools/test_backfill.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Sedona")'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    const L = listFor('sedona', AZ.today()).filter(x => !x.auto && x.kind !== 'weekly' && !x.win);
    // an old-style partial (no fb), as v27 saved it, and an old one from 10 days ago
    DB.records[L[0].id] = Object.assign({}, stripVirtual(L[0]), { status: 'done', finishedAt: Date.now() - 36e5, earned: 3, fullAmt: 5, quality: 'partial', partialWhy: 'Pillows on the floor', verified: true, verifiedBy: 'chris', updatedAt: Date.now() - 18e5 });
    DB.records.old1 = { id: 'old1', type: 'inst', kind: 'extra', kid: 'sedona', title: 'Old job', status: 'done', finishedAt: Date.now() - 10 * 864e5, earned: 1, fullAmt: 2, quality: 'partial', verified: true, verifiedBy: 'kat', date: AZ.addDays(AZ.today(), -10), updatedAt: Date.now() - 10 * 864e5 };
    delete DB.records.seeded_v34; migrateV34(); migrateV34();
    const a = get(L[0].id), o = get('old1'); go('today'); return { fb: a.fb, earned: a.earned, old: !!o.fb }; });
  ok(r.fb && r.fb.kind === 'partial' && r.fb.text === 'Pillows on the floor' && r.fb.by === 'chris', 'today’s partial credit becomes a note from Dad');
  ok(r.earned === 3, 'tokens unchanged');
  ok(!r.old, 'nothing older than 7 days');
  await p.waitForTimeout(150);
  ok(await p.locator('.notecard:has-text("Dad left you a note"):has-text("Pillows on the floor")').count() === 1, 'it’s on her Today with Reply and Got it');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
