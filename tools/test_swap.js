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
    DB.records.settings = { id: 'settings', type: 'settings', v: { meritPerDollar: 50, meritPer30: 150, screenBlock: 30 }, updatedAt: 1 };   // these tests were written for 50 tokens = $1 and 150 per 30 min
    Object.values(DB.records).filter(r => ['swap', 'adjust', 'inst', 'kudos', 'tutor', 'payout', 'screen', 'goal'].includes(r.type)).forEach(r => delete DB.records[r.id]);
    for (let i = 0; i < 5; i++) put({ id: 'k' + i, type: 'kudos', kid: 'river', by: 'kat', trait: 'kind', amt: 100, date: AZ.today(), at: Date.now() });
    put({ id: 'old1', type: 'swap', kid: 'river', to: 'usd', merit: 50, qty: 100, at: Date.now(), date: AZ.today() });   // an older swap, no status
    go('bank'); });
  await p.waitForTimeout(200);
  const B = () => p.evaluate(() => { const x = bank('river'); return [x.merit, x.cents, x.screen, x.held]; });
  ok(JSON.stringify(await B()) === '[450,100,0,0]', 'an older swap still counts: ' + JSON.stringify(await B()));
  const txt = () => p.evaluate(() => document.body.innerText);
  ok(/RIVER’S BANK/.test(await txt()) && /500/.test(await p.locator('[data-flow=earn]').innerText()), 'the bank shows her balance and what she has earned');
  ok(/That could be \$9, or 1 h 30 screen time/.test(await txt()), 'it shows what her Merit could be');
  ok(await p.evaluate(() => [...document.querySelectorAll('.acts .act')].map(b => b.textContent).join() === '🎯Save,💵Cash,📺Screen,🧮Plan'), 'four round buttons: Save, Cash, Screen, Plan (v28)');
  // choose screen time, how much
  await p.click('.act:has-text("Screen")'); await p.waitForTimeout(100);
  await p.click('#withdraw button[aria-label="More"]'); await p.waitForTimeout(100);
  ok(/1 h/.test(await p.locator('#withdraw').innerText()) && /for 300 tokens/.test(await p.locator('#withdraw').innerText()) && /still have 150 tokens/.test(await p.locator('#withdraw').innerText()), 'how much: 1 h for 300 tokens, 150 left');
  await p.click('#withdraw button:has-text("Ask Mom or Dad")'); await p.waitForTimeout(150);
  ok(JSON.stringify(await B()) === '[150,100,0,300]', 'asking holds her Merit and gives nothing yet: ' + JSON.stringify(await B()));
  ok(/Waiting for Mom or Dad/.test(await txt()), 'her request shows as waiting');
  // parent says yes
  ok(await p.evaluate(() => needs().some(x => x.kind === 'withdraw')), 'parents see it in Needs you');
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(150);
  await p.click('.card:has-text("wants to withdraw") button:has-text("Yes")'); await p.waitForTimeout(150);
  ok(JSON.stringify(await B()) === '[150,100,60,0]', 'approved: 1 h screen time is hers: ' + JSON.stringify(await B()));
  // a cash request, declined with a note → back in her bank
  await p.evaluate(() => { askWithdraw('river', 'usd', 2); go('check'); }); await p.waitForTimeout(150);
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
  // savings: lock Merit toward a goal
  await p.evaluate(() => { put({ id: 'goal_river', type: 'goal', kid: 'river', title: 'Earbuds', cents: 1600 }); CTX.wd = null; go('bank'); }); await p.waitForTimeout(150);
  ok(/\$0 \/ \$16/.test(await txt()) && /You put in \$0\b/.test(await txt()), 'the goal counts only locked savings');
  await p.click('.act:has-text("Save")'); await p.waitForTimeout(100); await p.click('[data-from=tokens]'); await p.waitForTimeout(100);
  ok(/Save for Earbuds · how much\?/.test(await p.locator('#withdraw').innerText()), 'Save is named for her goal');
  for (let i = 0; i < 3; i++) await p.click('#withdraw button[aria-label="More"]');
  ok(/Your savings would be \$4/.test(await p.locator('#withdraw').innerText()), 'it shows where her savings would be');
  await p.click('#withdraw button:has-text("Lock it in savings")'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => { const x = bank('river'); return x.saved === 400 && x.merit === 100; }), 'saving needs no approval: $4 locked, 200 tokens used');
  ok(/A quarter of the way/.test(await txt()), 'it praises her progress');
  await p.evaluate(() => go('today')); await p.waitForTimeout(150);
  ok(/25% of the way to Earbuds/.test(await txt()), 'her Today cheers a new milestone');
  await p.click('.banner button:has-text("Nice")'); await p.waitForTimeout(100);
  ok(await p.locator('.banner:has-text("25% of the way to Earbuds")').count() === 0, 'the cheer shows once');
  // cash: needs a reason; screen: per-minute breakdown
  await p.evaluate(() => { put({ id: 'kx', type: 'kudos', kid: 'river', by: 'kat', trait: 'kind', amt: 400, date: AZ.today(), at: Date.now() }); go('bank'); CTX.wd = { to: 'screen', n: 1 }; render(); }); await p.waitForTimeout(150);
  ok(/150 tokens for 30 min of screen time\. That’s 2 short episodes or 1 longer one\./.test(await p.locator('#withdraw').innerText()) && !/a minute/.test(await p.locator('#withdraw').innerText()), 'screen time says it in one short line');
  ok(await p.evaluate(() => { const c = get('settings'); delete DB.records.settings; const ok_ = screenLine() === '100 tokens for 45 min of screen time. That’s 2 short episodes or 1 longer one.' && wOpt('screen').get === 45 && wOpt('screen').maxN === 2; DB.records.settings = c; return ok_; }), 'the default is 100 tokens for 45 min, at most 1 h 30 a request (v30)');
  await p.evaluate(() => { go('bank'); CTX.wd = { to: 'usd', n: 2 }; render(); }); await p.waitForTimeout(150);
  await p.click('#withdraw button:has-text("Ask Mom or Dad")'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => !all('swap').some(x => x.status === 'asked')), 'cash asks what it’s for first');
  await p.click('#withdraw .chip:has-text("Book fair")'); await p.click('#withdraw button:has-text("Ask Mom or Dad")'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => all('swap').some(x => x.status === 'asked' && x.for === 'Book fair' && x.get === 200)), 'the request says it’s for the book fair');
  await p.evaluate(() => { Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(150);
  ok(/\$2 · 100 tokens · for Book fair/.test(await txt()), 'parents see what the cash is for');
  await p.click('.card:has-text("wants to withdraw") button:has-text("Yes")'); await p.waitForTimeout(100);
  // cash to savings, early withdrawal needs a parent, reaching the goal
  await p.evaluate(() => { Local.set('me', 'river'); PARENT_UNLOCKED = false; cashToSavings('river', 100); }); 
  ok(await p.evaluate(() => bank('river').saved === 500), 'cash can go into savings');
  ok(await p.evaluate(() => { askFromSavings('river', 100, 'Movie'); const x = bank('river'); return x.saved === 400 && x.heldSaved === 100; }), 'taking savings out early asks a parent and holds it');
  ok(await p.evaluate(() => { const s = all('swap').find(x => x.status === 'asked'); patch(s.id, { status: 'no', answeredBy: 'kat', answeredAt: Date.now() }); return bank('river').saved === 500; }), 'a no puts it back in savings');
  ok(await p.evaluate(() => { put({ id: 'ky', type: 'adjust', kid: 'river', kind: 'merit', amt: 550, by: 'kat', at: Date.now() }); askWithdraw('river', 'save', 11); return bank('river').saved === 1600; }), 'she saves the rest');
  await p.evaluate(() => go('bank')); await p.waitForTimeout(150);
  ok(/You did it/.test(await txt()) && await p.locator('button:has-text("Use my savings for Earbuds")').count() === 1, 'at 100% she can ask to use her savings');
  await p.click('button:has-text("Use my savings for Earbuds")'); await p.waitForTimeout(100);
  await p.evaluate(() => { const s = all('swap').find(x => x.status === 'asked'); Local.set('me', 'chris'); PARENT_UNLOCKED = true; go('check'); }); await p.waitForTimeout(150);
  await p.click('.card:has-text("out of savings") button:has-text("Yes")'); await p.waitForTimeout(100);
  await p.evaluate(() => { Local.set('me', 'river'); PARENT_UNLOCKED = false; go('bank'); }); await p.waitForTimeout(150);
  ok(/You saved up for Earbuds/.test(await txt()) && /What’s next/.test(await txt()), 'the goal is reached and celebrated');
  await p.evaluate(() => { go('bank'); }); await p.waitForTimeout(150);
  await p.screenshot({ path: process.env.SHOT || '/tmp/bank.png', fullPage: true });
  ok(errs.length === 0, 'no JS errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
