/* Virtual dial for the gait replay. Source, mesh attribution and renderer in
   ../../research/flexion. Match instrument.py at the 1280 x 1008 render size. */
'use strict';
const KneeGauge = (() => {
  const dir = new URL('./',document.currentScript.src);
  const rad = Math.PI / 180, az = -31 * rad, el = -8 * rad, unit = 1280/3.94;
  let textures;
  function load(width) {
    if (!textures) {
      textures = Promise.all(['flexion.webp', width < 520 ? 'knee-small.webp' : 'knee-poses.webp']
        .map(name => new Promise((resolve,reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error(name+' unavailable'));
          img.src = new URL(name,dir).href;
        }))).catch(e => { textures=undefined; throw e; });
    }
    return textures;
  }
  function point(degrees, radius) {
    const a=(222 - 1.42 * degrees) * rad;
    const x=radius*Math.cos(a), y=radius*Math.sin(a), z=-.374;
    const u=x*Math.cos(az)-z*Math.sin(az);
    const v=-x*Math.sin(az)*Math.sin(el)+y*Math.cos(el)-z*Math.cos(az)*Math.sin(el);
    return [640+(u-.23)*unit,504-(v+.063)*unit];
  }
  function index(c, value, radius, color) {
    c.beginPath();
    c.moveTo(...point(0,radius));
    const steps=Math.ceil(Math.abs(value));
    for(let k=1;k<=steps;k++) c.lineTo(...point(k*value/steps,radius));
    c.lineWidth=7;
    c.strokeStyle=color;
    c.stroke();
    c.beginPath();
    c.moveTo(...point(value,radius-.055));
    c.lineTo(...point(value,radius+.07));
    c.strokeStyle='#102027';
    c.lineWidth=21;
    c.stroke();
    c.strokeStyle=color;
    c.lineWidth=10;
    c.stroke();
    c.beginPath(); c.arc(...point(value,radius),11,0,Math.PI*2);
    c.fillStyle=color; c.fill();
  }
  function draw({c,w,h}, [still,sheet], ref, fused, camera, lost, enabled) {
    c.clearRect(0,0,w,h);
    c.save();
    const tiny=w<420, labels=Math.max(92,Math.min(160,.26*w));
    const sz=Math.min((w-labels)/940,(h-(tiny?40:36))/952);
    const x=(w-labels-802*sz)/2-74*sz, y=(h-1008*sz)/2-(tiny?6:3);
    c.save();
    c.translate(x,y);
    c.scale(sz,sz);c.lineCap='round'; c.imageSmoothingQuality='high';
    c.drawImage(still,0,0,1280,1008);
    const frame=Math.round(ref);
    const dx=sheet.naturalWidth/8,dy=sheet.naturalHeight/8;
    c.clearRect(192,384,736,624);
    c.drawImage(sheet,(frame%8)*dx+2,Math.floor(frame/8)*dy+2,dx-4,dy-4,192,384,736,624);
    if(enabled.cam && Number.isFinite(camera)) index(c,camera,1.152,'#ffac68');
    if(enabled.fused) index(c,fused,.897,'#d0ff49');
    c.restore();
    const fs=Math.max(10,Math.min(14,w/46));
    const tx=w-(tiny?14:24);
    const line=Math.max(49,Math.min(h/4.9,14+fs*5));
    const vals=[
      ['REFERENCE',ref,'#edfbff',enabled.truth],
      ['FUSED',fused,'#d0ff49',enabled.fused],
      [lost?'LAST FRAME':'CAMERA',camera,'#ffac68',enabled.cam],
    ];
    c.textAlign='right';
    vals.forEach(([title,value,color,shown],k)=>{
      const sy=h/2+(k-1)*line-fs*1.15;
      c.fillStyle=shown ? color : '#91abb3';
      c.font='bold '+fs+'px Consolas,monospace';
      c.fillText(title,tx,sy);
      c.font='bold '+(fs*2.4)+'px Consolas,monospace';
      c.fillText(shown && Number.isFinite(value) ? value.toFixed(1)+'°' : '–',tx,sy+fs*2.97);
    });
    c.restore();
  }
  return { load,draw };
})();
