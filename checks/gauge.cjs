// Exercise the on-demand plates without a camera, a network or a GPU.
const { chromium } = require('playwright');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const address = pathToFileURL(path.resolve(__dirname,'../docs/biomech-teleop/index.html')).href;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    for (const width of [320,390,565,768,1024,1440]) {
      const errors=[];
      const p=await b.newPage({viewport:{width,height:850},offline:true,reducedMotion:'reduce'});
      p.setDefaultTimeout(7000);
      p.on('pageerror',e=>errors.push(e.message));
      const urls=[];
      p.on('request', r=>{if(/\/(knee-[^/]+|flexion)\.webp$/i.test(r.url()))urls.push(r.url())});
      await p.goto(address);
      assert.equal(urls.length,0,'Do not request unused plate data');
      await p.locator('#cut').click();
      const s=await p.locator('#scrub').inputValue();
      const label=await p.locator('#scrub').getAttribute('aria-valuetext');
      assert.equal(s,'4155');
      assert.match(label,/60\.1 degrees.*59\.9 degrees.*5\.4 degrees/);
      for(const id of ['zoom','gauge','body-view','gauge']){
        await p.locator('#'+id).press('Enter');
        await p.waitForSelector('#'+id+'[aria-pressed=true]');
        assert.equal(await p.locator('#scrub').inputValue(),s);
        assert.equal(await p.locator('#scrub').getAttribute('aria-valuetext'),label);
      }
      const results=await p.evaluate(()=>{
        const q=selector=>document.querySelector(selector);
        const phase=q('#phase').getBoundingClientRect(), controls=q('.focus').getBoundingClientRect();
        const can=q('#walker'), box=can.getBoundingClientRect();
        const tracking=Tracking.simulate(true);
        const values=tracking.pose.filter(Number.isFinite);
        // Check all reference poses on the full simulated walk, including before a camera cut.
        for(const v of tracking.truth)if(!Number.isFinite(v)||Math.round(v)<0||Math.round(v)>63)
          throw Error('Reference angle outside the packed sheet');
        const seek=q('#scrub');
        for(const k of [0,tracking.pose.indexOf(Math.min(...values)),4107,4108,4155,4207,4208,
            tracking.pose.indexOf(Math.max(...values)),tracking.pose.length-1]){
          seek.value=k;seek.dispatchEvent(new Event('input'));
          if(/NaN|Infinity/.test(seek.getAttribute('aria-valuetext')))throw Error('Invalid value at '+k);
        }
        return {gap:controls.left-phase.right,edge:box.right-controls.right,width:box.width,
          overflow:document.documentElement.scrollWidth-innerWidth};
      });
      assert(results.gap>0 && results.edge>0 && results.overflow<2,JSON.stringify(results));
      // Local files have opaque origins. Inspect an ordinary screenshot of the
      // left part of the dial, excluding the badges, readout and controls.
      await p.locator('#scrub').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'));},s);
      const png=await p.locator('#walker').screenshot();
      const rgb=require('node:child_process').execFileSync('ffmpeg',[
        '-hide_banner','-loglevel','error','-i','pipe:0','-vf','crop=iw*0.60:ih*0.76:0:ih*0.12',
        '-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1'
      ],{input:png,maxBuffer:8*1024*1024,windowsHide:true});
      let lime=0,orange=0;
      for(let i=0;i<rgb.length;i+=3){
        if(rgb[i+1]>232 && rgb[i+2]<97)lime++;
        if(rgb[i]>245 && rgb[i+1]>155 && rgb[i+1]<197 && rgb[i+2]<122)orange++;
      }
      assert(lime>14 && orange>4,JSON.stringify({lime,orange}));
      assert.equal(urls.length,2);
      assert(urls.some(url=>url.includes(results.width<520?'knee-small.webp':'knee-poses.webp')));
      if(width===390){
        await p.goto(address+'?view=gauge');
        await p.waitForSelector('#gauge[aria-pressed=true]');
        // A reload clears any cached textures. Simulate an unavailable decoder here.
        await p.goto(address);
        await p.evaluate(()=>{KneeGauge.load=()=>Promise.reject(new Error('test failure'));});
        await p.locator('#gauge').click();
        assert.match(await p.locator('#gauge-message').innerText(),/unavailable/);
        assert.equal(await p.locator('#body-view').getAttribute('aria-pressed'),'true');
        await p.locator('#zoom').click();
        assert.equal(await p.locator('#gauge-message').innerText(),'');
      }
      assert.deepEqual(errors,[]);
      console.log(width,'matched reference, overlay, view clock and lazy loading');
      await p.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
