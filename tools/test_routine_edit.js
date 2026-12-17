// A parent's routine edit survives another phone joining or starting empty. node tools/test_routine_edit.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); let gist = { records: {} };
  const stub = async ctx => ctx.route('https://api.github.com/gists/**', async route => {
    const req = route.request();
    if (req.method() === 'PATCH') { gist = JSON.parse(JSON.parse(req.postData()).files['stitch.json'].content); return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ files: { 'stitch.json': { content: JSON.stringify(gist) } } }) });
  });
  const errs = [];
  // Chris's phone: syncing, edits Neat hair
  const ca = await b.newContext({ viewport: { width: 390, height: 844 } }); await stub(ca); const A = await ca.newPage(); A.on('pageerror', e => errs.push(String(e)));
  await A.goto(URL); await A.waitForTimeout(300);
  await A.evaluate(() => { Store.set('gist_id', 'g1'); Store.set('gist_token', 't1'); });
  await A.click('.modal-box button:has-text("Chris")'); await A.waitForTimeout(300);
  await A.evaluate(async () => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); await Sync.save(); });
  await A.waitForTimeout(300);
  await A.evaluate(async () => { const t = get('task_hair'); put(Object.assign({}, t, { title: 'Hair brushed and up', merit: 7 })); await Sync.save(); });
  ok(gist.records.task_hair && gist.records.task_hair.title === 'Hair brushed and up', 'the edit reached the family data');
  // a second phone joins with an empty store (or a phone whose storage can't keep anything)
  await A.waitForTimeout(50);
  const cb = await b.newContext({ viewport: { width: 390, height: 844 } }); await stub(cb); const B = await cb.newPage(); B.on('pageerror', e => errs.push(String(e)));
  const join = Buffer.from(JSON.stringify({ g: 'g1', t: 't1' })).toString('base64');
  await B.goto(URL + '#join=' + encodeURIComponent(join)); await B.waitForTimeout(800);
  await B.click('.modal-box button:has-text("River")').catch(() => {}); await B.waitForTimeout(800);
  await B.evaluate(async () => { await Sync.save(); }); await B.waitForTimeout(200);
  ok(gist.records.task_hair.title === 'Hair brushed and up' && gist.records.task_hair.merit === 7, 'a joining phone doesn’t put the old routine back (' + gist.records.task_hair.title + ')');
  ok(await B.evaluate(() => get('task_hair').title) === 'Hair brushed and up', 'the joining phone shows the edited routine');
  // Chris reopens his app: still his edit
  await A.reload(); await A.waitForTimeout(800);
  ok(await A.evaluate(() => get('task_hair').title) === 'Hair brushed and up', 'after reopening, Chris still sees his edit');
  // a brand-new family (no Gist data yet) still gets the starter routines
  const cc = await b.newContext(); const C = await cc.newPage(); await C.goto(URL); await C.waitForTimeout(400);
  ok(await C.evaluate(() => all('task').length === SEED_TASKS.length), 'a first phone still gets the starter routines');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
