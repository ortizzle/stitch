// Happy thoughts tick from the family Wonder Jar on a parent's phone, and school rests until Jan 4 (v51). node tools/test_jar.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`, SHOT = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), errs = []; let gist = { records: {} }, jarStatus = 200, jarWrites = 0;
  const T = (d, t) => Date.parse(`${d}T${t}:00-07:00`), E = (id, kid, d, t, x) => Object.assign({ id, type: 'entry', kidId: kid, date: d, text: 'secret words', updatedAt: T(d, t) }, x);
  const jar = { records: {} }; [E('e1', 'sedona', '2026-12-29', '20:10'), E('e2', 'sedona', '2026-12-26', '20:15'), E('e3', 'sedona', '2026-12-25', '20:00', { deleted: true }), E('e4', 'sedona', '2026-12-10', '20:00'), E('e5', 'river', '2026-12-28', '19:00'), E('e6', 'sedona', '2026-12-27', '20:00'), E('e7', 'sedona', '2026-12-24', '20:00')].forEach(e => jar.records[e.id] = e);
  const phone = async (who, joined) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOT ? 2 : 1 });
    await ctx.route('https://api.github.com/gists/**', async route => { const q = route.request(), J = q.url().endsWith('/jar');
      if (q.method() === 'PATCH') { if (J) jarWrites++; else gist = JSON.parse(JSON.parse(q.postData()).files['stitch.json'].content); return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); }
      if (J && jarStatus !== 200) return route.fulfill({ status: jarStatus, body: '{}' });
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ files: J ? { 'wonder-jar-data.json': { content: JSON.stringify(jar) } } : { 'stitch.json': { content: JSON.stringify(gist) } } }) }); });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e)));
    await p.clock.install({ time: new Date('2026-12-29T21:00:00-07:00') });
    await p.goto(URL); await p.clock.runFor(500); await p.click(`.modal-box button:has-text("${who}")`); await p.clock.runFor(500);
    await p.evaluate(j => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); ['how_oneoff', 'how_timed', 'how_parent'].forEach(k => Local.set(k + '_n', '3')); Store.set('gist_id', 'g'); Store.set('gist_token', 't'); if (j) { localStorage.setItem('wonderjar_gist_id', '"jar"'); localStorage.setItem('wonderjar_gist_token', '"t"'); } }, joined);
    return p;
  };
  const reopen = async p => { await p.reload(); for (let i = 0; i < 10; i++) { await p.clock.runFor(500); await p.waitForTimeout(50); } };
  const st = (p, kid, d) => p.evaluate(([k, d]) => { const r = get('d_jar_' + k + '_' + d); return r ? r.status + (r.auto_done ? ':auto' : '') : null; }, [kid, d]);
  const A = await phone('Chris', true);
  // Homework paused by hand, a break with the wrong day back; a parent already said she didn't do Dec 24, and sent Dec 27 back
  await A.evaluate(() => { patch('task_homework', { active: false }); saveBreaks([{ id: 'x', name: 'Winter break', from: '2026-12-21', back: '2026-12-29', kids: ['sedona'], rest: ['task_study'], bonus: 3 }]);
    const t = get('task_jar'), a = routineFor(t, 'sedona', '2026-12-24'), r = routineFor(t, 'sedona', '2026-12-27'); put(Object.assign({}, a, { status: 'missed', missedBy: 'chris' })); put(Object.assign({}, r, { status: 'open', redone: 1 })); });
  await A.evaluate(() => Sync.save()); await reopen(A);
  ok(await st(A, 'sedona', '2026-12-29') === 'done:auto' && await st(A, 'river', '2026-12-28') === 'done:auto', 'Dad’s phone ticks tonight’s thought for Sedona, and River’s, without their phones');
  ok(await st(A, 'sedona', '2026-12-26') === 'done:auto', 'one from three days ago is credited too');
  ok(await st(A, 'sedona', '2026-12-25') === null && await st(A, 'sedona', '2026-12-10') === null, 'not a deleted one, and nothing older than a week');
  ok(await st(A, 'sedona', '2026-12-24') === 'missed' && await st(A, 'sedona', '2026-12-27') === 'open', 'a parent’s Didn’t do or Not quite stands');
  ok(await A.evaluate(() => bank('sedona').merit) === 10 && await A.evaluate(() => AZ.clock(get('d_jar_sedona_2026-12-29').finishedAt)) === '8:10 PM', '+5 each, at the time she wrote it');
  await A.evaluate(() => Sync.save()); ok(!/secret/.test(JSON.stringify(gist)) && !/secret/.test(await A.evaluate(() => JSON.stringify([DB, JAR, JAR_REMOTE, BRIDGE]))) && jarWrites === 0, 'her words never reach Stitch, and Stitch never writes to the Jar');
  await A.evaluate(() => go('check')); await A.clock.runFor(200);
  ok(/last happy thought: today/.test(await A.locator('[data-jar=sedona]').innerText()) && /last happy thought: yesterday/.test(await A.locator('[data-jar=river]').innerText()), 'Tonight says when each last wrote one');
  if (SHOT) await A.screenshot({ path: SHOT + '/jar.png' });
  // school
  const sch = d => A.evaluate(d => ['sedona', 'river'].map(k => listFor(k, d).filter(r => /homework|study/.test(r.taskId)).length).join(), d);
  ok(await sch('2026-12-30') === '0,0' && await sch('2027-01-02') === '0,0' && await sch('2027-01-04') === '2,2', 'homework and study rest through Jan 3 and come back on Mon, Jan 4, for both');
  ok(await A.evaluate(() => { const l = breaks(); return l.length === 1 && l[0].back === '2027-01-04' && l[0].from === '2026-12-21' && l[0].bonus === 3; }), 'the break he had is fixed, not doubled');
  await A.evaluate(() => { saveBreaks(breaks().map(b => Object.assign({}, b, { back: '2027-01-05' }))); return Sync.save(); }); await reopen(A);
  ok(await A.evaluate(() => breaks()[0].back) === '2027-01-05' && await A.evaluate(() => bank('sedona').merit) === 10, 'a later change stays, and nothing pays twice');
  // her phone: a Jar with a thought, not in family sync
  const S = await phone('Sedona', false);
  await S.evaluate(t => localStorage.setItem('wonderjar_data', JSON.stringify({ records: { z: { id: 'z', type: 'entry', kidId: 'sedona', date: '2026-12-28', text: 'secret', updatedAt: t } } })), T('2026-12-28', '20:00'));
  await S.evaluate(() => Sync.save()); await reopen(S); await S.evaluate(() => Sync.save());
  ok(await st(S, 'sedona', '2026-12-28') === 'done:auto', 'her own phone still ticks from its own Jar');
  jarStatus = 200; await reopen(A); await A.evaluate(() => go('check')); await A.clock.runFor(200);
  ok(/isn’t in family sync/.test(await A.locator('[data-jar=sedona]').innerText()), 'Tonight says when her Jar isn’t in family sync');
  jarStatus = 401; await reopen(A); await A.evaluate(() => { put(Object.assign({}, get('phone_sedona'), { jarSync: true })); go('check'); }); await A.clock.runFor(200);
  ok(/couldn’t reach the family Wonder Jar/.test(await A.locator('[data-jar=sedona]').innerText()), 'a refused key is said plainly');
  // a question a parent wrote in the Jar shows when she closes her day; one for another night doesn't
  jarStatus = 200; const Q = (id, who, date, text, x) => { jar.records[id] = Object.assign({ id, type: 'question', who, date, text, by: 'dad', updatedAt: T('2026-12-29', '12:00') }, x); };
  Q('q1', 'girls', '2026-12-29', 'What was the best snow today?'); Q('q2', 'sedona', '2026-12-29', 'For Sedona only?'); Q('q3', 'river', '2026-12-30', 'Tomorrow’s?'); Q('q4', 'river', '2026-12-29', 'Removed?', { deleted: true });
  const R = await phone('River', true); await R.evaluate(() => Sync.save()); await reopen(R); await R.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); go('close'); }); await R.clock.runFor(300);
  const qt = await R.locator('[data-question]').innerText(); ok(/A question from Dad/i.test(qt) && /best snow today/.test(qt), 'closing the day shows Dad’s question for tonight: ' + qt.split('\n').slice(0, 2).join(' | '));
  if (SHOT) await R.screenshot({ path: SHOT + '/ownq-stitch.png' });
  await R.evaluate(() => Sync.save()); ok(!/best snow/.test(JSON.stringify(gist)) && jarWrites === 0, 'it’s only read: not copied into Stitch’s records, nothing written to the Jar');
  // a family with no break set yet
  gist = { records: {} }; const B = await phone('Kat', false); await B.evaluate(() => Sync.save()); await reopen(B);
  ok(await B.evaluate(() => breaks().length === 1 && listFor('river', '2026-12-30').every(r => !/homework|study/.test(r.taskId))), 'with no break set, one is added');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
