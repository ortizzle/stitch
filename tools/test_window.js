// Trash and recycling: an overnight window (Tue/Thu 4 PM → 7 AM), then "I took it out" waits for a parent. node tools/test_window.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-22T21:00:00Z') });   // Tue Dec 22, 2:00 PM Arizona
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("River")'); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  const tr = () => p.evaluate(() => { const r = listFor('river', AZ.today()).find(x => x.taskId === 'task_trash'); return r ? { id: r.id, st: winState(r), line: winLine(r), done: isDone(r), claimed: !!r.claimed, next: !!r.winNext } : null; });
  ok(await p.evaluate(() => !!get('task_trash') && !!get('task_recycle') && get('task_trash').kids.join() === 'river' && get('task_recycle').kids.join() === 'sedona'), 'trash (River) and recycling (Sedona) are routines');
  ok(await p.evaluate(() => !listFor('sedona', AZ.today()).some(x => x.taskId === 'task_trash') && !listFor('river', AZ.today()).some(x => x.taskId === 'task_recycle')), 'each girl has only her own');
  let t = await tr(); ok(t && t.st === 'before' && /Tonight · out after 6:00 pm/i.test(t.line), 'Tuesday 2 PM: on her list for tonight (' + (t && t.line) + ')');
  await p.clock.setSystemTime(new Date('2026-12-23T01:30:00Z'));   // Tue 6:30 PM
  t = await tr(); ok(t.st === 'open' && /or before 7:00 am tomorrow/i.test(t.line), 'Tuesday 6:30 PM: the window is open');
  await p.clock.setSystemTime(new Date('2026-12-23T13:30:00Z'));   // Wed 6:30 AM
  t = await tr(); ok(t && t.next && t.st === 'open' && /Before 7:00 am this morning/i.test(t.line), 'Wednesday 6:30 AM: still on her list, before 7');
  ok(await p.evaluate(() => urgency(listFor('river', AZ.today()).find(x => x.taskId === 'task_trash')) === 'soon'), 'and due soon');
  await p.clock.setSystemTime(new Date('2026-12-23T15:00:00Z'));   // Wed 8 AM
  t = await tr(); ok(t && t.st === 'closed' && /Did you take it out/.test(t.line), 'Wednesday 8 AM: the window has closed, and it asks');
  await p.evaluate(() => { go('today'); }); await p.waitForTimeout(150);
  await p.locator('.item:has-text("Take out the trash")').first().click(); await p.waitForTimeout(200);
  ok(/Did you take out the trash/.test(await p.locator('.modal-box').innerText()) && await p.locator('.modal-box button:has-text("No, I didn’t")').count() === 1, 'tapping it is a plain yes or no');
  await p.locator('.modal-box .btn.big').first().click(); await p.waitForTimeout(150);
  t = await tr(); ok(t && t.done && t.claimed, 'her late tick waits for a parent to confirm');
  ok(await p.evaluate(id => !counts(DB.records[id]), t.id), 'and doesn’t count until then');
  await p.clock.setSystemTime(new Date('2026-12-24T15:00:00Z'));   // Thu 8 AM
  ok(await p.evaluate(() => !listFor('river', AZ.today()).some(x => x.taskId === 'task_trash')), 'gone from her list the next day');
  // Sedona, Thursday night
  await p.clock.setSystemTime(new Date('2026-12-25T01:00:00Z'));   // Thu 6 PM
  ok(await p.evaluate(() => { const r = listFor('sedona', AZ.today()).find(x => x.taskId === 'task_recycle'); return r && winState(r) === 'open'; }), 'Sedona’s recycling opens Thursday night');
  ok(await p.evaluate(() => { const t = get('task_trash'); return /4:00 pm to 7:00 am next morning/i.test(routineRow(t).textContent); }), 'Routines shows the window');
  // v43: and back in at the end of pickup day, by the other girl
  ok(await p.evaluate(() => get('task_trashin').kids.join() === 'sedona' && get('task_recyclein').kids.join() === 'river' && get('task_trashin').days.join() === String((get('task_trash').days[0] + 1) % 7) && get('task_recyclein').days.join() === String((get('task_recycle').days[0] + 1) % 7)), 'Sedona brings the trash in and River the recycling, the day after each goes out');
  ok(await p.evaluate(() => { const t = get('task_trash'), r = get('task_recycle');
    put(Object.assign({}, t, { kids: ['sedona'], days: [1] })); put(Object.assign({}, r, { kids: ['river'] })); delete DB.records.task_trashin; delete DB.records.task_recyclein; delete DB.records.seeded_v43;
    migrateV43(); return get('task_trash').kids.join() === 'river' && get('task_recycle').kids.join() === 'sedona' && get('task_trashin').days.join() === '2' && get('task_trashin').kids.join() === 'sedona' && !!get('task_recyclein'); }), 'a family set up before v43 gets the swap and the bring-in chores (on the day after their own trash day)');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
