// The Bank: withdraw Merit as cash or screen time (a parent approves), put it back, save for a goal. node tools/test_swap.js [port]
const { chromium } = require('playwright');
const PORT = process.argv[2] || 4520, URL = `http://localhost:${PORT}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(400);
  await p.click('.modal-box button:has-text("River")'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove());
    Object.values(DB.records).filter(r => ['swap', 'adjust', 'inst', 'kudos', 'tutor', 'payout', 'screen', 'goal'].includes(r.type)).forEach(r => delete DB.records[r.id]);
    for (let i = 0; i < 5; i++) put({ id: 'k' + i, type: 'kudos', kid: 'river', by: 'kat', trait: 'kind', amt: 100, date: AZ.today(), at: Date.now() });
    put({ id: 'old1', type: 'swap', kid: 'river', to: 'usd', merit: 50, qty: 100, at: Date.now(), date: AZ.today() });   // an older swap, no status
    go('bank'); });
  await p.waitForTimeout(200);
  const B = () => p.evaluate(() => { const x = bank('river'); return [x.merit, x.cents, x.screen, x.held]; });
  ok(JSON.stringify(await B()) === '[450,100,0,0]', 'an older swap still counts: ' + JSON.stringify(await B()));
  const txt = () => p.evaluate(() => document.body.innerText);
  ok(/Merit in your bank/.test(await txt()) && /500 earned in all/.test(await txt()), 'the bank shows her balance and what she has earned');
  ok(/Could be \$9 or 1 h 30 screen time/.test(await txt()), 'it shows what her Merit could be');
  ok(/What do you want to do with your Merit\?/.test(await txt()), 'it asks what she wants to do with her Merit');
  // choose screen time, how much
  await p.click('#withdraw button:has-text("Screen time")'); await p.waitForTimeout(100);
  await p.click('#withdraw button[aria-label="More"]'); await p.waitForTimeout(100);
  ok(/1 h/.test(await p.locator('#withdraw').innerText()) && /for 300 Merit/.test(await p.locator('#withdraw').innerText()) && /still have 150 Merit/.test(await p.locator('#withdraw').innerText()), 'how much: 1 h for 300 Merit, 150 left');
  await p.click('#withdraw button:has-text("Ask Mom or Dad")'); await p.waitForTimeout(150);
  ok(JSON.stringify(await B()) === '[150,100,0,300]', 'asking holds her Merit and gives nothing yet: ' + JSON.stringify(await B()));
  ok(/Waiting for Mom or Dad/.test(await txt()), 'her request shows as waiting');
  // parent says yes
  ok(await p.evaluate(() => needs().some(x => x.kind === 'withdraw')), 'parents see it in Needs you');
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('family'); }); await p.waitForTimeout(150);
  await p.click('.card:has-text("wants to withdraw") button:has-text("Yes")'); await p.waitForTimeout(150);
  ok(JSON.stringify(await B()) === '[150,100,60,0]', 'approved: 1 h screen time is hers: ' + JSON.stringify(await B()));
  // a cash request, declined with a note → back in her bank
  await p.evaluate(() => { askWithdraw('river', 'usd', 2); go('family'); }); await p.waitForTimeout(150);
  await p.fill('.card:has-text("wants to withdraw") input', 'Let’s save it for the earbuds');
  await p.click('.card:has-text("wants to withdraw") button:has-text("Not this time")'); await p.waitForTimeout(150);
  ok(JSON.stringify(await B()) === '[150,100,60,0]', 'declined: the Merit is back in her bank');
  await p.evaluate(() => { Local.set('me', 'river'); PARENT_UNLOCKED = false; go('bank'); }); await p.waitForTimeout(150);
  ok(/Not this time · back in your bank · “Let’s save it for the earbuds”/.test(await txt()), 'she sees the answer and the note');
  // cancel her own request
  ok(await p.evaluate(() => { askWithdraw('river', 'usd', 1); const s = all('swap').find(x => x.status === 'asked'); patch(s.id, { status: 'cancel' }); const x = bank('river'); return x.merit === 150 && x.held === 0; }), 'cancelling a request puts the Merit back');
  // put unused screen time back in the bank
  await p.evaluate(() => go('bank')); await p.waitForTimeout(100);
  await p.click('button:has-text("Put 30 min back")'); await p.waitForTimeout(150);
  ok(JSON.stringify(await B()) === '[300,100,30,0]', 'unused screen time goes back in the bank as Merit: ' + JSON.stringify(await B()));
  ok(await p.evaluate(() => { put({ id: 'bk1', type: 'screen', kid: 'river', day: AZ.today(), start: '13:00', mins: 30, status: 'asked' }); go('bank'); return !document.body.innerText.includes('Put 30 min back'); }), 'booked screen time can’t be put back');
  ok(await p.evaluate(() => { const n = all('swap').length; askWithdraw('river', 'usd', 99); return all('swap').length === n; }), 'a withdrawal bigger than her bank is refused');
  // goal: progress counts Merit + cash, with praise and pace
  await p.evaluate(() => { put({ id: 'goal_river', type: 'goal', kid: 'river', title: 'Earbuds', cents: 1600 }); go('bank'); }); await p.waitForTimeout(150);
  ok(/Earbuds/.test(await txt()) && /\$7\.00 \/ \$16\.00|\$7 \/ \$16/.test(await txt()), 'the goal counts her Merit and cash: ' + (await txt()).match(/\$[\d.]+ \/ \$[\d.]+/));
  ok(/A quarter of the way/.test(await txt()), 'it praises her progress');
  await p.evaluate(() => go('today')); await p.waitForTimeout(150);
  ok(/25% of the way to Earbuds/.test(await txt()), 'her Today cheers a new milestone');
  await p.click('.banner button:has-text("Nice")'); await p.waitForTimeout(100);
  ok(!/25% of the way to Earbuds/.test(await txt()), 'the cheer shows once');
  await p.evaluate(() => { CTX.wd = null; go('bank'); }); await p.waitForTimeout(150);
  await p.screenshot({ path: process.env.SHOT || '/tmp/bank.png', fullPage: true });
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
