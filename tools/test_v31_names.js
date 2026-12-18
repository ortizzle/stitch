// Fun routine names, floss and mouthwash, and the Drive copy in Settings (v31). node tools/test_v31_names.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    // an older library: the old names, one renamed by a parent, no floss or mouthwash
    put(Object.assign({}, get('task_bed'), { title: 'Make your bed' })); put(Object.assign({}, get('task_teeth_am'), { title: 'Brush teeth please' })); put(Object.assign({}, get('task_teeth_pm'), { title: 'Brush your teeth before bed' }));
    ['task_floss', 'task_mouthwash', 'seeded_v31'].forEach(id => delete DB.records[id]);
    migrateV31(); migrateV31();
    return { bed: get('task_bed').title, am: get('task_teeth_am').title, pm: get('task_teeth_pm').title, floss: get('task_floss'), mw: get('task_mouthwash') }; });
  ok(r.bed === 'Bed crisp 🧑‍🍳' && r.pm === 'Teeth sparkling before bed ✨', 'old names become the fun ones');
  ok(r.am === 'Brush teeth please', 'a name a parent changed is left alone');
  ok(r.floss && r.floss.merit === 5 && r.mw && r.mw.merit === 5 && r.floss.kids.length === 2 && r.floss.slot === 'evening', 'Floss and Mouthwash swish, +5 each, both girls, evening');
  ok(await p.evaluate(() => listFor('river', AZ.today()).some(x => x.title === 'Floss 🧵')), 'they’re on her list');
  await p.evaluate(() => { PARENT_UNLOCKED = true; go('settings'); }); await p.waitForTimeout(150);
  ok(await p.locator('.card:has-text("Back up to Google Drive")').count() === 1, 'a parent’s Settings has Back up to Google Drive');
  await p.evaluate(() => { Local.set('me', 'river'); PARENT_UNLOCKED = false; go('me'); }); await p.waitForTimeout(100);
  ok(!(await p.evaluate(() => driveAllowed())) && await p.locator('text=Google Drive').count() === 0, 'never on a girl’s phone');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
