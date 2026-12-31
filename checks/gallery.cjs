// Small headless browser smoke test for the static, offline exhibits.
// See RESEARCH.md for the optional development dependencies.
const {chromium} = require('playwright');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
let root = process.env.GALLERY_BASE || pathToFileURL(path.resolve(__dirname,'..','docs') + path.sep).href;
const slugs = ['h1','weight-hive','biomech-teleop','bench','humanvector','atlas','workspace-brain','csis'];
const linkPart = slug=>slug==='bench'&&new URL(root).hostname==='jim4226.github.io'?'/bench-eeg-camera-workbench/':'/'+slug+'/';
const problems = [];
const axePath = process.argv.includes('--axe') ? require.resolve('axe-core/axe.min.js') : '';
const cause = (page,details) => problems.push([page,details]);
let local = root.startsWith('file:');

// axe inspects linked style sheets. Chrome blocks that extra read on file:.
// Use a loopback server for the audit and test file: separately without --axe.
async function auditServer(){
  const folder=path.resolve(__dirname,'..','docs');
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.mp4':'video/mp4','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png'};
  const server=require('node:http').createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(folder,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
    if(!file.startsWith(folder+path.sep)){res.writeHead(404).end();return}
    require('node:fs').readFile(file,(err,bytes)=>{
      if(err){res.writeHead(404).end();return}
      // Mirror static hosts that support seeking before the whole film has loaded.
      const headers = {'Content-Type':types[path.extname(file)]||'application/octet-stream',
        'Content-Length':bytes.length, 'Accept-Ranges':'bytes'};
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
      if (range) {
        const first=Number(range[1]), last=range[2] ? Math.min(bytes.length-1, Number(range[2])) : bytes.length-1;
        if (first > last) {res.writeHead(416, {'Content-Range':'bytes */'+bytes.length}).end(); return}
        res.writeHead(206,{...headers,'Content-Length':last-first+1,
          'Content-Range':'bytes '+first+'-'+last+'/'+bytes.length});
        res.end(bytes.subarray(first, last+1));
        return;
      }
      res.writeHead(200,headers);
      res.end(bytes);
    });
  });
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  root='http://127.0.0.1:'+server.address().port+'/';local=false;
  return server;
}

