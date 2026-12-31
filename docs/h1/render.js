/* Artist's shell over measured reference joint positions. Camera and time are independent. */
(() => {
  function skeleton(clip, time, yaw) {
    const frames = clip.frames, n = frames.length;
    const f = (time % n + n) % n, start = Math.floor(f), a = frames[start], b = frames[(start+1)%n];
    const c = Math.cos(yaw), s = Math.sin(yaw), tilt = .084, points = [];
    for (let i=0; i<a.length; i+=3) {
      const x = a[i]+(b[i]-a[i])*(f-start), y = a[i+1]+(b[i+1]-a[i+1])*(f-start),
            z = a[i+2]+(b[i+2]-a[i+2])*(f-start), depth = s*x-c*y;
      points.push([c*x+s*y, -z+depth*tilt, depth]);
    }
    return points;
  }
  const mix = (a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
  // Draw local armour along the axis of each projected solid.
  function frame(ctx, clip, time, yaw, x, y, scale, ghost, ink='#141320') {
    const p = skeleton(clip,time,yaw);
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    const draw = [];
    const part = (depth,fn)=>draw.push([depth,fn]);
    const col = tone=>ghost||tone;
    function path(coords,fill,stroke=ink,w=4) {
      ctx.beginPath();ctx.moveTo(...coords[0]);
      for(let i=1;i<coords.length;i++)ctx.lineTo(...coords[i]);ctx.closePath();
      ctx.fillStyle = col(fill);ctx.fill();
      if(stroke&&!ghost){ctx.lineJoin='round';ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke()}
    }
    function circle(x,y,r,fill,stroke=false,w=4) {
      ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=col(fill);ctx.fill();
      if(stroke&&!ghost){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke()}
    }
    function line(x,y,u,v,r,tone) {
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=col(tone);
      ctx.lineWidth=r;ctx.lineCap='round';ctx.stroke();
    }
    const bone = (a,b,r,tone,shade,cap=0,offset=0)=>{
      part((a[2]+b[2])/2+offset,()=>{
        const h = Math.hypot(b[0]-a[0],b[1]-a[1]);
        ctx.save();ctx.translate(a[0],a[1]);ctx.rotate(Math.atan2(a[0]-b[0],b[1]-a[1]));
        line(0,0,0,h,r*.97,ink);
        if(h>55){
          path([[-r*.44,h*.08],[r*.54,h*.043],[r*.92,h*.21],[r*.57,h*.79],[r*.2,h*.92],[-r*.6,h*.88],[-r*.9,h*.24]],tone);
          path([[r*.45,h*.085],[r*.89,h*.22],[r*.54,h*.8],[r*.05,h*.91],[-r*.07,h*.65]],shade,null);
          line(-r*.6,h*.25,-r*.45,h*.6,3,'#fbffef');
          if (cap) {
            line(-r*.39,h*.23,r*.3,h*.23,6,ink);
            line(-r*.4,h*.28,r*.19,h*.28,6,ink);
          }
        }
        ctx.restore()
      })
    }
    function gear(a,r,accent='#f4f2fc'){
      part(a[2]+20,()=>{
        circle(a[0],a[1],r,ink);
        if(ghost)return;
        circle(a[0]-2,a[1]-3,r*.81,accent,'#534f6c',2.5);
        circle(a[0],a[1],r*.57,'#282535');
        circle(a[0],a[1],r*.31,'#928fa6',ink);
        circle(a[0],a[1],r*.14,ink);
        for(let j=0;j<6;j++){const t=j*Math.PI/3;circle(a[0]-2+Math.cos(t)*r*.7,a[1]-3+Math.sin(t)*r*.7,r*.045,ink)}
      })
    }
    const periwinkle='#a69efe', bright='#f7f9f4', purple='#6250dd', citrus='#d0ff4c';
    for(const j of [4,12]){
      const hip=p[j],knee=p[j+1],heel=p[j+4],ankle=p[j+2],toe=p[j+3],
            shoulder=p[j+5],elbow=p[j+6],wrist=p[j+7];
      bone(p[0],hip,87,'#343048','#514281',0,-15);
      bone(hip,knee,79,bright,'#a5a4bf',1);
      gear(hip,68,periwinkle);gear(knee,56,citrus);
      bone(knee,ankle,55,periwinkle,purple);
      part(ankle[2]+4,()=>{
        line(ankle[0],ankle[1],heel[0],heel[1],48,ink);
        line(heel[0],heel[1],toe[0],toe[1],39,ink);
        line(heel[0],heel[1]-9,toe[0],toe[1]-9,24,periwinkle);
        for(let k=1;k<=4;k++){const u=mix(heel,toe,k*.16);line(u[0],u[1]-5,u[0]-4,u[1]-17,4,ink)}
      });
      gear(ankle,40,bright);
      bone(p[1],shoulder,69,'#686285',ink);
      bone(shoulder,elbow,53,periwinkle,purple,1);gear(shoulder,67,bright);gear(elbow,43,bright);
      bone(elbow,wrist,44,bright,'#8984a4');
      part(wrist[2]+34,()=>{circle(wrist[0],wrist[1],34,ink);circle(wrist[0],wrist[1],18,citrus);})
    }
    const [base,shoulder,head,nose] = p;
    part(base[2]-4,()=>{
      line(...base.slice(0,2),...shoulder.slice(0,2),150,ink);
      const h=Math.hypot(base[0]-shoulder[0],base[1]-shoulder[1]);
      ctx.save();ctx.translate(shoulder[0],shoulder[1]);
      ctx.rotate(Math.atan2(shoulder[0]-base[0],base[1]-shoulder[1]));
      const w=110+55*Math.abs(Math.sin(yaw));
      path([[-w+26,-62],[w-25,-62],[w,29],[.65*w,h*.66],[27,h*.8],[-w*.62,h*.75],[-w,h*.2]],bright);
      path([[-w+20,-38],[w*.25,-53],[w*.1,h*.55],[-w*.65,h*.66],[-w,h*.18]],periwinkle,null);
      path([[-w*.79,h*.07],[w*.23,h*.04],[w*.11,h*.39],[-w*.77,h*.41]],ink,ink);
      if(!ghost){
        ctx.font='bold italic 56px Arial';ctx.fillStyle=citrus;ctx.fillText('01',-w*.66,h*.29);
        for(let i=0;i<3;i++)line(w*.35,h*.22+i*15,w*.68,h*.2+i*15,8,ink)
      }
      line(-w*.5,h*.7,-w*.1,h*.7,7,ink);
      ctx.restore();
    });
    part(head[2]+36,()=>{
      line(shoulder[0],shoulder[1],head[0],head[1],78,ink);
      const facing=Math.sign(nose[0]-head[0])||1;
      ctx.save();ctx.translate(head[0],head[1]);ctx.scale(facing,1);
      ctx.rotate(Math.atan2(nose[1]-head[1],Math.max(69,Math.abs(nose[0]-head[0]))));
      path([[-86,-33],[-36,-81],[53,-77],[100,-34],[81,33],[40,71],[-73,55]],bright);
      path([[-79,-17],[-37,-28],[-25,35],[55,52],[33,68],[-66,54]],periwinkle,null);
      path([[-25,-29],[97,-35],[88,11],[3,23]],ink);
      line(28,-7,78,-12,9,citrus);circle(-55,1,27,ink);circle(-55,1,16,purple);
      ctx.restore();
    });
    for(const [,paint] of draw.sort((a,b)=>a[0]-b[0]))paint();
    ctx.restore();
  }
  window.walkFrame=frame;
})();
