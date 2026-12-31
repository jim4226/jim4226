'use strict';
(() => {
  const el=id=>document.getElementById(id);
  const {labels,groups,points}=window.ATLAS;
  const body=el('scan'), ctx=body.getContext('2d',{alpha:true});
  const raw=atob(points), b=new DataView(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer);
  const xyz=new Float32Array(raw.length/2);
  for(let i=0;i<xyz.length;i++)xyz[i]=b.getUint16(2*i,true)/4-[228,150,480][i%3];
  const bounds = {};
  let start=0;
  const meshes=labels.map(([name,group,n])=>{
    const end=start+3*n;
    let x=0,y=0,z=0;
    for(let j=start;j<end;j+=3){x+=xyz[j];y+=xyz[j+1];z+=xyz[j+2]}
    const bound = bounds[group] ||= {low:[Infinity,Infinity,Infinity],high:[-Infinity,-Infinity,-Infinity]};
    for(let j=start;j<end;j++){
      const axis=j%3;
      bound.low[axis]=Math.min(bound.low[axis],xyz[j]);
      bound.high[axis]=Math.max(bound.high[axis],xyz[j]);
    }
    const mesh={name,group,start,end,x:x/n,y:y/n,z:z/n};
    start=end;return mesh;
  });
  const friendly=g=>g==='portal_vein_and_splenic_vein'?'Portal and splenic veins':
    g.charAt(0).toUpperCase()+g.slice(1).replaceAll('_',' ');
  const choose=el('choose'),parts=[...document.querySelectorAll('[data-part]')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const flat=()=>reduced.matches;
  let image,W,H,prev=0,angle=-.32,group='aorta',spinning=!flat(),splitting=false,alone=false,
      separation=0,isolation=0,dirty=true,visible=true;
  function chooseGroup(id){
    group=id;
    const [layer,rho]=groups[id];
    el('visible-label').textContent=friendly(id);
    el('selected-title').textContent=friendly(id);
    el('rho').textContent='ρ = '+(rho<0?'−':'+')+Math.abs(rho).toFixed(3);
    const plot=el('rho').closest('.measure');
    plot.style.setProperty('--base',(50+Math.min(rho,0)*50)+'%');
    plot.style.setProperty('--length',Math.abs(rho*50)+'%');
    plot.style.setProperty('--at',(50+rho*50)+'%');
    const k=meshes.filter(t=>t.group===id).length;
    const summary=Math.abs(rho)<.1?'The volume ranks show little ordering by age.':
      'Higher age tended to go with '+(rho>0?'higher':'lower')+' volume ranks for this group.';
    el('meaning').textContent=summary+' The highlight covers '+k+(k===1?' structure.':' structures.');
    for(const p of parts)p.setAttribute('aria-pressed',String(p.dataset.part===id));
    const preset=parts.some(p=>p.dataset.part===id);
    choose.value=preset?'':id;choose.dataset.active=String(!preset);
    dirty=true;
  }
  for(const name of Object.keys(groups)){
    const opt=document.createElement('option');opt.value=name;opt.textContent=friendly(name);choose.append(opt);
  }
  choose.onchange=()=>chooseGroup(choose.value);
  for(const p of parts)p.onclick=()=>chooseGroup(p.dataset.part);
  function sync(){
    el('isolate').setAttribute('aria-pressed',String(alone));
    el('explode').setAttribute('aria-pressed',String(splitting));
    el('spin').setAttribute('aria-pressed',String(spinning));
    el('spin').textContent=spinning?'Pause rotation':'Rotate';
    if(flat()){separation=+splitting;isolation=+alone}
    dirty=true;
  }
  function draw(){
    const buf=image.data;
    buf.fill(0);
    const co=Math.cos(angle),si=Math.sin(angle);
    const scale=Math.min(H/985, W/(531+178*separation))*(1-.18*separation);
    const {low,high}=bounds[group];
    const centre=high.map((v,i)=>(v+low[i])/2);
    const fit=Math.min(H*.85/(high[2]-low[2]),W*.86/Math.hypot(high[0]-low[0],high[1]-low[1]),scale*4);
    const zoom=scale+(fit-scale)*isolation;
    const strength=Math.min(1.7,Math.max(.48,scale*.78));
    // Add a bilinearly weighted point to the 4 surrounding pixels. Saturation gives the brightest edges.
    for(const pass of [false,true]){
      for(const m of meshes){
        const highlight=m.group===group;if(highlight!==pass) continue;
        const dx=(m.x*.94+Math.sign(m.x)*27)*separation;
        const dy=(m.y*.94+Math.sign(m.y)*20)*separation;
        const dz=(m.z*.18)*separation;
        const f=highlight?isolation:0, k=highlight?zoom:scale;
        const x0=dx*(1-f)-centre[0]*f, y0=dy*(1-f)-centre[1]*f, z0=dz*(1-f)-centre[2]*f;
        const alpha=highlight?495:(groups[m.group][0]==='skeleton'?116:47)*Math.pow(1-isolation,2);
        if(alpha<1)continue;
        const red=highlight?255:123, green=highlight?189:189, blue=highlight?67:250;
        for(let j=m.start;j<m.end;j+=3){
          const x=-xyz[j]-x0,y=xyz[j+1]+y0,z=xyz[j+2]+z0;
          const u=(x*co+y*si)*k+.5*W, v=H*.50-z*k, xx=Math.floor(u), yy=Math.floor(v);
          if(xx<0||yy<0||xx>=W-1||yy>=H-1)continue;
          const i=(xx+W*yy)*4,l=u-xx,b=v-yy, a=alpha*strength*(1+(y*co-x*si)*.0015);
          for(let h=0;h<4;h++){
            const q=i+(h&1)*4+(h>>1)*W*4;
            const add=a*(h&1?l:1-l)*(h>1?b:1-b);
            if(add<.8) continue;
            const val=(highlight?Math.max(0,buf[q+3]-add*.3):buf[q+3])+add;
            buf[q]=red+val*.33;buf[q+1]=green+val*.20;buf[q+2]=blue+(highlight?.07:.13)*val;buf[q+3]=val;
          }
        }
      }
    }
    ctx.putImageData(image,0,0);
  }
  function tick(t){
    const dt=Math.min(.06,(t-prev)/1000);
    if(visible&&image&&dt>1/35&&(dirty||spinning||Math.abs(isolation-(+alone))>.001||Math.abs(separation-(+splitting))>.001)){
      if(spinning)angle+=.285*dt;
      const step=flat()?1:1-Math.exp(-dt*7);
      separation+=step*(+splitting-separation);isolation+=step*(+alone-isolation);
      draw();prev=t;dirty=false;
    }
    requestAnimationFrame(tick);
  }
  new ResizeObserver(()=>{
    const box=body.getBoundingClientRect(),ratio=Math.min(1.8,900/Math.max(1,box.height),devicePixelRatio||1);
    W=body.width=Math.max(1,Math.round(box.width*ratio));H=body.height=Math.max(1,Math.round(box.height*ratio));
    image=ctx.createImageData(W,H);dirty=true;
  }).observe(body);
  new IntersectionObserver(([item])=>{visible=item.isIntersecting;dirty=true}).observe(body);
  reduced.addEventListener('change',()=>{if(flat())spinning=false;sync()});
  el('spin').onclick=()=>{spinning=!spinning;sync()};
  el('explode').onclick=()=>{splitting=!splitting;alone=false;sync()};
  el('isolate').onclick=()=>{alone=!alone;splitting=false;sync()};
  el('reset').onclick=()=>{spinning=!flat();angle=-.32;alone=splitting=false;chooseGroup('aorta');sync()};
  let drag=null;
  body.onpointerdown=e=>{body.setPointerCapture(e.pointerId);spinning=false;drag=[angle,e.clientX];sync()};
  body.onpointermove=e=>{if(!drag)return;angle=drag[0]+(e.clientX-drag[1])*.012;dirty=true};
  body.onlostpointercapture=()=>drag=null;
  body.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();spinning=false;angle+=e.key==='ArrowRight'?.18:-.18;sync()}};
  chooseGroup('aorta');sync();requestAnimationFrame(tick);
})();
