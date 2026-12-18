// Stitch keeps working when the shared localStorage is full (Dec 17, 2026: Sedona's ticks came back undone)
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = 'http://localhost:' + PORT + '/';
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const fill = () => { let i = 0; const big = 'x'.repeat(100000), small = 'x'.repeat(500); try { while (true) localStorage.setItem('filler_' + i++, big); } catch (e) { } try { while (true) localStorage.setItem('fills_' + i++, small); } catch (e) { } };
const row = p => p.locator('#app .item:has-text("Teeth sparkling ✨"):not(:has-text("before bed"))');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 412, height: 900 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  // 1. an old phone with its records in localStorage moves them to IndexedDB
  await p.goto(URL); await p.waitForTimeout(300);
  await p.evaluate(() => { const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Phoenix' }).format(new Date()); localStorage.setItem('stitch_me', JSON.stringify('sedona')); localStorage.setItem('stitch_data', JSON.stringify({ records: { k_old: { id: 'k_old', type: 'kudos', kid: 'sedona', by: 'chris', trait: 'kind', amt: 10, date: d, at: Date.now(), updatedAt: Date.now() } } })); });
  await p.reload(); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => KV.ok && !!get('k_old') && !localStorage.getItem('stitch_data')), 'old localStorage records move to IndexedDB and free the shared space');
  // 2. fill the shared storage, then tick a task: it must survive a reopen
  await p.evaluate(fill);
  await row(p).first().click(); await p.waitForTimeout(300); await p.click('.modal-box button:has-text("Done · ")'); await p.waitForTimeout(800);
  await p.reload(); await p.waitForTimeout(1500);
  ok(await row(p).count() === 0 && await p.evaluate(() => { const r = listFor('sedona', AZ.today()).find(x => x.taskId === 'task_teeth_am'); return r && isDone(r) && r.earned === 5; }), 'with localStorage full, a ticked task is still done after reopening');
  // 3. sync keys saved while localStorage is full are kept
  ok(await p.evaluate(() => { Store.set('gist_id', 'g_full'); return Store.get('gist_id') === 'g_full'; }), 'a sync setting saved while localStorage is full is kept');
  await p.reload(); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => Store.get('gist_id') === 'g_full'), 'and survives a reopen');
  ok(await p.locator('text=This phone couldn’t save').count() === 0, 'no storage warning when IndexedDB is saving');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