async function run(browser,slug) {
  const name = slug || 'index';
  const page = await browser.newPage({viewport:{width:1280,height:840},reducedMotion:'reduce',offline:local});
  page.setDefaultTimeout(5500);
  page.on('pageerror',e=>cause(name,e.message));
  page.on('response',r=>{if(r.status()>=400)cause(name,r.status()+' '+r.url())});
  page.on('requestfailed',r=>{
    if(!r.failure().errorText.includes('ERR_ABORTED'))cause(name,r.url()+' '+r.failure().errorText)
  });
  try {
    const url = new URL((slug?slug+'/':'')+(local?'index.html':''),root);
    await page.goto(url.href,{waitUntil:'load',timeout:30000});
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('h1').count(),1);
    if(local)assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/^https?:/.test(r.name))),false);
    const widths = [320,360,390,428,540,650,750,751,820,960,1024,1280,1740];
    for(const width of widths) {
      await page.setViewportSize({width,height:830});
      const overflow = await page.evaluate(async()=>{
        await new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f)));
        const nav=document.querySelector('lab-nav')?.shadowRoot.querySelector('nav');
        const by=document.documentElement.scrollWidth-innerWidth;
        const extra=nav ? nav.scrollWidth-nav.clientWidth : 0;
        const dead = [...document.querySelectorAll('a[href^="#"]')].filter(a=>{
          const id=a.getAttribute('href').slice(1); return id&&!document.getElementById(id)
        }).map(a=>a.getAttribute('href'));
        return [by,extra,dead]
      });
      if(overflow[0]>1||overflow[1]>1||overflow[2].length) cause(name,[width,overflow]);
    }
    await page.setViewportSize({width:1250,height:840});
    if(axePath) {
      await page.addScriptTag({path:axePath});
      const errors=await page.evaluate(async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>
        [v.id,v.nodes.map(n=>n.target.join(' ')).join(' / ').slice(0,230),v.nodes[0].failureSummary.slice(0,230)]));
      for(const e of errors)cause(name,e);
    }
    if(slug){
      const nav=page.locator('lab-nav');
      assert.equal(await nav.count(),1);
      await nav.locator('nav button').click();
      const menu=nav.locator('dialog');
      await menu.waitFor({state:'visible'});
      assert.equal(await menu.locator('a').count(),10);
      assert.equal(await menu.locator('[aria-current=page]').count(),1);
      await page.keyboard.press('Escape');
      await menu.waitFor({state:'hidden'});
      await page.waitForFunction(()=>document.querySelector('lab-nav').shadowRoot.querySelector('nav button').getAttribute('aria-expanded')==='false');
      assert(await nav.locator('nav button').evaluate(el=>el.matches(':focus')));
      const next = slugs[(slugs.indexOf(slug)+1)%slugs.length];
      assert((await nav.locator('nav a:last-child').getAttribute('href')).includes(linkPart(next)));
    }
    const click = s=>page.locator(s).first().click();
    const text = s=>page.locator(s).first().innerText();
    const press = (s,key)=>page.locator(s).first().press(key);
    const pressed = async s=>assert.equal(await page.locator(s).first().getAttribute('aria-pressed'),'true');
    switch(slug) {
      case 'h1':
        assert.equal(await page.locator('#rows button').count(),12);
        await click('#rows [data-id="104"]');await pressed('#rows [data-id="104"]');
        assert((await text('#delta')).includes('74.4'));
        await click('#pick button:last-of-type');await pressed('#pick button:last-of-type');
        await press('#time','End'); await click('#angle'); break;
      case 'weight-hive':
        await click('[data-mode="private"]'); await click('[data-mode="keep"]');
        await click('[data-mode="share"]');await press('#budget','Home');await press('#budget','End');
        assert.equal(await page.locator('#budget').inputValue(),'30');
        await press('#unavailable','End');break;
      case 'biomech-teleop':
        await click('#cut');await click('#zoom');await pressed('#zoom');
        const clock=await page.locator('#scrub').inputValue();
        await click('#gauge');
        await page.waitForSelector('#gauge[aria-pressed=true]');
        await pressed('#gauge');
        assert.equal(await page.locator('#scrub').inputValue(),clock);
        assert.match(await page.locator('#scrub').getAttribute('aria-valuetext'),/last camera 5\.4 degrees/);
        await press('#scrub','Home');await press('#scrub','End');
        await click('#body-view');await pressed('#body-view');
        await click('details summary:has-text("Which sensor changed?")');await click('label[for="late"]');
        assert(await page.locator('#late').isChecked()); break;
      case 'bench':
        await click('#swap');await click('#vote');await click('#reset');
        await click('#timing');await page.waitForSelector('#advance[aria-disabled=false]');
        await click('#advance');assert.equal(await text('#fixResult'),'Unresolved');
        await click('#advance');assert.equal(await text('#fixResult'),'Unresolved');
        await click('#advance');assert.equal(await text('#fixResult'),'Approved A');
        break;
      case 'humanvector':
        await press('#hr','End');assert.equal(Number(await page.locator('#hr').inputValue()),1.07);break;
      case 'atlas':
        assert.equal(await page.locator('#choose option:enabled').count(),36);
        await click('[data-part="ribs"]');assert((await text('#selected-title')).toLowerCase().includes('rib'));
        await click('#explode');await pressed('#explode');await click('#isolate');await pressed('#isolate');await click('#reset');break;
      case 'workspace-brain':{
        const before=await text('main');await click('#next');await page.waitForTimeout(120);
        assert.notEqual(await text('main'),before);await click('#prev');break}
      case 'csis':
        await click('[data-id="4"]');await pressed('[data-id="4"]');await click('[data-bits="53"]');await pressed('[data-bits="53"]');await click('#more');break;
      default:{
        assert.equal(await page.locator('video').getAttribute('src'),null);
        assert.deepEqual(await page.locator('ol a').evaluateAll(items=>items.map(a=>a.dataset.slug)),slugs);
        await page.locator('ol a').first().focus();await page.keyboard.press('ArrowUp');assert((await page.locator('#open').getAttribute('href')).includes('/csis/'));
        await click('#next');assert((await page.locator('#open').getAttribute('href')).includes('/h1/'));
        const timing = require('./timing.json');
        // A user can inspect the frame with reduced motion on, even before pressing Play.
        await page.locator('#scrub').focus();
        await page.keyboard.press('End');
        await page.waitForFunction(({fps,frames}) => {
          const v = document.querySelector('video');
          return !v.seeking && v.paused && v.readyState >= 2 && Math.floor(v.currentTime * fps) === frames - 1;
        }, timing.h1, {timeout:12000});
        await page.keyboard.press('ArrowLeft');
        await page.waitForFunction(({fps,frames}) => {
          const v = document.querySelector('video');
          return !v.seeking && v.paused && Math.floor(v.currentTime * fps) === frames - 2;
        }, timing.h1);
        await page.keyboard.press('Home');
        await click('#toggle');
        for(const id of slugs){
          assert.equal(await page.locator('#scrub').getAttribute('max'),String(timing[id].frames-1));
          await page.waitForFunction(k=>{const v=document.querySelector('video');return v.currentSrc.includes('/'+k+'.mp4')&&v.currentTime>0&&!v.paused;},id,{timeout:12000});
          assert((await page.locator('#open').getAttribute('href')).includes(linkPart(id)));
          if(id!==slugs.at(-1))await click('#next');
        }
        await click('#toggle');assert(await page.locator('video').evaluate(v=>v.paused));
      }
    }
    console.log(name,'checked',widths.length,'widths and controls');
  } catch(e) {cause(name,e.stack.split('\n').slice(0,5).join(' ').slice(0,440))}
  finally{await page.close()}
}

(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
  const server=local&&axePath ? await auditServer() : null;
  try {
    const names=process.argv.slice(2).filter(s=>!s.startsWith('--'));
    const pages=names.length?names.map(n=>n==='index'?'':n):['',...slugs];
    for(let i=0;i<pages.length;i+=3)await Promise.all(pages.slice(i,i+3).map(s=>run(browser,s)));
  }finally{await browser.close();server?.close()}
  if(problems.length){console.error(JSON.stringify(problems,null,2));process.exitCode=1}
})().catch(e=>{console.error(e);process.exitCode=1});
