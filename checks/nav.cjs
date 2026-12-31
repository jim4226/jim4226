// node checks/nav.cjs tests file: with the network disabled. --axe also exercises
// the Pages links on a local mirror, so axe can read the linked stylesheets.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

const cases = [
  ['h1', 'H1', '#time'],
  ['weight-hive', 'share', '#budget'],
  ['biomech-teleop', 'knee', '#scrub'],
  ['bench', 'CAD hardware', '#swap'],
  ['humanvector', 'ECG', '#hr'],
  ['atlas', 'CT', '#explode'],
  ['workspace-brain', 'wh-85', '#next'],
  ['csis', '16 bit', '#more']
];
const docs = path.resolve(__dirname, '..', 'docs');
const audit = process.argv.includes('--axe');
const base = audit ? 'https://jim4226.github.io/jim4226/' : pathToFileURL(docs + path.sep).href;
const href = slug => slug === 'bench' && audit
  ? 'https://jim4226.github.io/bench-eeg-camera-workbench/' : base + slug + '/index.html';

async function verify(browser, index, mobile) {
  const [slug, , control] = cases[index];
  const [next, query] = cases[(index + 1) % cases.length];
  const page = await browser.newPage({
    viewport: mobile ? {width: 390, height: 844} : {width: 1280, height: 820},
    offline: !audit, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce'
  });
  page.setDefaultTimeout(8000);
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('requestfailed', request => {
    if (request.failure().errorText !== 'net::ERR_ABORTED') failures.push(request.url());
  });
  if (audit) {
    // Intercept all requests. Nothing is fetched from the live site.
    await page.route('**/*', route => {
      const url = route.request().url();
      if (!url.startsWith(base)) return route.abort();
      const file = path.resolve(docs, decodeURIComponent(url.slice(base.length)));
      if (!file.startsWith(docs + path.sep)) return route.abort();
      return route.fulfill({path: file});
    });
  } else {
    page.on('request', request => {
      if (/^https?:/.test(request.url())) failures.push(request.url());
    });
  }

  const nav = page.locator('lab-nav');
  const toggle = nav.locator('nav button'), menu = nav.locator('dialog');
  const input = menu.locator('input'), options = menu.getByRole('option');
  const press = key => page.keyboard.press(key);
  const click = locator => mobile ? locator.tap() : locator.click();
  const focused = locator => locator.evaluate(element => element.matches(':focus'));
  const active = async id => {
    assert.equal(await input.getAttribute('aria-activedescendant'), id);
    assert.equal(await menu.locator('[aria-selected=true]').getAttribute('id'), id);
  };
  const closed = async locator => {
    await nav.locator('nav button[aria-expanded=false]').waitFor();
    assert(!await menu.isVisible());
    assert(await focused(locator), 'focus was not restored');
  };
  try {
    await page.goto(base + slug + '/index.html');
    for (const selector of ['nav a:first-child', 'dialog footer a:first-child']) {
      assert.equal(await nav.locator(selector).getAttribute('href'), base + 'index.html#' + slug);
    }
    assert.equal(await nav.locator('nav a:last-child').getAttribute('href'), href(next));
    assert.equal(await menu.locator('img[src]').count(), 0, 'closed switcher loads images');
    await click(toggle);
    await menu.waitFor();
    assert.equal(await options.count(), cases.length);
    await active(slug);
    assert(await focused(mobile ? menu.locator('.close') : input));
    assert.deepEqual(await options.evaluateAll(items => items.map(a => a.href)), cases.map(([id]) => href(id)));
    const frames = mobile ? menu.locator('#results img') : menu.locator('.preview img');
    const paths = await frames.evaluateAll(async list => Promise.all(list.map(async image => {
      await image.decode();
      return image.currentSrc.split('/').pop();
    })));
    assert.deepEqual(paths, (mobile ? cases : [cases[index]]).map(([id]) => id + '.webp'));
    if (process.env.NAV_SHOTS) {
      const filename = 'nav-' + slug + (mobile ? '-mobile' : '-desktop') + '.png';
      await page.screenshot({path: path.resolve(process.env.NAV_SHOTS, filename)});
    }
    if (audit) {
      await page.addScriptTag({path: require.resolve('axe-core/axe.min.js')});
      const issues = await page.evaluate(async () => (await axe.run({
        runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa']}
      })).violations.map(v => [v.id, v.nodes.map(n => n.target), v.nodes[0].failureSummary]));
      assert.deepEqual(issues, []);
    }

    const sizes = mobile ? [[320,568], [366,720], [844,390], [390,378], [390,844]]
      : [[701,461], [791,600], [941,700], [1280,820]];
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      const clipped = await nav.evaluate(async host => {
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const nodes = host.shadowRoot.querySelectorAll('nav,dialog,header,#results,.preview,footer');
        return [...nodes].filter(el => el.scrollWidth > el.clientWidth + 1 ||
          (el.id !== 'results' && el.scrollHeight > el.clientHeight + 1)).map(el => el.outerHTML.slice(0,80));
      });
      assert.deepEqual(clipped, [], 'clipped at ' + width + 'px');
      await page.waitForFunction(() => {
        const root = document.querySelector('lab-nav').shadowRoot;
        const list = root.querySelector('#results').getBoundingClientRect();
        const row = root.querySelector('[aria-selected=true]').getBoundingClientRect();
        return row.top >= list.top - 1 && row.bottom <= list.bottom + 1;
      });
    }
    if (mobile) await input.tap();
    else {
      await options.nth((index + 1) % cases.length).hover();
      await active(next);
      await press('ArrowUp');
      await active(slug);
      await press('ArrowDown');
      await active(next);
      await press('ArrowUp');
    }
    await input.fill('no-such-experiment');
    await press('Enter');
    assert.equal(await options.count(), 0);
    assert.equal(await input.getAttribute('aria-activedescendant'), null);
    await click(menu.getByRole('button', {name: 'Clear search'}));
    await active(slug);
    await input.fill('0' + (index + 1));
    await active(slug);
    if (mobile) await options.first().tap();
    else await press('Enter');
    await closed(toggle);

    if (!mobile) {
      const origin = page.locator(control);
      await origin.focus();
      await press('Control+k');
      assert(await focused(input));
      await input.fill('robot');
      await active('h1');
      await press('Escape');
      await closed(origin);
      await press('Meta+k');
      await menu.waitFor();
      await page.mouse.click(4,4);
      await closed(origin);
      // Reopen before the previous native close event has been delivered.
      await nav.evaluate(host => {
        for (let i = 0; i < 4; ++i) {
          const target = host.shadowRoot.activeElement || document.activeElement;
          target.dispatchEvent(new KeyboardEvent('keydown', {
            key: 'k', ctrlKey: true, bubbles: true, composed: true, cancelable: true
          }));
        }
      });
      await closed(origin);
      assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '');
      assert(await page.evaluate(() => {
        const editor = document.body.appendChild(document.createElement('textarea'));
        const untouched = editor.dispatchEvent(new KeyboardEvent('keydown', {key:'k',ctrlKey:true,bubbles:true,cancelable:true}));
        editor.remove();
        return untouched;
      }), 'shortcut intercepted a text editor');
      await press('Control+k');
    } else {
      await toggle.tap();
      await menu.locator('.close').tap();
      await closed(toggle);
      await toggle.tap();
      await input.tap();
    }

    await input.fill(query);
    await active(next);
    assert.equal(await options.count(), 1);
    if (!mobile) assert((await menu.locator('.preview img').getAttribute('src')).endsWith('/' + next + '.webp'));
    if (!(audit && next === 'bench')) {
      if (mobile) await options.first().tap();
      else await press('Enter');
      await page.waitForURL(href(next));
    }
    assert.deepEqual(failures, []);
    console.log(slug, mobile ? 'touch' : 'keyboard + mouse', audit ? 'Pages + axe' : 'offline', 'OK');
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROME_PATH});
  try {
    for (let i = 0; i < cases.length; ++i) {
      await Promise.all([verify(browser, i, false), verify(browser, i, true)]);
    }
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
