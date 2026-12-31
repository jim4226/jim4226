/* Limb pose uses the source's sagittal hip, knee and ankle in degrees.
   Upper body, relative segment lengths and track are illustrative. */
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const {dt,size,start,end,rad,curve}=Tracking;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const data = [Tracking.simulate(false),Tracking.simulate(true)];
  let instrument=false, plates, viewRequest=0;
  const viewer=el('walker').closest('.viewer');
  const bodyLabel=el('walker').getAttribute('aria-label');
  let cut = false, series=data[0], zoom=false, running=!motion.matches;
  let position=4155, speed=.5, animation=0, clock=0, sequence=false;
  let enabled={truth:true,fused:true,cam:true}, panel, graph, graphRange;
  const aqua='#80dfee', lime='#d0ff49', ash='#e5f6f9', orange='#ffac68';
  const mono='Consolas,"Liberation Mono",monospace', tau=Math.PI*2;
  const num = (v,p=1) => Number(v).toFixed(p);
  const clamp=(v,a,b) => Math.max(a,Math.min(b,v));
  const shifted=(p,x,y)=>[p[0]+x,p[1]+y];
  const limb=(p,a,length)=>shifted(p,length*Math.sin(rad*a),length*Math.cos(rad*a));
  const dot=(c,p,r,col,line=0) => {
    c.beginPath(); c.arc(...p,r,0,tau);
    if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke()}
    else{c.fillStyle=col;c.fill()}
  };
  function stroke(c,nodes,color,width=1,dash=[]) {
    c.beginPath();
    for(const [i,p] of nodes.entries())i?c.lineTo(...p):c.moveTo(...p);
    c.lineWidth=width;c.strokeStyle=color;c.setLineDash(dash);c.stroke();
    if(dash.length)c.setLineDash([]);
  }
  function field(name) {
    const can=el(name), box=can.getBoundingClientRect();
    const dpr=Math.min(devicePixelRatio || 1,2),c=can.getContext('2d');
    can.width=Math.round(box.width*dpr);can.height=Math.round(box.height*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);
    return {c,w:box.width,h:box.height};
  }
  function geometry(t,kneeChange) {
    const phase=.95*t%1,other=(phase+.5)%1;
    function leg(p,knee=curve(WALK.knee,p)) {
      const hip=curve(WALK.hip,p)-8;
      const shin=hip-knee, foot=shin+curve(WALK.ankle,p);
      const top=[0,0],joint=limb(top,hip,43),ankle=limb(joint,shin,43);
      const base=limb(ankle,foot,7);
      const toe=limb(base,foot+90,17),heel=limb(base,foot-90,6);
      return {top,joint,ankle,toe,heel,hip,knee,foot,shin,max:Math.max(heel[1],toe[1])};
    }
    const near=leg(phase,kneeChange),far=leg(other),ref=leg(phase);
    const arm=21*Math.cos(tau*phase)-3*Math.sin(2*tau*phase);
    const shoulder=[6+1.3*Math.sin(tau*phase),-51],neck=shifted(shoulder,1,-6);
    const front=[shoulder,limb(shoulder,-arm-7,29)],back=[shoulder,limb(shoulder,arm-7,29)];
    front.push(limb(front[1],-arm+20,28));
    back.push(limb(back[1],arm+20,28));
    return {phase,near,far,ref,shoulder,neck,front,back,drop:Math.max(ref.max,far.max)};
  }
  function shell(c,a,b,radii,color,edge,detail) {
    // A tapered hollow mesh around the segment, using a transverse section at
    // each sample. No tracking values are inferred from this cosmetic mesh.
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    c.save();c.translate(...a);c.rotate(-Math.atan2(dx,dy));
    const sections=radii.map((r,i)=>[r,i/(radii.length-1)*len]);
    const points=sections.map(([r,y])=>[r,y]).concat(sections.slice().reverse().map(([r,y])=>[-r,y]));
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    const max=Math.max(...radii),grad=c.createLinearGradient(-max,0,max,0);
    grad.addColorStop(0,color+'80');grad.addColorStop(.24,color+'36');grad.addColorStop(.55,color+'1a');grad.addColorStop(1,color+'65');
    c.fillStyle=grad;c.fill();c.lineWidth=.45;c.strokeStyle=color+'bc';c.stroke();
    if(detail){
      for(let i=0;i<radii.length-1;i++){
        const [r0,y0]=sections[i], [r1,y1]=sections[i+1];
        for(let j=0;j<3;j++){
          const f=j/3,r=r0+(r1-r0)*f,y=y0+(y1-y0)*f;
          c.beginPath();c.ellipse(0,y,r,r*.22,0,0,tau);
          c.lineWidth=.22;c.strokeStyle=color+'64';c.stroke();
        }
      }
      for(let x=-.7;x<1;x+=.35)stroke(c,sections.map(([r,y])=>[r*x,y]),color+'55',.18);
    }
    stroke(c,[[0,0],[0,len]],edge,detail?.72:.5);
    c.restore();
  }
  function frame(c,p,ghost=0) {
    const {near:n,far:f,front,back,neck,shoulder}=p;
    const hand=(a)=>limb(a[2],12,8);
    if(ghost){
      c.save(); c.globalAlpha=ghost;
      stroke(c,[f.toe,f.ankle,f.joint,f.top,shoulder,neck],aqua,.62);
      stroke(c,[n.top,n.joint,n.ankle,n.toe],lime,.95);
      stroke(c,front,aqua,.5);stroke(c,back,aqua,.5);
      dot(c,shifted(neck,3,-10),9,aqua,.5);
      for(const v of [n.top,n.joint,n.ankle])dot(c,v,1,lime);
      c.restore(); return;
    }
    function joint(v,color,r=2.15){
      dot(c,v,r+1,'#06212b');dot(c,v,r,color,.43);dot(c,v,r*.45,color);
    }
    function arm(a,d){
      const co=d?'#80e1ec':'#3991ae';
      shell(c,a[0],a[1],[3,4.8,4.8,4.2,3.3,2.9],co,co,d);
      shell(c,a[1],a[2],[3,3.7,3.4,2.5,1.9],co,co,d);
      shell(c,a[2],hand(a),[1.8,2.9,2.4,.9],co,co,false);
      [a[1],a[2]].forEach(v=>joint(v,co,1.35));
    }
    function drawLeg(l,d){
      const co=d?lime:'#5aa6c2';
      shell(c,l.top,l.joint,[6.8,8.1,7.8,7.1,5.7,4.8,4.1],co,co,d);
      shell(c,l.joint,l.ankle,[3.9,5.3,5.7,5.1,4,3.1,2.65,2.1],co,co,d);
      const ball=limb(l.toe,l.foot-90,5),front=limb(l.toe,l.foot+180,3);
      const rear=limb(l.heel,l.foot+180,5);
      stroke(c,[l.ankle,rear,l.heel,l.toe,front,limb(ball,l.foot+180,4.3),l.ankle],co,.6);
      c.fillStyle=co+'35';c.fill();
      stroke(c,[l.ankle,l.toe],co,.6);
      [l.joint,l.ankle].forEach(v=>joint(v,co,d?2.5:1.8));
    }
    arm(back,false);drawLeg(f,false);
    shell(c,n.top,shoulder,[7.9,10.7,9.8,9,10.7,12,12.5,12,9.7],aqua,'#9fdce7',true);
    shell(c,shoulder,shifted(neck,1,-7),[6.5,5,4.5,5],aqua,aqua,false);
    // Side profile and contour lines of a head.
    c.save();c.translate(...neck);
    c.beginPath();
    c.moveTo(-3,-3);c.bezierCurveTo(-8,-9,-8,-18,0,-21);
    c.bezierCurveTo(7,-23,14,-19,13,-11);c.lineTo(15,-8);
    c.lineTo(13,-7.2);c.lineTo(12,-3);c.lineTo(10,-1);c.lineTo(5,-2);
    c.closePath();c.fillStyle='#60c6da42';c.fill();c.strokeStyle='#91e5f3';c.lineWidth=.54;c.stroke();
    c.clip();
    for(let j=-22;j<0;j+=2.3)stroke(c,[[-10,j],[1,j+1],[15,j-1]],'#9beefa91',.23);
    for(let i=-8;i<=17;i+=3.5)stroke(c,[[i,-22],[i-1.6,-13],[i+1,1]],'#9beefa74',.18);
    c.restore();
    drawLeg(n,true);arm(front,true);
    joint(n.top,ash,2.8);joint(shoulder,aqua,2.25);
  }
  function label(c,point,where,txt,color,align,sz) {
    const left=align==='left',end=shifted(where,left?sz*7.7:-sz*7.7,-4);
    stroke(c,[point,[(end[0]+point[0])/2,end[1]],end],color+'88',1);
    dot(c,point,2,color);
    c.textAlign=align;c.textBaseline='alphabetic';
    c.font='bold '+sz+'px '+mono;c.fillStyle=color;
    c.fillText(txt[0],...where);
    c.fillStyle=color;c.font='bold '+Math.round(sz*2.1)+'px '+mono;
    c.fillText(txt[1],where[0],where[1]+sz*2.4);
  }
  function scene(i) {
    const {w,h,c}=panel,t=i*dt, n=series.fused[i], last=series.last[i];
    const observation=series.pose[last], ref=series.truth[i];
    const rig=geometry(t,n), leg=rig.near, pose=geometry(t,observation).near;
    const missing=i-last>=7;
    el('sensor').textContent=missing?'Camera gap':'Camera online';
    el('path-light').classList.toggle('lost',missing);
    el('phase').textContent=(rig.phase<.62?'Stance':'Swing')+' / '+Math.floor(rig.phase*100)+'%';
    if(instrument){
      KneeGauge.draw(panel,plates,ref,n,last<0 ? null : observation,missing,enabled);
      return;
    }
    const scale=zoom?Math.min(h/100,w/135):Math.min(h/211,w/196);
    const X=w*(zoom?.49:.465);
    const floorY=h-(w<520?37:49),Y=zoom?h*.51-leg.joint[1]*scale:floorY-rig.drop*scale;
    const screen=p=>[X+p[0]*scale,Y+p[1]*scale];
    const font=clamp(w/54,10,13);
    c.clearRect(0,0,w,h);c.save();
    c.lineCap='round';c.lineJoin='round';
    if(!zoom) {
      // Perspective lines move with the synthetic stride.
      const horizon=floorY-24;
      for(let x=-w;x<2*w;x+=w/12) {
        const g=x-((t*87*scale)%(w/12));
        stroke(c,[[.42*w+(g-.42*w)*.29,horizon],[g,h]],'#578ea645',.7);
      }
      for(let a=0;a<=1;a+=.1){
        const y=horizon+(h-horizon)*a*a;
        stroke(c,[[0,y],[w,y]],'#578ea645',.7);
      }
      stroke(c,[[w*.03,floorY],[w*.97,floorY]],'#80dfee66',1);
      const trailCount=w<450?3:5;
      for(let j=trailCount;j>0;j--){
        const delta=j*.046,before=t-delta;
        if(before<0)continue;
        const g=geometry(before);
        c.save();c.translate(X-delta*scale*164,floorY-g.drop*scale);
        c.scale(scale,scale);
        frame(c,g,.22*(1-j/(trailCount+1))); c.restore();
      }
    }
    // The visible trail is the ankle path over the last 430 ms.
    const trail=[];
    for(let j=i;j>=Math.max(i-86,0);j-=2) {
      const g=geometry(j*dt,series.fused[j]);
      const v=zoom?screen(g.near.ankle):[X+(g.near.ankle[0]-(i-j)*dt*114)*scale,floorY+(g.near.ankle[1]-g.drop)*scale];
      if(trail.length)stroke(c,[trail[trail.length-1],v],'rgba(197,255,88,'+(.43*(1-(i-j)/87))+')',1.3);
      trail.push(v);
    }
    c.save();c.translate(X,Y);c.scale(scale,scale);frame(c,rig);
    const p=leg.joint,ray=limb(p,leg.hip,24);
    stroke(c,[p,ray],ash+'a9',.48,[1.4,1.5]);
    c.beginPath();c.moveTo(...p);c.arc(...p,17,Math.PI/2-leg.hip*rad,Math.PI/2-leg.shin*rad);
    c.closePath();c.fillStyle='#d1ff4f32';c.fill();
    c.beginPath();c.arc(...p,17,Math.PI/2-leg.hip*rad,Math.PI/2-leg.shin*rad);
    c.lineWidth=.88;c.strokeStyle=lime;c.stroke();
    if(enabled.cam && last>=0){
      stroke(c,[p,pose.ankle,pose.toe],orange,1,[2,2]);
      dot(c,pose.ankle,1.65,orange,1);
    }
    if(enabled.truth)stroke(c,[p,rig.ref.ankle],ash,.6,[1.2,1.6]);
    dot(c,p,5.7,lime,.42);
    c.restore();
    // Tracking markers and distinct callouts.
    const knee=screen(p),sk=screen(pose.ankle);
    const alias=cut&&i>=start&&i<end?'LAST ANGLE':'CAMERA';
    const labelY=zoom?h*.27:h*.52;
    if(enabled.cam&&last>=0){
      const left=[w*.055,labelY];
      let where=[Math.min(sk[0],knee[0]),Math.min(h-43,sk[1])];
      if(zoom)where=screen(limb(p,pose.shin,14));
      label(c,where,left,[alias,num(observation)+'°'],orange,'left',font);
    }
    // Draw callout text over its thin leader's outer margin.
    label(c,knee,[w*.95,zoom?h*.24:h*.39],['FUSED',num(n)+'°'],lime,'right',font);
    if(!zoom){
      c.textAlign='right'; c.fillStyle='#a8c7d3'; c.font=font+'px '+mono;
      c.fillText('REF '+num(ref)+'°',w*.95,h*.39+font*4.4);
    }
    c.restore();
  }
  function chart(i){
    const {w,h,c}=graph, left=33,right=w-16,bottom=h-26,top=8;
    const span=w<570?386:780;
    const first=clamp(i-span*.5,0,size-1-span),final=first+span;
    const x=j=>left+(j-first)/span*(right-left),y=deg=>bottom-(deg+7)/78*(bottom-top);
    graphRange={first,span,left,right};
    c.clearRect(0,0,w,h);c.save();
    c.font='11px '+mono; c.textBaseline='middle';
    for(let d=0;d<=60;d+=20){
      stroke(c,[[left,y(d)],[right,y(d)]],'#86c9dd35',.8);
      c.fillStyle='#adc5ce';c.textAlign='right';c.fillText(d+'°',left-8,y(d));
    }
    for(let j=Math.ceil(first/100)*100;j<=final;j+=100){
      stroke(c,[[x(j),top],[x(j),bottom]],'#86c9dd31',.8);
      c.fillStyle='#adc5ce';
      c.textAlign=x(j)>w-22?'right':'center';
      c.fillText((j*dt).toFixed(1)+' s',x(j),bottom+15);
    }
    c.beginPath();c.rect(left,0,right-left,bottom+1);c.clip();
    if(cut&&final>start&&first<end) {
      c.fillStyle='#ff95491c'; c.fillRect(x(start),top,x(end)-x(start),bottom-top);
      for(const j of [start,end])stroke(c,[[x(j),top],[x(j),bottom]],orange+'99',.85,[2,3]);
    }
    for(const line of ['fused','truth']){
      if(!enabled[line])continue;
      const nodes=[];
      for(let j=Math.floor(first);j<=Math.ceil(final);j++)nodes.push([x(j),y(series[line][j])]);
      if(line==='fused'){
        stroke(c,nodes,lime+'20',7);
        stroke(c,nodes,lime,3);
      }else stroke(c,nodes,ash,1.2,[4,5]);
    }
    if(enabled.cam){
      for(let j=Math.ceil(first/7)*7;j<final;j+=7){
        if(Number.isFinite(series.pose[j]))dot(c,[x(j),y(series.pose[j])],w<600?2.05:2.55,orange);
      }
    }
    stroke(c,[[x(i),0],[x(i),bottom]],ash,1.2);
    const on=enabled.fused?'fused':enabled.truth?'truth':'pose';
    if(on!=='pose'){
      const point=[x(i),y(series[on][i])];dot(c,point,6,'#071822');dot(c,point,4,on==='truth'?ash:lime);
    }
    c.restore();
  }
  function metrics() {
    for (const [k,v] of Object.entries(series.scores)) {
      el('num'+k).textContent=v.n.toLocaleString('en-US');
      el('err'+k).textContent=num(v.rmse,2)+'°';
    }
    el('caption').textContent='Calculated in this browser · '+(cut?'with the added half-second gap':'original walk');
    el('source').textContent=cut?'Added gap · 20.54 to 21.04 s':'Original walk';
  }
  function paint(){
    const i=Math.floor(position);
    scene(i);chart(i);
    const t=num(i*dt,3)+' s';
    el('time').textContent=t;el('scrub').value=i;
    el('scrub').setAttribute('aria-valuetext',t+' · fused '+num(series.fused[i])+' degrees · reference '+num(series.truth[i])+' degrees'+
      (series.last[i] >= 0 ? ' · last camera '+num(series.pose[series.last[i]])+' degrees' : ''));
    el('scrub').style.setProperty('--x',i*100/(size-1)+'%');
    el('state').textContent='Last camera frame '+((i-series.last[i])*5)+' ms ago · Fused error '+num(Math.abs(series.fused[i]-series.truth[i]),2)+'°';
  }
  function updatePlayback(){
    el('play').classList.toggle('paused',!running);
    el('play').setAttribute('aria-label',running?'Pause playback':'Play walk');
    el('play').title=el('play').getAttribute('aria-label');
    if(animation)cancelAnimationFrame(animation);
    clock=0;animation=running?requestAnimationFrame(animate):0;
  }
  let visible=true;
  function animate(now){
    if(!running)return;
    if(visible&&clock){
      position+=Math.min(85,now-clock)*(sequence?.22:speed)/5;
      if(sequence && position>=4155){
        position=4155; sequence=false; running=false;
        el('hint').textContent='The camera missed peak flexion. Press play to see it return.';
        updatePlayback(); paint();return;
      }
      if(position>=size)position%=size;
      paint();
    }
    clock=now; animation=requestAnimationFrame(animate);
  }
  const interaction=()=>{
    if(cut)el('hint').textContent='The extra gap runs from 20.54 to 21.04 s.';
    sequence=false;
  };
  function stopAt(i){interaction();running=false;position=clamp(i,0,size-1);updatePlayback();paint()}
  el('play').onclick=()=>{interaction();running=!running;if(running&&position>=size-1)position=0;updatePlayback();paint()};
  el('speed').onchange=()=>{interaction();speed=+el('speed').value};
  el('reset').onclick=()=>stopAt(0);
  el('scrub').oninput=e=>stopAt(+e.target.value);
  el('scrub').addEventListener('pointerdown',()=>{interaction();running=false; updatePlayback()});
  const views = [...document.querySelectorAll('button[data-view]')];
  for (const btn of views) btn.onclick=async()=>{
    const key=++viewRequest, gauge=btn.id==='gauge';
    const status=el('gauge-message');
    status.textContent='';
    if(gauge && !plates) {
      status.textContent='Loading instrument…';
      try { plates=await KneeGauge.load(panel.w); }
      catch {
        if(key===viewRequest)status.textContent='Gauge unavailable. Try again or switch views.';
        return;
      }
      if(key!==viewRequest)return;
      status.textContent='';
    }
    for(const control of views)control.setAttribute('aria-pressed',String(control===btn));
    instrument=gauge;zoom=btn.id==='zoom';
    viewer.classList.toggle('with-gauge',instrument);
    el('walker').setAttribute('aria-label',gauge?
      'Virtual knee gauge. Bones follow the reference. The inner pointer shows the estimate and the outer pointer shows the last camera reading.':bodyLabel);
    paint();
  };
  el('cut').onclick=()=>{
    cut=!cut;series=data[+cut];
    el('cut').setAttribute('aria-pressed',String(cut));
    el('cut').querySelector('span').textContent=cut?'Restore camera':'Cut video for 0.5 s';
    if(cut){
      sequence=running=!motion.matches;
      position=sequence?4060:4155;
      el('hint').textContent=sequence?'Watch the orange camera reading as the video cuts out.':'Paused near peak flexion. Press play to see the camera return.';
      enabled.cam=enabled.fused=true;showLines();
    }else{
      sequence=false;running=false;
      el('hint').textContent='Camera restored. Compare the same instant.';
    }
    metrics();paint();updatePlayback();
    if(cut && matchMedia('(max-width: 565px)').matches && el('plot').getBoundingClientRect().bottom>innerHeight) {
      el('cut').scrollIntoView({block:'start',behavior:'instant'});
    }
  };
  const lineButtons=[...document.querySelectorAll('[data-line]')];
  function showLines(){
    for(const btn of lineButtons)btn.setAttribute('aria-pressed',String(enabled[btn.dataset.line]));
  }
  for(const btn of lineButtons)btn.onclick=()=>{
    const key=btn.dataset.line; enabled[key]=!enabled[key];
    if(!Object.values(enabled).some(Boolean))enabled[key]=true;
    showLines();paint();
  };
  let dragging=null;
  function atX(e){
    const x=e.clientX-el('plot').getBoundingClientRect().left;
    const {left,right,first,span}=dragging;
    stopAt(Math.round(first+span*clamp((x-left)/(right-left),0,1)));
  }
  el('plot').onpointerdown=e=>{
    if(!e.isPrimary)return;
    el('plot').setPointerCapture(e.pointerId);
    dragging={...graphRange};atX(e);
  };
  el('plot').onpointermove=e=>{if(dragging&&e.isPrimary)atX(e)};
  el('plot').onlostpointercapture=()=>{dragging=null};
  motion.addEventListener('change',e=>{if(e.matches)stopAt(position)});
  function sizePlots(){panel=field('walker');graph=field('plot');paint()}
  sizePlots();metrics();updatePlayback();
  if(new URLSearchParams(location.search).get('view')==='gauge')el('gauge').click();
  const observer=new ResizeObserver(sizePlots);
  observer.observe(el('walker'));observer.observe(el('plot'));
  new IntersectionObserver(entries=>{
    visible=entries.some(e=>e.isIntersecting);
    if(!visible)clock=0;
  }).observe(document.querySelector('.stage'));
})();
