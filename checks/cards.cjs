// Capture the sharing cards from the same WebP frames as the gallery.
// Run after checks/films.cjs. No network requests or web fonts are required.
const { chromium } = require('playwright');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const dir = path.resolve(__dirname, '..', 'docs');
const file = (...parts) => pathToFileURL(path.join(dir, ...parts)).href;
const cards = [
  ['h1', 'Humanoid walking', 'Can a robot follow a walk it’s never seen?'],
  ['weight-hive', 'Weight Hive', 'Who should inherit a weight edit?'],
  ['biomech-teleop', 'Biomech Teleop', 'What if the camera loses the knee?'],
  ['bench', 'Bench', 'Which shell did you approve?'],
  ['humanvector', 'HumanVector', 'One heartbeat, four clocks.'],
  ['atlas', 'Anatomy atlas', 'What’s behind the ribs?'],
  ['workspace-brain', 'Workspace Brain', 'Which ticket can I trust?'],
  ['csis', 'CSIS', 'Can a test catch a counter that wraps?'],
];
const pageMarkup = (label, css, content) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="${file('index.css')}">
<style>
  body{margin:auto;padding:0 50px;width:1200px;height:630px}
  .identity{font-size:25px}.stamp{width:48px;height:48px;font-size:22px}
  header{height:105px}header i{font:18px Plex;letter-spacing:.01em}
  img{display:block;border-radius:6px;border:1.5px solid #142f25;width:100%;height:auto}
  ${css}
</style>
<header><div class="identity"><span class="stamp">JM.</span> Jaron Mohammed</div><i>${label}</i></header>
${content}`;

async function capture(page, html, destination) {
  await page.setContent(html);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.decode()));
    const block = document.querySelector('#block');
    if (block) {
      const h1 = block.querySelector('h1');
      let size = 65;
      while ((block.offsetHeight > 422 || h1.scrollWidth > 410) && size > 42)
        h1.style.fontSize = (--size) + 'px';
      if (block.offsetHeight > 422 || h1.scrollWidth > 410) throw Error('Headline does not fit');
    }
    if ([...document.images].some(i => i.naturalWidth !== 1000 || i.naturalHeight !== 700))
      throw Error('Check the source frame');
  });
  await page.screenshot({path: destination, ...(destination.endsWith('.jpg') ? {quality: 94} : {})});
}

(async () => {
  const browser = await chromium.launch({headless:true,
    ...(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {})});
  try {
    const page = await browser.newPage({viewport:{width:1200,height:630}, reducedMotion:'reduce', offline:true});
    await page.goto(file('index.html'));
    for (const [i,[slug,title,question]] of cards.entries()) {
      const html = pageMarkup('EXPERIMENT &nbsp; 0' + (i+1) + ' / 08', `
        main{height:525px;display:grid;grid-template-columns:410px 628px;align-items:center;justify-content:space-between}
        .folio{font:21px Plex;letter-spacing:-.045em;text-transform:uppercase;color:var(--red)}
        h1{padding:23px 0;font:650 65px/1.02 DM;letter-spacing:-.065em;text-wrap:balance}
        p{font:italic 42px/1.05 Instrument;letter-spacing:-.04em;color:var(--red)}
        img{box-shadow:7px 7px #132b2620}
      `, `<main><div id="block"><div class="folio">${title}</div><h1>${question}</h1>
        <p>Experiments in motion.</p></div><img src="${file('posters',slug+'.webp')}"></main>`);
      await capture(page, html, path.join(dir,'posters', slug+'.jpg'));
    }
    const cover = pageMarkup('ROBOTICS &nbsp; / &nbsp; AI &nbsp; / &nbsp; BIOMECHANICS', `
      .heading{margin:32px 0 48px} h1{font-size:104px;line-height:1}
      section{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
      figure{margin:0}figcaption{padding-top:14px;display:flex;justify-content:space-between;font:16px Plex;text-transform:uppercase}
      figcaption i{font:17px Plex;color:#96301e}
    `, `<div class="heading"><h1>Experiments <em>in motion.</em></h1></div>
        <section>${[0,2,5].map(i => `<figure><img src="${file('posters',cards[i][0]+'.webp')}">
          <figcaption>${cards[i][1]}<i>0${i+1} / 08</i></figcaption></figure>`).join('')}</section>`);
    await capture(page,cover,path.join(dir,'cover.png'));
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode=1; });
