// node checks/moments.cjs [--axe]. Use the same Chrome and dev dependencies as gallery.cjs.
const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const { pathToFileURL }=require('node:url');
const folder=path.resolve(__dirname,'../docs');
const times=require('./timing.json');
const frames=vm.runInNewContext(fs.readFileSync(path.join(folder,'moments.js'),'utf8')+'\nMOMENTS');
const file=pathToFileURL(path.join(folder,'index.html')).href;
const offline=!process.argv.includes('--axe');
const site='https://jim4226.github.io/jim4226/';
const debug=process.env.SHOTS_DIR;
async function run(){
  const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome'});
  const failure=[];
  try {
    for (const width of [1440,390,320,768,960,1181,1280,1920]) {
      const height=width>=768?970:860;
      const options={viewport:{width,height},reducedMotion:'reduce',hasTouch:width<768};

      const p=await browser.newPage(options);p.setDefaultTimeout(6500);
      p.on('pageerror',e=>failure.push(e.message));
      // Never replace the developer's clipboard during the test.
      if(!offline)await p.addInitScript(()=>{
        let link='';
        Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>{link=v},readText:async()=>link}});
      });
      if(offline) await p.context().setOffline(true);
      else await p.route('https://**/*',route=>{
        const u=new URL(route.request().url());
        if(u.origin!=='https://jim4226.github.io'||!u.pathname.startsWith('/jim4226/'))return route.abort();
        const name=u.pathname.slice('/jim4226/'.length)||'index.html';
        if(!/^[\w./-]+$/.test(name)||name.includes('..'))return route.abort();
        if(name.endsWith('.mp4')) {
          const bytes=fs.readFileSync(path.join(folder,name));
          const range=/^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range||'');
          const first=range ? Number(range[1]) : 0;
          const last=range && range[2] ? Math.min(bytes.length-1,Number(range[2])) : bytes.length-1;
          if(first>last) return route.fulfill({status:416});
          const headers={'accept-ranges':'bytes','content-length':String(last-first+1)};
          if(range)headers['content-range']='bytes '+first+'-'+last+'/'+bytes.length;
          return route.fulfill({status:range?206:200,headers,contentType:'video/mp4',body:bytes.subarray(first,last+1)});
        }
        return route.fulfill({path:path.join(folder,name)});
      });
      const local=offline?file:site;
      const $=s=>p.locator(s);
      const shot=async label=>{
        if(debug)await p.screenshot({path:path.join(debug,'gallery-'+width+'-'+label+'.png'),fullPage:true,animations:'disabled'})
      };
      const press=async s=>width<768?$(s).tap():$(s).click();
      const noOverflow=async()=>{
        const layout=await p.evaluate(()=>[...document.querySelectorAll('html,.list a,.band,#moments button,.caption,.frame-line')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>[x.className||x.id,x.scrollWidth,x.clientWidth]));
        assert.deepEqual(layout,[],'overflow '+width+' '+JSON.stringify(layout));
      };
      await p.goto(local);await p.evaluate(()=>document.fonts.ready.then(()=>true));
      await shot('index');
      assert.equal(await $('#moments').isVisible(),false);
      assert.equal(await $('#preview').isVisible(),true);
      const state=async(slug,idx)=>{
        await p.waitForFunction(([rate,number])=>{
          const v=document.querySelector('video');
          return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*rate+.0001)===number;
        },[times[slug].fps,idx]).catch(async e=>{
          console.log(slug,idx,await $('video').evaluate(v=>({src:v.src,ready:v.readyState,t:v.currentTime,error:v.error?.message})));
          throw e;
        });
        assert.equal(await $('#scrub').inputValue(),String(idx));
        assert.equal(await $('#preview.playing:visible').count(),1);
        assert.equal(await $('ol a[aria-current=true]').count(),1);
        assert.equal(await $('ol a[aria-current=true]').getAttribute('data-slug'),slug);
        assert.equal(await $('#poster').getAttribute('src'),'posters/'+slug+'.webp');
      };
      for(const [slug,steps] of Object.entries(frames)){
        await $('ol a[data-slug="'+slug+'"]').focus();
        await noOverflow();
        if(![1440,390].includes(width)){
          await press('#inspect');await noOverflow();
          await press('#inspect');continue;
        }
        for(const [index]of steps) {
          await press('#inspect');
          await $('#moments img').first().waitFor();
          await p.waitForFunction(()=>Array.from(document.querySelectorAll('#moments img')).every(image=>image.naturalWidth===260));
          await noOverflow();
          if(index===steps[0][0]&&['h1','weight-hive'].includes(slug))await shot('frames-'+slug);
          assert.equal(await $('video').evaluate(v=>v.paused),true);
          if(!offline&&index===steps[0][0]&&slug==='h1'){
            await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
            const errors=await p.evaluate(()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}).then(v=>v.violations.map(x=>[x.id,x.nodes.map(n=>[n.target,n.failureSummary])])));
            assert.deepEqual(errors,[]);
          }
          await press('#moments button[data-frame="'+index+'"]');
          await state(slug,index);
          assert.equal(await $('#scrub:focus').count(),1);
        }
        await press('#share');
        const last=steps.at(-1)[0];
        await p.waitForFunction(()=>document.querySelector('#share-status').textContent.length>0);
        await noOverflow();
        assert.equal(p.url(),local+'#'+slug+'/'+last);
        if(!offline) assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),p.url());
        await p.reload();await state(slug,last);
      }
      await press('#inspect');await p.keyboard.press('Escape');
      assert.equal(await $('#inspect:focus').count(),1);
      assert.equal(await $('#moments').isVisible(),false);
      await p.close();console.log(width,'passed');
    }
    assert.deepEqual(failure,[]);
  } finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1});
