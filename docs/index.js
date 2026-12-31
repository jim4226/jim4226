(() => {
  const projects = [
    ['Can a humanoid follow a walk it has never seen?', 'Reference motion','jim4226/tree/main/research/h1','#d5fb54'],
    ['One edit. Should every task inherit it?', 'Language model replay','weight-hive/tree/feat/specialist-availability','#fac675'],
    ['What happens when the camera loses the knee?', 'Synthetic walk','biomech-teleop/tree/feat/camera-return-evidence','#85e1ef'],
    ['Which prototype got the thumbs-up?', 'Interactive workbench','bench-eeg-camera-workbench/tree/fix/guard-stale-approvals','#d8f767'],
    ['Do four clocks tell us more than one?', 'ECG research','humanvector-ecg-age-clocks/tree/feat/verify-ecg-inference','#ffaf98'],
    ['What can a single CT show about 1,227 exams?', 'CT point cloud','jim4226.github.io/tree/feat/research-claim-lens','#a4cdff'],
    ['Which decision got lost between shifts?', 'Synthetic handoff','claude-workspace-brain/tree/feat/parallel-handoff-review','#edbc70'],
    ['What earns a place in an agent’s memory?', 'Five scripted proposals','CSIS/tree/feat/batch-boundary-audit','#f7a560']
  ];
  const get = id=>document.getElementById(id);
  const list = [...document.querySelectorAll('ol a')];
  if (location.hostname==='jim4226.github.io') list.find(a=>a.dataset.slug==='bench').href='https://jim4226.github.io/bench-eeg-camera-workbench/';
  const media=document.querySelector('video'),sheet=document.querySelector('.paper'),progress=document.querySelector('#scrub b');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let current=-1, play=!reduced.matches, timer, swipe, active=true, req=0, preventTap=false;
  const sync=()=>{
    get('toggle').innerHTML=play?'<span>Ⅱ</span> Pause':'<span>▶</span> Play';
    get('toggle').setAttribute('aria-label',play?'Pause preview':'Play preview');
    if(!play||!active||document.hidden){media.pause();return}
    if(!media.getAttribute('src'))media.src='posters/'+list[current].dataset.slug+'.mp4';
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
    req++;media.pause();media.removeAttribute('src');media.load();
    progress.style.transform='scaleX(0)';
    sync();
  }
  media.addEventListener('playing',()=>get('preview').classList.add('playing'));
  media.addEventListener('timeupdate',()=>{if(isFinite(media.duration)&&media.duration)progress.style.transform='scaleX('+(media.currentTime/media.duration)+')'});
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
})();
