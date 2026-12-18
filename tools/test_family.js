// Family, direction B: earned-today tiles, the day as dots, one "To talk about" list with actions. node tools/test_family.js [port]
// Clock: Tue Dec 22, 2026, 6:45 PM Arizona.
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.clock.install({ time: new Date('2026-12-23T01:45:00Z') });
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("Chris")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    const S = listFor('sedona', AZ.today()), R = listFor('river', AZ.today());
    const done = (r, x) => patch(r.id, Object.assign({}, stripVirtual(r), { status: 'done', finishedAt: Date.now() - 36e5, earned: r.merit }, x || {}));
    S.filter(r => r.slot === 'morning').forEach(r => done(r, { verified: true }));
    const tidy = S.find(r => r.title === 'Tidy your room'); patch(tidy.id, Object.assign({}, stripVirtual(tidy), { status: 'skipask', skipWhy: 'Big test tomorrow' }));
    R.filter(r => r.slot === 'morning').forEach(r => done(r));
    put({ id: 'kq', type: 'kudos', kid: 'river', by: 'kat', trait: 'kind', amt: 10, date: AZ.today(), at: Date.now() });
    PARENT_UNLOCKED = true; go('family'); });
  await p.waitForTimeout(200);
  const ex = await p.evaluate(() => [earnedOn('sedona', AZ.today()).merit, earnedOn('river', AZ.today()).merit]);
  const tiles = await p.locator('.famtile').allInnerTexts();
  ok(tiles.length === 2 && tiles[0].includes('+' + ex[0]) && tiles[1].includes('+' + ex[1]), 'tiles show what each girl earned today: ' + JSON.stringify(ex));
  ok(await p.evaluate(() => getComputedStyle(document.querySelectorAll('.famtile')[0]).borderTopColor !== getComputedStyle(document.querySelectorAll('.famtile')[1]).borderTopColor), 'each tile wears her Color');
  ok(/of \d+ · no word from her phone/.test(tiles[0]), 'and how much is done, with her phone’s last sync');
  ok(await p.locator('.dayrow').count() === 2 && await p.locator('.dayrow .nowline').count() === 2, 'the day so far: a row of dots per girl with a now line');
  ok(await p.locator('.dayrow').first().locator('.ddb[title*="asks to skip"]').count() === 1, 'a skip request is a ? dot');
  ok(await p.locator('.dayrow').first().locator('.ddb[title*="late"]').count() >= 1, 'late ones are red ! dots');
  const talk = await p.locator('.item.talk').allInnerTexts();
  ok(talk.length >= 2 && /SEDONA\s*SKIP\?\s*Tidy your room/.test(talk[0]), 'To talk about leads with her skip request: ' + JSON.stringify(talk[0]));
  ok(talk.some(t => /LATE/.test(t)), 'late tasks are in the list');
  // v29: a dot opens the task; a late row opens every option, Nudge first
  await p.locator('.dayrow').first().locator('.ddb[title*="late"]').first().click(); await p.waitForTimeout(150);
  ok(await p.locator('.modal-box button:has-text("Nudge Sedona")').count() === 1 && await p.locator('.modal-box button:has-text("Didn’t do today")').count() === 1 && await p.locator('.modal-box button:has-text("Excuse")').count() >= 1, 'tapping a dot opens the task: Nudge, mark done, excuse, didn’t do');
  ok(await p.evaluate(() => [...document.querySelectorAll('.ddb')].every(b => b.getBoundingClientRect().height >= 40)), 'dots are 40px+ targets');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  await p.locator('.item.talk:has-text("LATE") .t').first().click(); await p.waitForTimeout(150);
  ok(await p.locator('.modal-box button:has-text("Didn’t do today")').count() === 1 && await p.locator('.modal-box .eyebrow:has-text("She did it")').count() === 1, 'tapping a late row gives every option');
  await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(o => o.remove()));
  // Decide opens the card in a sheet, and it closes once answered
  await p.click('.item.talk:has-text("Tidy your room") button:has-text("Decide")'); await p.waitForTimeout(150);
  ok(await p.locator('.modal-box:has-text("asks to skip")').count() === 1, 'Decide opens the skip decision');
  await p.click('.modal-box button:has-text("Yes, skip it")'); await p.waitForTimeout(250);
  ok(await p.locator('.modal-box').count() === 0 && await p.evaluate(() => listFor('sedona', AZ.today()).find(r => r.title === 'Tidy your room').status === 'excused'), 'answering closes the sheet and excuses it');
  // Nudge a late task: it lands on her Today as a note
  const late = await p.locator('.item.talk:has-text("LATE")').first().innerText();
  await p.locator('.item.talk:has-text("LATE") button:has-text("Nudge")').first().click(); await p.waitForTimeout(150);
  await p.click('.modal-box button:has-text("Send the nudge")'); await p.waitForTimeout(150);
  ok(await p.locator('.item.talk:has-text("LATE")').first().locator('text=nudged').count() === 1, 'the row says it was nudged');
  const who = /SEDONA/.test(late) ? 'sedona' : 'river';
  await p.evaluate(w => { Local.set('me', w); PARENT_UNLOCKED = false; go('today'); }, who); await p.waitForTimeout(150);
  ok(await p.locator('.notecard:has-text("Dad left you a note"):has-text("A reminder")').count() === 1, 'she sees the nudge on her Today');
  await p.click('.notecard button:has-text("Got it")'); await p.waitForTimeout(100);
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('family'); }); await p.waitForTimeout(150);
  ok(await p.locator('.item.talk:has-text("nudged")').first().locator('text=seen').count() === 1, 'and Dad sees she saw it');
  // A seen note: OK clears it
  await p.evaluate(() => { const r = listFor('sedona', AZ.today()).find(x => x.slot === 'morning'); rate(get(r.id) || r, 'partial', 'Shoes still out'); fbPatch(get(r.id), { seenAt: Date.now() }); render(); }); await p.waitForTimeout(100);
  ok(await p.locator('.item.talk:has(.tag:text-is("SEEN"))').count() === 1, 'a note she saw shows as SEEN');
  await p.click('.item.talk:has(.tag:text-is("SEEN")) button:has-text("OK")'); await p.waitForTimeout(100);
  ok(await p.locator('.item.talk:has(.tag:text-is("SEEN"))').count() === 0, 'OK clears it');
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await p.screenshot({ path: process.env.SHOT || '/tmp/family.png', fullPage: true });
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
