(() => {
  const projects = [
    ['Can a humanoid follow a walk it has never seen?', 'MuJoCo simulation','jim4226/tree/main/research/h1','#bdd6ff'],
    ['One edit. Should every task inherit it?', 'Recorded edits','weight-hive/tree/feat/specialist-availability','#fac675'],
    ['What happens when the camera loses the knee?', 'Sensor simulation','biomech-teleop/tree/feat/camera-return-evidence','#ffbe8f'],
    ['Which prototype got the thumbs-up?', 'CAD swap test','bench-eeg-camera-workbench/tree/fix/guard-stale-approvals','#d8f767'],
    ['Do four clocks tell us more than one?', '12-lead ECG replay','humanvector-ecg-age-clocks/tree/feat/verify-ecg-inference','#dac6ff'],
    ['Where does the aorta run behind the ribs?', 'CT reconstruction','jim4226.github.io/tree/feat/research-claim-lens','#a4cdff'],
    ['Why did both notes pass on their own?', 'Handoff test','claude-workspace-brain/tree/feat/parallel-handoff-review','#ffe1a9'],
    ['Which test catches the counter wrapping to zero?', '16-bit boundary test','CSIS/tree/feat/batch-boundary-audit','#f7a560']
  ];
  const get = id=>document.getElementById(id);
  const list = [...document.querySelectorAll('ol a')];
  if (location.hostname==='jim4226.github.io') list.find(a=>a.dataset.slug==='bench').href='https://jim4226.github.io/bench-eeg-camera-workbench/';
  // Timing matches checks/timing.json. These frame numbers start at zero.
  const films = {
    'h1': [25, 200, 'An H1 controller follows a walk held out of training. The counter measures the simulated pelvis’s forward travel.'],
    'weight-hive': [24, 168, 'Each dot is an edit that improved two practice scores. On earlier tasks, 523 of the 882 edits lost ground.'],
    'biomech-teleop': [25, 175, 'The camera drops out for two seconds, then reads six degrees high. Compare the tracker in yellow with the true angle in white.'],
    'bench': [24, 168, 'I animated the two shells between test readings in Blender. The code holds the first vote after the swap. A fresh reading and a second vote approve A.'],
    'humanvector': [25, 175, 'Four models read different parts of the same heartbeat across 12 leads. Their estimates come from one public PTB-XL recording.'],
    'atlas': [24, 168, 'I isolated the aorta in one reference CT. The ribs fade as the view rotates. In the atlas you can separate 115 structures.'],
    'workspace-brain': [24, 168, 'The plugin checks two fictional shift notes. It catches the disagreement about scanner WH-85 only when it reads both.'],
    'csis': [24, 168, 'The test sends 32 batch sizes through a deliberately faulty counter. At 65,536 every bit flips to zero.'],
  };
  const [media, sheet, scrub] = [document.querySelector('video'), document.querySelector('.paper'), get('scrub')];
  function displayFrame(value) {
    const [fps, count] = films[list[current].dataset.slug];
    const frame = Math.max(0, Math.min(count-1, value));
    scrub.value = frame;
    scrub.style.setProperty('--progress', (100*frame/(count-1))+'%');
    scrub.setAttribute('aria-valuetext', 'Frame '+(frame+1)+' of '+count+', '+(frame/fps).toFixed(2)+' seconds');
  }
  function ensureVideo() {
    if (!media.getAttribute('src')) media.src='posters/'+list[current].dataset.slug+'.mp4';
  }
  let pendingFrame = null;
  function seek() {
    if (pendingFrame === null || media.readyState < 1) return;
    const [fps] = films[list[current].dataset.slug];
    // Aim inside the frame so rounding at a sample boundary cannot select its predecessor.
    media.currentTime = (pendingFrame+.25)/fps;
    pendingFrame = null;
  }
  media.addEventListener('loadedmetadata', seek);
  media.addEventListener('seeked', () => {
    if (media.readyState >= 2) get('preview').classList.add('playing');
  });
  scrub.addEventListener('input', () => {
    play = false;
    pendingFrame = scrub.valueAsNumber;
    displayFrame(pendingFrame);
    sync();
    // A paused, never-played video with preload="none" may never load its metadata.
    media.preload = 'auto';
    ensureVideo();
    seek();
  });
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let current=-1, play=!reduced.matches, timer, swipe, active=false, req=0, preventTap=false;
  const sync=()=>{
    get('toggle').innerHTML=play?'<span>Ⅱ</span> Pause':'<span>▶</span> Play';
    get('toggle').setAttribute('aria-label',play?'Pause preview':'Play preview');
    if(!play||!active||document.hidden){req++;media.pause();return}
    pendingFrame = null;
    ensureVideo();
    const ticket=++req;
    media.play().catch(err=>{if(err.name!=='AbortError'&&ticket===req){play=false;sync()}});
  };
  function show(i){
    clearTimeout(timer);
    const k=(i+list.length)%list.length;
    if(k===current)return;
    const entry=list[k],[question,type,repo,accent]=projects[k];
    if(current>=0){
      list[current].removeAttribute('aria-current');
      if(!reduced.matches&&sheet.animate){
        sheet.getAnimations().forEach(m=>m.cancel());
        sheet.animate([{transform:'translateY(9px) rotateX(-8deg) rotateZ(1.25deg)'},{transform:'translateY(-3px) rotateX(1deg) rotateZ(-.4deg)',offset:.72},{transform:'none'}],
          {duration:375,easing:'cubic-bezier(.18,.74,.39,.96)'});
      }
    }
    current=k;
    entry.setAttribute('aria-current','true');
    get('question').textContent=question;
    get('type').textContent=type;
    get('serial').textContent='0'+(k+1)+' / 08';
    const slug=entry.dataset.slug;
    get('preview').href=get('open').href=entry.href;
    get('open').setAttribute('aria-label','Open '+entry.children[1].textContent);
    get('source').href='https://github.com/jim4226/'+repo;
    document.documentElement.style.setProperty('--accent',accent);
    document.documentElement.style.setProperty('--hint',accent);
    get('preview').classList.remove('playing');
    get('poster').src='posters/'+slug+'.webp';
    req++;media.pause();media.removeAttribute('src');media.preload='none';media.load();
    pendingFrame = null;
    const [, count, description] = films[slug];
    get('run-note').textContent = description;
    scrub.max = count-1;
    displayFrame(0);
    sync();
  }
  media.addEventListener('playing',()=>get('preview').classList.add('playing'));
  media.addEventListener('timeupdate', () => {
    if (pendingFrame !== null || current < 0 || !media.readyState || media.seeking) return;
    const [fps] = films[list[current].dataset.slug];
    displayFrame(Math.floor(media.currentTime * fps + .0001));
  });
  media.addEventListener('error',()=>{get('preview').classList.remove('playing');play=false;sync()});
  list.forEach((a,i)=>{
    a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(timer);timer=setTimeout(()=>show(i),80)}});
    a.addEventListener('pointerleave',()=>clearTimeout(timer));
    a.addEventListener('focus',()=>show(i));
    a.addEventListener('keydown',e=>{
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault();list[(i+(e.key==='ArrowUp'?-1:1)+list.length)%list.length].focus()
      }
    });
  });
  get('previous').onclick=()=>show(current-1);
  get('next').onclick=()=>show(current+1);
  get('toggle').onclick=()=>{play=!play;sync()};
  get('preview').addEventListener('touchstart',e=>{swipe=e.touches[0];preventTap=false},{passive:true});
  get('preview').addEventListener('touchend',e=>{
    const end=e.changedTouches[0];if(!swipe)return;
    const dx=end.clientX-swipe.clientX;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(end.clientY-swipe.clientY)){
      preventTap=true;show(current+Math.sign(-dx))
    }
  },{passive:true});
  get('preview').addEventListener('click',e=>{if(preventTap){e.preventDefault();preventTap=false}});
  reduced.addEventListener('change',()=>{if(reduced.matches){play=false;sync()}});
  new IntersectionObserver(([e])=>{active=e.isIntersecting;sync()}).observe(sheet);
  document.addEventListener('visibilitychange',sync);
  const specified=list.findIndex(a=>a.dataset.slug===location.hash.slice(1));
  show(Math.max(0,specified));
  window.addEventListener('hashchange', () => {
    const selected = list.findIndex(a => a.dataset.slug === location.hash.slice(1));
    if (selected !== -1) show(selected);
  });
})();
