// The saver twin in the Bank, and the grown-ups' cartoon. node tools/test_twin.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`, SHOT = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: SHOT ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-22T18:00:00-07:00') });
  const ev = (f, a) => p.evaluate(f, a), clearM = () => ev(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove())), shot = (n, o) => SHOT ? p.screenshot(Object.assign({ path: SHOT + '/' + n + '.png' }, o)) : null;
  await p.goto(URL); await p.waitForTimeout(400); await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300); await clearM();
  ok(await ev(() => twinPast('river').days.length) === 0, 'no history: nothing to compare');
  await ev(() => { Local.set('me', 'river'); PARENT_UNLOCKED = false; go('bank'); }); await p.click('[data-twin]'); ok(await p.locator('.modal-box:has-text("tomorrow you can start comparing")').count() === 1, 'and the sheet says so kindly'); await clearM();
  // Dec 16 to 21: she does the first two of every three tasks, and one is excused
  await ev(() => { for (let d = '2026-12-16'; d < '2026-12-22'; d = AZ.addDays(d, 1)) listFor('river', d).filter(r => r.kind === 'routine' && r.date === d).forEach((r, i) => { if (i === 2) put(Object.assign({}, stripVirtual(r), { status: 'excused' })); else if (i % 3 !== 2) put(Object.assign({}, stripVirtual(r), { status: 'verified', verified: true, signed: true, finishedAt: AZ.at(d, '12:00'), earned: r.merit })); }); });
  const P = await ev(() => { const x = twinPast('river'), chk = x.days.map(({ d }) => { const l = listFor('river', d).filter(r => r.kind === 'routine' && r.date === d && !r.winNext); return l.reduce((n, r) => n + (r.status === 'excused' ? 0 : r.merit + (r.by ? settings().ontime : 0)), 0); }); return Object.assign({}, x, { chk }); });
  ok(P.days.length === 6 && P.from === '2026-12-16', 'whole days only, through yesterday'); ok(P.days.slice(0, 4).every((d, i) => d.twin === P.chk[i]), 'the twin earns every task in full, and an excused one costs nothing (by hand: ' + P.chk[0] + ')');
  ok(P.you < P.twin && P.pct === Math.round(P.you / P.twin * 100) && P.tBal > P.yBal, 'you ' + P.you + ', twin ' + P.twin + ', ' + P.pct + '%');
  ok(await ev(() => { const r = all('inst').find(x => x.kid === 'river' && x.signoff && isDone(x)); if (!r) return true; const t = twinPast('river').twin - twinPast('river').you; patch(r.id, { signed: false, verified: false }); const u = twinPast('river').twin - twinPast('river').you; patch(r.id, { signed: true, verified: true }); return u === t; }), 'work still waiting for a check is never held against her');
  const m = await ev(() => { const a = twinAhead('river', 52); let bal = a.you.out[0], n = 0; for (; n < 52; n++) { bal += a.mine * 100 / settings().meritPerDollar; bal += Math.max(1, Math.round(Math.round(bal) * settings().interestPct / 100)); } return { a: a.you.end, bal, full: a.full, mine: a.mine, more: a.more.end - a.you.end, t: a.twin.end, start: a.you.out[0] === a.twin.out[0], worth: a.you.out[0], bank: bank('river').merit * 2 }; });
  ok(Math.abs(m.a - m.bal) < 1 && m.start && Math.abs(m.worth - m.bank) < 1, 'a year by hand matches; both start from what she has now'); ok(m.more > 0 && m.a + m.more <= m.t + 1, 'one more task a day lands in between');
  console.log('     River: ' + m.mine + '/wk → $' + (m.a / 100).toFixed(0) + ' · twin ' + m.full + '/wk → $' + (m.t / 100).toFixed(0) + ' · one more a day +$' + (m.more / 100).toFixed(0)); console.log('     Sedona’s full list: ' + await ev(() => { const a = twinAhead('sedona', 52); return a.full + '/wk → $' + (a.twin.end / 100).toFixed(0); }));
  const n0 = await ev(() => Object.keys(DB.records).length); await ev(() => go('bank')); await p.waitForTimeout(150); await shot('t1-bank', { fullPage: true }); await p.click('[data-twin]'); await p.waitForTimeout(150); await shot('t2');
  const sv = p.locator('.modal-box svg[role=img]'); await sv.scrollIntoViewIfNeeded(); const r = await sv.boundingBox(); await p.mouse.move(r.x + r.width * .55, r.y + 60); ok(/\d+ weeks/.test(await p.locator('.modal-box').innerText()), 'sliding along the chart reads out a week'); await p.mouse.move(5, 5);
  await p.locator('[data-more]').scrollIntoViewIfNeeded(); await ev(() => { const x = document.querySelector('.modal-box'); x.scrollTop = x.scrollHeight; }); await p.waitForTimeout(100); await shot('t3');
  await p.click('.modal-box .seg button:has-text("3 months")'); ok(await p.locator('.modal-box .seg button.on').innerText() === '3 months', '3 months'); ok(await ev(() => document.querySelector('.modal-box').scrollWidth <= document.querySelector('.modal-box').clientWidth), 'no sideways scroll'); ok(await ev(() => Object.keys(DB.records).length) === n0, 'looking stores and pays nothing'); await clearM();
  // grown-ups' cartoon
  await p.clock.setFixedTime(new Date('2026-12-23T16:00:00-07:00')); await ev(() => { Local.set('me', 'kat'); go('family'); }); ok(await p.locator('[data-film]').count() === 0, 'grown-ups wait until 5 PM too');
  await p.clock.setFixedTime(new Date('2026-12-23T17:30:00-07:00')); await ev(() => go('family')); ok(/chapter 1/.test(await p.locator('[data-film]').innerText()), 'then chapter 1 is on Family'); await p.locator('[data-film]').scrollIntoViewIfNeeded(); await shot('t4');
  await p.click('[data-film]'); for (let i = 0; i < 7; i++) await p.click('.film .stage'); await p.click('.film button:has-text("Done")'); ok(await ev(() => storyHas('kat').length === 1 && !storyHas('river').length && !storyHas('chris').length && !all('checkin').length), 'her own quilt, nobody else’s'); ok(/You’ve seen/.test(await p.locator('[data-film]').innerText()), 'and the card goes quiet');
  await ev(() => { Local.set('me', 'river'); PARENT_UNLOCKED = true; go('family'); }); ok(await p.locator('[data-film]').count() === 0, 'not on a girl’s phone in parent view');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL crash ' + e); process.exit(1); });
