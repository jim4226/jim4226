'use strict';
(() => {
  const {scores,clips,hz}=window.H1_DATA;
  const by=id=>document.getElementById(id);
  const rate=p=>(p*100).toFixed(1)+'%';
  const averages=(rows)=>[1,2].map(i=>rows.reduce((a,x)=>a+x[i],0)/rows.length);
  const [a,b]=averages(scores);
  by('a').textContent=rate(a);by('b').textContent=rate(b);
  const minus=id=>{
    const pair=averages(scores.filter(x=>x[0]!==id));return 100*(pair[1]-pair[0]);
  };
  const gaps=scores.map(x=>minus(x[0]));
  by('range').textContent=Math.min(...gaps).toFixed(1)+' and '+Math.max(...gaps).toFixed(1);
  function select([id,one,many]){
    for(const el of by('rows').children)el.setAttribute('aria-pressed',String(+el.dataset.id===id));
    by('tag').textContent='Walker '+id+' · completion';
    by('delta').textContent=rate(one)+' with one training subject, '+rate(many)+' with 33.';
    by('leave').textContent='Without this walker the average gap would be '+minus(id).toFixed(1)+' percentage points. Across all 12 it was '+((b-a)*100).toFixed(1)+'.';
  }
  for(const row of scores){
    const [id,one,many]=row,btn=document.createElement('button');
    btn.className='row';btn.dataset.id=id;
    btn.setAttribute('aria-label','Leave out walker '+id+', '+rate(one)+' versus '+rate(many));
    btn.innerHTML='<span>'+id+'</span><span class="rack" data-values="'+Math.round(one*100)+' → '+Math.round(many*100)+'%"><i style="--l:'+one*100+'%;--r:'+many*100+'%"></i></span>';
    btn.onclick=()=>select(row);by('rows').append(btn);
  }
  select(scores.find(x=>x[0]===104));
  const canvas=by('track'),ctx=canvas.getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let width,height,active=0,at=0,spin=-.54,playing=!reduce.matches,speed=1,dirty=true,visible=true;
  const slider=by('time'), buttons=by('pick');
  clips.forEach((clip,i)=>{
    const btn=document.createElement('button');
    btn.textContent=clip.label;btn.addEventListener('click',()=>setClip(i));buttons.append(btn);
  });
  function setClip(i){
    active=i;at=0;slider.max=clips[i].frames.length-1;dirty=true;
    by('jersey').textContent=clips[i].walker;
    [...buttons.children].forEach((e,j)=>e.setAttribute('aria-pressed',String(i===j)));
  }
  function play(v){
    playing=v;by('play').textContent=playing?'Ⅱ':'▶';
    by('play').setAttribute('aria-label',playing?'Pause motion':'Play motion');dirty=true;
  }
  by('play').onclick=()=>play(!playing);
  slider.oninput=()=>{play(false);at=+slider.value};
  by('rate').onclick=()=>{speed=speed===1?.5:speed===.5?.25:1;by('rate').textContent=speed+'×';by('rate').setAttribute('aria-label',speed+'× playback speed');dirty=true};
  by('angle').onclick=()=>{spin=spin===0?1.57:spin===1.57?-.54:0;syncCamera();};
  const syncCamera=()=>{
    by('angle').textContent=(spin===0?'Front':spin===1.57?'Oblique':'Side');
    by('angle').setAttribute('aria-label','Switch to '+by('angle').textContent.toLowerCase()+' view');
    dirty=true;
  };
  let start=null;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=[e.clientX,spin]};
  canvas.onpointermove=e=>{if(start){spin=start[1]+(e.clientX-start[0])*5/width;syncCamera()}};
  canvas.onlostpointercapture=()=>{start=null};
  reduce.addEventListener('change',()=>{if(reduce.matches)play(false)});
  new ResizeObserver(()=>{
    const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
    width=r.width;height=r.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true}).observe(canvas);
  function render(){
    const scale=Math.min(height/1940,width/1780),x=width*.57,y=height*.943,clip=clips[active];
    ctx.clearRect(0,0,width,height);
    ctx.save();
    ctx.translate(x,y);
    ctx.fillStyle='#12152120';ctx.beginPath();ctx.ellipse(0,0,scale*652,scale*65,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#21283766';ctx.lineWidth=1;
    for(let i=-4;i<4;i++){ctx.beginPath();ctx.moveTo(-width*.47,i*13+2);ctx.lineTo(width*.58,i*13+2);ctx.stroke()}
    ctx.restore();
    const yaw=spin+(playing?.024*Math.sin(at*2*Math.PI/clip.frames.length):0);
    for(let j=3;j>=1;j--){
      ctx.save();ctx.globalAlpha=.058*(4-j);
      window.walkFrame(ctx,clip,at-j*6,yaw,x-j*scale*372,y-1,scale,'#28144c');ctx.restore();
    }
    window.walkFrame(ctx,clip,at,yaw,x,y,scale);
    by('frame').textContent='#'+clip.walker+' · '+(at/hz).toFixed(2)+' s';
    slider.value=Math.min(+slider.max,at);
  }
  let last=0;
  function tick(now){
    if(width&&visible&&(dirty||playing)){
      if(playing)at=(at+Math.min((now-last)/1000,.045)*hz*speed)%clips[active].frames.length;
      render();dirty=false;
    }
    last=now;requestAnimationFrame(tick);
  }
  setClip(0);play(playing);syncCamera();requestAnimationFrame(tick);
})();
