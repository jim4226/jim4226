/* Shared index for the eight independent, static exhibits. Works on file: too. */
(() => {
  const pages = [
    ['h1', 'Walking from motion capture', 'jim4226/tree/main/research/h1', 'https://jaronm.com/robotics#walk'],
    ['weight-hive', 'Weight Hive', 'weight-hive/tree/feat/specialist-availability', 'https://jaronm.com/code'],
    ['biomech-teleop', 'Biomech Teleop', 'biomech-teleop/tree/feat/camera-return-evidence', 'https://jaronm.com/work/musculoskeletal#instrument'],
    ['bench', 'Bench', 'bench-eeg-camera-workbench/tree/fix/guard-stale-approvals', 'https://jaronm.com/code'],
    ['humanvector', 'HumanVector', 'humanvector-ecg-age-clocks/tree/feat/verify-ecg-inference', 'https://jaronm.com/work/humanvector'],
    ['atlas', 'HumanVector Atlas', 'jim4226.github.io/tree/feat/research-claim-lens', 'https://jaronm.com/work/humanvector'],
    ['workspace-brain', 'Workspace Brain', 'claude-workspace-brain/tree/feat/parallel-handoff-review', 'https://jaronm.com/code'],
    ['csis', 'CSIS', 'CSIS/tree/feat/batch-boundary-audit', 'https://jaronm.com/code']
  ];
  const base = new URL('./',document.currentScript.src);
  const link = slug => slug==='bench'&&location.hostname==='jim4226.github.io'?'https://jim4226.github.io/bench-eeg-camera-workbench/':new URL((slug?slug+'/':'')+'index.html', base).href;
  const two = n => (n+1).toString().padStart(2, '0');
  const n = pages.findIndex(([slug])=>location.pathname.split('/').includes(slug));
  if(n<0) return;
  const page=pages[n], next=pages[(n+1)%pages.length];
  if(!document.querySelector('link[rel~="icon"]')){
    const icon=document.createElement('link');
    icon.rel='icon';icon.href=new URL('mark.svg',base).href; document.head.append(icon);
  }
  class LabNav extends HTMLElement {
    connectedCallback() {
      if(this.shadowRoot) return;
      const s=this.attachShadow({mode:'open'});
      s.innerHTML='<style>'+
        ':host {display:block; position:relative;z-index:100;color:var(--nav-ink,inherit); background:var(--nav-bg,transparent); font:500 13px/1.2 system-ui, sans-serif; text-transform:none; letter-spacing:normal;-webkit-font-smoothing:antialiased; text-align:left;}*{box-sizing:border-box}'+
        'nav {height:48px;display:flex;align-items:center;gap:clamp(12px,2vw,28px);max-width:2050px;margin:auto;padding:0 clamp(16px,3.5vw,72px);white-space:nowrap;}'+
        ':host:after{content:"";display:block;height:1px;background:currentColor;opacity:.22;margin-top:-1px}'+
        'a,button{color:inherit;text-decoration:none;background:none;border:0;padding:0;display:inline-flex;gap:6px;align-items:center;cursor:pointer;min-height:40px;font:inherit}a:hover,button:hover{text-decoration:underline;text-underline-offset:4px}a:focus-visible,button:focus-visible{outline:2px solid currentColor;outline-offset:2px}'+
        'b{font-weight:850;font-size:18px;letter-spacing:-1px} .site{font-weight:650}.gap{flex:1}.line{width:1px;height:15px;background:currentColor;opacity:.3}.mono{font:500 11px/1.3 ui-monospace,monospace;letter-spacing:.04em}'+
        'dialog{position:fixed;top:12px;left:0;right:0;margin:5vh auto 0;padding:0;max-height:85dvh; width:min(94vw,500px);color:#17211f;background:#fffef8;border:1px solid #17211f;border-radius:12px;box-shadow:0 22px 80px #0004;}dialog::backdrop{background:rgba(3,10,23,.58);backdrop-filter:blur(6px)}'+
        'header{display:flex;align-items:center;justify-content:space-between;padding:10px 20px}dialog a{display:flex;gap:16px;padding:15px 22px;border-top:1px solid #c9d1cc;font-size:16px}dialog a[aria-current=page]{background:#143b34;color:white}dialog a:hover{background:#d8f97a;color:#16221e;text-decoration:none}dialog a:focus-visible{outline-offset:-5px}dialog i{margin-left:auto;font-style:normal}'+
        '@media(max-width:810px){.long{display:none}nav{gap:16px}}@media(max-width:540px){.optional{display:none}nav{gap:12px;font-size:12px}}@media(max-width:367px){.tiny{display:none}nav{gap:9px;padding:0 10px}}'+
      '</style>'+
      '<nav aria-label="Project navigation">'+
        '<a class="site" href="'+link('')+'" aria-label="JM. Jaron Mohammed, all experiments"><b>JM.</b> <span class="long">Jaron Mohammed</span></a><span class="line"></span>'+
        '<button aria-haspopup="dialog" aria-expanded="false"><span aria-hidden="true">☷</span> Experiments <span class="mono tiny">'+two(n)+'/08</span></button>'+
        '<span class="gap"></span><a class="optional" href="'+page[3]+'">Portfolio ↗</a>'+
        '<a href="https://github.com/jim4226/'+page[2]+'">GitHub ↗</a><span class="line"></span>'+
        '<a href="'+link(next[0])+'" aria-label="Next '+next[1]+'">Next <span class="long">'+next[1]+'</span> →</a></nav>'+
      '<dialog aria-labelledby="all"><header><b id="all">All experiments</b><button aria-label="Close project menu" autofocus>Close ×</button></header>'+
        pages.map(([slug,title],i)=>'<a href="'+link(slug)+'" '+(n===i?'aria-current="page"':'')+'><span class="mono">'+two(i)+'</span>'+title+'<i>'+(n===i?'Here':'↗')+'</i></a>').join('')+
        '<a href="'+link('')+'">Experiment index<i>↲</i></a><a href="'+page[3]+'">More on jaronm.com<i>↗</i></a></dialog>';
      const dialog=s.querySelector('dialog'), toggle=s.querySelector('nav button');
      toggle.addEventListener('click',()=>{dialog.showModal();toggle.setAttribute('aria-expanded','true')});
      s.querySelector('dialog button').addEventListener('click',()=>dialog.close());
      dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
      dialog.addEventListener('close',()=>{toggle.setAttribute('aria-expanded','false');toggle.focus()});
    }
  }
  customElements.define('lab-nav',LabNav);
})();
