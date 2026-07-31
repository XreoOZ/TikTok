const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    slowMo: 25,
    defaultViewport: null,
    args: ['--start-maximized']
  });
  const page = await browser.newPage();
  
  // Go to the local input page
  await page.goto('file:///d:/XAMPP/htdocs/Tiktok/input.html');

  // Helper to clear and type
  async function fill(selector, value) {
    const el = await page.$(selector);
    if(el) {
        // click three times to select all text, then type
        await el.click({clickCount: 3});
        await el.press('Backspace');
        if (value !== '') {
            await page.type(selector, String(value));
        }
    }
  }

  // Wait for dynamic DOM
  await page.waitForSelector('.inp-date');
  await new Promise(r => setTimeout(r, 1000));

  // 1. Engagement
  await fill('#eng-views', '2,245');
  await fill('#eng-likes', '59');
  await fill('#eng-comments', '0');
  await fill('#eng-shares', '0');
  await fill('#eng-saves', '4');

  // 2. Dates
  const dateInputs = await page.$$('.inp-date');
  const dates = ['Jul 14', 'Jul 15', 'Jul 16', 'Jul 17'];
  for(let i=0; i<Math.min(4, dateInputs.length); i++) {
    await dateInputs[i].click({clickCount: 3});
    await dateInputs[i].press('Backspace');
    await dateInputs[i].type(dates[i]);
  }

  // 3. Metrics (Views, Play Time, Watch Time, Full Video, Followers)
  const viewsVals = ['2.2K', 1200, 200, 800, 45];
  const ptVals = ['1h:25m:56s', 2500, 500, 1500, 656];
  const wtVals = ['0.5s', 0.6, 0.3, 0.8, 0.3];
  const fvVals = ['16.5%', 20, 12, 19, 15];
  const folVals = ['1', 1, 0, 0, 0];
  
  async function fillMetric(blockId, vals) {
    const block = await page.$('#' + blockId);
    if(block) {
        const mval = await block.$('.m-val');
        if(mval) {
            await mval.click({clickCount: 3});
            await mval.press('Backspace');
            await mval.type(String(vals[0]));
        }

        const cInputs = await block.$$('.inp-chart');
        for(let i=0; i<Math.min(4, cInputs.length); i++) {
            await cInputs[i].click({clickCount: 3});
            await cInputs[i].press('Backspace');
            await cInputs[i].type(String(vals[i+1]));
        }
    }
  }
  await fillMetric('block-views', viewsVals);
  await fillMetric('block-playTime', ptVals);
  await fillMetric('block-watchTime', wtVals);
  await fillMetric('block-fullVideo', fvVals);
  await fillMetric('block-followers', folVals);

  // 4. Retention Grid
  const retVals = [100, 85, 75, 65, 55, 45, 38, 30, 25, 20, 18, 16.5];
  const rInputs = await page.$$('.inp-ret');
  for(let i=0; i<12; i++) {
      await rInputs[i].click({clickCount: 3});
      await rInputs[i].press('Backspace');
      await rInputs[i].type(String(retVals[i]));
  }

  // 5. Traffic Sources
  await fill('#ts-foryou', '6.8');
  await fill('#ts-following', '0.0');
  await fill('#ts-sound', '0.0');
  await fill('#ts-profile', '87.6');
  await fill('#ts-other', '0.0');
  await fill('#ts-search', '5.6');

  // 6. Viewers
  await fill('#v-tot', '666');
  await fill('#v-diff', '+7');
  await fill('#v-tn', '99');
  await fill('#v-tr', '1');
  await fill('#v-tno', '63');
  await fill('#v-tf', '37');
  
  // Gender
  await fill('#v-gm', '30');
  await fill('#v-gf', '70');
  await fill('#v-go', '0');

  // Age
  await fill('#v-a1', '76');
  await fill('#v-a2', '7');
  await fill('#v-a3', '0');
  await fill('#v-a4', '12');
  await fill('#v-a5', '5');

  // Locations
  await fill('#vl-p1', '100');
  await fill('#vl-n1', 'Indonesia');
  for(let i=2; i<=6; i++) {
      await fill('#vl-p'+i, '');
      await fill('#vl-n'+i, '');
  }

  // Save
  await page.click('#btn-save');

  // Wait 3 seconds to let user admire it
  await new Promise(r => setTimeout(r, 3000));

  await browser.close();
})();
