/* One hand-drawn heartbeat with intentionally expanded intervals.
   CODE-15% inference uses only the primary.D4 aggregate in the linked
   reveal_result.json. Nothing about the visitor is measured or stored. */
(() => {
  'use strict';
  const q=s=>document.querySelector(s);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const path=q('#beat'), mask=q('#cover'), locator=q('#locator');
  const boundaries=[105,301,452,656,1103];
  const names=['P','AV','QRS','ST-T'];
  const words=[
    'The first clock sees the small wave as the upper chambers activate.',
    'The second sees the short segment after the P wave and before the ventricles activate.',
    'The third sees the sharp deflection as the ventricles activate.',
    'The last sees the segment and wave as the ventricles recover electrically.'
  ];
  const controls=[...document.querySelectorAll('[data-phase]')];
  const labels=[...document.querySelectorAll('.tracelegend span')];
  let phase=-1, playing=!reduce.matches, frame=0, last=0, x=reduce.matches?547:182;
  // Parameterize by horizontal time, not arc length. No phase changes
  // depend on aspect ratio, nor does the dot slow down at the R wave.
  const length=path.getTotalLength(), heights=new Float64Array(2401);
  let prior=path.getPointAtLength(0), k=0;
  for(let j=1;j<=3600;j++){
    const pt=path.getPointAtLength(length*j/3600);
    while(k<=2400&&k*.5<=pt.x){
      const r=(k*.5-prior.x)/(pt.x-prior.x||1);
      heights[k++]=prior.y+(pt.y-prior.y)*r;
    }
    prior=pt;
  }
  function describe(which){
    if(which===phase)return;
    phase=which;
    q('#tint').style.left=boundaries[phase]/12+'%';
    q('#tint').style.width=(boundaries[phase+1]-boundaries[phase])/12+'%';
    for(let i=0;i<4;i++){
      controls[i].setAttribute('aria-pressed',String(i===phase));
      labels[i].classList.toggle('marked',i===phase);
    }
    const tag=document.createElement('strong');
    tag.textContent=names[phase]+'. ';
    q('#phaseNote').replaceChildren(tag, document.createTextNode(words[phase]));
  }
  function group(px){
    return px<301?0:px<452?1:px<656?2:3;
  }
  function draw(){
    const pos=Math.round(x*2);
    locator.style.left=x/12+'%';
    locator.firstElementChild.style.top=heights[pos]/2.6+'%';
    mask.setAttribute('width',x);
    describe(group(x));
  }
  function play(now){
    if(!playing)return;
    if(last&&visible){
      x=(x+Math.min(100,now-last)*.105)%1200;
      draw();
    }
    last=now;frame=requestAnimationFrame(play);
  }
  function set(active){
    playing=active;
    q('#play').classList.toggle('still',!playing);
    q('#play span').textContent=playing?'Pause trace':'Play trace';
    cancelAnimationFrame(frame);last=0;
    if(playing)frame=requestAnimationFrame(play);
  }
  q('#play').onclick=()=>set(!playing);
  const positions=[204,375,547,930];
  function choose(i){
    set(false);x=positions[i];draw();
  }
  controls.forEach((btn,i)=>btn.onclick=()=>choose(i));
  q('.ecg').onclick=e=>{
    const rect=q('.ecg').getBoundingClientRect();
    const value=Math.max(0,Math.min(1200,1200*(e.clientX-rect.left)/rect.width));
    set(false);x=value;draw();
  };
  let visible=true;
  new IntersectionObserver(records=>{visible=records.some(r=>r.isIntersecting);last=0}).observe(q('.plate'));
  reduce.addEventListener('change',e=>{if(e.matches)set(false)});
  draw();set(playing);

  const hr=q('#hr'),chart=q('.chart');
  // Published CODE-15% effect per one standard deviation of D4.
  const result={mid:1.0102810856156739,low:.9825996309359708,high:1.038742372598443};
  const pct=value=>100*(value-Number(hr.min))/(Number(hr.max)-Number(hr.min))+'%';
  for(const [key,value] of Object.entries({...result,null:1}))chart.style.setProperty('--'+key,pct(value));
  for(let i=96;i<=106;i+=2){
    const tag=document.createElement('span');
    tag.textContent=(i/100).toFixed(2);tag.style.left=pct(i/100);
    q('.ticks').append(tag);
  }
  const presets=[...document.querySelectorAll('[data-value]')];
  function compare(){
    const value=Number(hr.value);
    chart.style.setProperty('--at',pct(value));
    q('#choice').textContent=value.toFixed(4);
    for(const b of presets)b.setAttribute('aria-pressed',String(Number(b.dataset.value)===value));
    // Match the four decimals readers can select on the slider, including its endpoints.
    const inside=value>=+result.low.toFixed(4)&&value<=+result.high.toFixed(4);
    let note;
    if(value===1){
      note='No change falls inside the interval. The test did not detect an added association. It still leaves room for small effects in either direction.';
    }else if(value===1.0495){
      note='The early estimate of a 4.95% higher hazard sits above the final interval. The held-out data give little support to a change that large.';
    }else if(value===1.0103){
      note='The final estimate is about 1% above no change. Its interval includes both a small decrease and a small increase in hazard.';
    }else{
      const diff=(Math.abs(value-1)*100).toFixed(2);
      note='A '+diff+'% '+(value<1?'lower':'higher')+' hazard falls '+(inside?'inside':'outside')+' the interval. '+
        (inside?'The study is consistent with a change of this size and with no change.':'The held-out data give little support to a change of that size under this model.');
    }
    hr.setAttribute('aria-valuetext',value.toFixed(4)+(inside?' inside':' outside')+' the confidence interval');
    q('#interpret').textContent=note;
  }
  presets.forEach(b=>b.onclick=()=>{hr.value=b.dataset.value;compare()});
  hr.oninput=compare;compare();
})();
