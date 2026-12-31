(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const many = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join("");
  const gradient = (id, colors, attrs = '') => '<linearGradient id="'+id+'" '+attrs+'>' +
    colors.map((c,i) => '<stop offset="'+(100*i/(colors.length-1))+'%" stop-color="'+c+'"/>').join('') + '</linearGradient>';
  const table = '<rect x="-499" y="-294" width="998" height="588" rx="30"/>';
  const map = "matrix(.93 -.355 .66 .58 0 0)";
  const shellA = "M-118 -31Q-118 -74 -76 -74H76Q118 -74 118 -31V32Q118 74 76 74H-76Q-118 74 -118 32Z";
  const shellB = "M-118 -54L-98 -74H98L118 -54V54L98 74H-98L-118 54Z";
  const defs = `<defs>
    ${gradient("plate",["#21322d","#2a3934","#1c2926"],'x2=".2" y2="1"')}
    ${gradient("topA",["#f5f7ec","#deded3","#c0c5be"],'x2=".2" y2="1"')}
    ${gradient("topB",["#eaff92","#d4fc38","#b2d41c"],'x2=".25" y2="1"')}
    ${gradient("wallA",["#737f78","#ced2c9","#bcbfb2","#adb5ad","#6a726b","#505953"])}
    ${gradient("wallB",["#7e941b","#b6d924","#a4bf18","#8fa518","#546412","#364607"])}
    ${gradient("edge",["#f3f6ea","#a9aba6","#555a54","#c5cbc0","#71847a"])}
    ${gradient("metal",["#788582","#26312e","#c2c7bc","#4f5655"],'x1="0" x2="1" y2="1"')}
    ${gradient("dark",["#101918","#182520","#23342c","#121c18","#090d0e"])}
    ${gradient("laser",["#b2ff7100","#bdfd7390","#dfef6b00"],'x1="0" y1="0" x2="0" y2="1"')}
    <path id="A" d="${shellA}"/>
    <path id="B" d="${shellB}"/>
    <g id="plateShape">${table}</g>
    <g id="screw"><circle r="6" fill="#000" opacity=".45"/><circle r="4.8" fill="url(#metal)"/><path d="M-3 0H3M0 -3V3" stroke-width="1.6" stroke="#17221d" transform="rotate(-23)"/></g>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 32V0H32" stroke="#9daea8" stroke-opacity=".44" fill="none" stroke-width=".8"/></pattern>
    <pattern id="dots" width="96" height="96" patternUnits="userSpaceOnUse"><path d="M0 5V0H5 M0 91V96H5 M91 0H96V5 M91 96H96V91" stroke="#d4e6df" stroke-opacity=".44" stroke-width="1.5" fill="none"/></pattern>
    <filter id="blur" x="-30%" y="-70%" width="170%" height="240%"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="fine" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch"/></filter>
    <clipPath id="plateClip">${table}</clipPath>
    <mask id="fade"><rect width="800" height="550" fill="url(#fadeStops)"/></mask>
    ${gradient("fadeStops",["#141414","#fff","#fff","#fff","#3f3f3f"],'x2="0" y2="1"')}
  </defs>`;
  const desk = `<g mask="url(#fade)" pointer-events="none">
    <g transform="translate(403 275)"><g transform="${map}">
      <use href="#plateShape" transform="translate(-18 32)" fill="#0d1412"/>
      <use href="#plateShape" fill="url(#plate)" stroke="#8f9c93" stroke-width="2"/>
      <g clip-path="url(#plateClip)">
        <use href="#plateShape" fill="url(#grid)"/>
        <use href="#plateShape" fill="url(#dots)"/>
        <path d="M-501 236H504M-500 -236H500" stroke="#a4b3a8" stroke-width="1.5" opacity=".7"/>
        ${many(88,i=>'<path d="M'+(i*11-484)+' 237v'+(i%5?8:22)+'" stroke="#ccdbd2" opacity=".64" stroke-width="1.4"/>')}
        ${many(17,i=>'<text x="'+(i*55-448)+'" y="280" font-size="14" fill="#99afa4" font-family="monospace">'+String(i*5).padStart(2,'0')+'</text>')}
        ${many(10,i=>'<path transform="translate('+(202+i*11)+' -272)" d="M0 24L11 0H18L7 24Z" fill="#9aa79c" opacity=".7"/>')}
        <path d="M-370 0H370M0 -180V180" stroke="#e3dfbb" stroke-width="1.6" stroke-dasharray="6 9" opacity=".5"/>
        ${[-189,189].map(x=>'<g transform="translate('+x+' 0)"><rect x="-130" y="-89" width="260" height="178" rx="20" fill="none" stroke="#c8eaca" stroke-width="2.4" stroke-dasharray="12 7" opacity=".6"/><circle r="19" fill="none" stroke="#c8eaca" stroke-width="1.2" opacity=".45"/></g>').join('')}
      </g>
    </g></g>
    <rect width="800" height="550" filter="url(#fine)" opacity=".065"/>
  </g>`;
  // Draw the side walls as a stack of planar cross sections in projection.
  function model(id) {
    const isA=id==="A", height=isA?59:50;
    const layer=(lift,s,fill,stroke="",w=1) => `<g transform="translate(0,${-lift})"><use href="#${id}" transform="${map} scale(${s})" fill="${fill}" stroke="${stroke||fill}" stroke-width="${w}"/></g>`;
    let layers="";
    for(let i=0;i<=height;i+=2) {
      const scale=i<7?.944+i*.008:i>height-6?1-(i-height+6)*.005:1;
      const tint=(i<=4||Math.abs(i-height*.41)<2||isA&&i<height*.38)?"dark":"wall"+id;
      layers+=layer(i,scale,"url(#"+tint+")","",2.5);
    }
    const ribbing = isA ? `<g transform="translate(-21 48)" fill="#bdc8c1" opacity=".5">${many(10,i=>'<path d="M'+(i*5)+' 0l-3 12h1.5l3-12Z" transform="translate(0 '+(-i*1.91)+')"/>')}</g>` : '';
    const vents=many(8,i=>`<g transform="translate(${12+i*10} 0)"><rect x="-2" y="-55" height="110" width="7" rx="3" fill="#f6ffaa"/><rect x="-4" y="-56" height="110" width="8" rx="3" fill="#344500"/><rect x="-2" y="-54" height="106" width="6" rx="3" fill="#111e0d"/></g>`);
    const screws=[[-92,-49],[92,-49],[-92,49],[92,49]].map(([x,y])=>'<use href="#screw" x="'+x+'" y="'+y+'"/>').join('');
    const wrap=`<rect x="2" y="-53" width="80" height="106" fill="#828e85" rx="30"/><rect y="-54" x="3" width="78" height="103" fill="url(#dark)" rx="30"/>
      ${many(9,i=>'<rect x="13" y="'+(-39+i*9)+'" width="58" height="5.5" rx="2.6" fill="#374640" stroke="#030908" stroke-width=".8"/>')}
      <rect x="21" y="-10" width="44" height="15" rx="7" fill="#131f19"/><rect x="25" y="-6" width="24" height="5" rx="2.5" fill="#b1d63a"/>`;
    const port=`<g transform="translate(${isA?67:52} 22) skewY(-21)"><rect x="-20" y="-1" width="40" height="14" rx="6" fill="#eff7dd" opacity=".34"/><rect x="-20" y="-3" width="40" height="14" rx="6" fill="#15201e"/><rect x="-14" y="2" width="28" height="3" rx="1.5" fill="#869592"/></g>`;
    return `<g transform="translate(0 24)">
      <g transform="translate(0 0)">${layers}</g>
      <g transform="translate(0 ${-height-1})"><g transform="${map}">
        <use href="#${id}" transform="scale(.97)" fill="url(#top${id})" stroke="${isA?'#f8fff8':'#f1ff88'}" stroke-width="2.8"/>
        <use href="#${id}" transform="scale(.92)" fill="none" stroke="#182c19" opacity=".25" stroke-width="1.5"/>
        <text x="-89" y="17" font-family="Arial,sans-serif" font-size="79" font-weight="900" fill="#16221e">${id}</text>
        <text x="-86" y="41" font-family="monospace" font-size="12" font-weight="700" fill="#203021">${isA?'WRAP 31':'VENT 27'}</text>
        ${isA?wrap:vents}
        ${isA?screws:'<use href="#screw" x="-89" y="-48"/><use href="#screw" x="99" y="50"/>'}
      </g></g>
      ${port}${ribbing}
    </g>`;
  }
  const body=(id)=>`<g class="shellPick" id="body${id}" tabindex="0" role="button" aria-label="Select shell ${id}" aria-pressed="${id==='B'}">
    ${model(id)}
    <g class="reticle" pointer-events="none"><path d="M-151 -95V-125H-121 M121 -125H151V-95 M-151 57V87H-121 M121 87H151V57" stroke="#d5ff4a" stroke-width="2.3" fill="none"/></g>
    <g class="idtag" transform="translate(-87 100)"><rect width="174" height="35" rx="3" fill="#15231e" stroke="#a6b8ae"/><text x="87" y="24" fill="#d7e3dc" font-size="19" text-anchor="middle" font-weight="700" font-family="monospace">${id} / ${id==='A'?'Wrap grip':'Vent fin'}</text></g>
  </g>`;
  const shadow=id=>`<g id="shadow${id}"><g transform="translate(6 36)"><use href="#${id}" transform="${map} scale(1.1)" fill="#030804" filter="url(#blur)"/></g></g>`;
  $("desk").innerHTML=defs+desk+shadow("A")+shadow("B")+body("B")+body("A")+
    '<g id="beam" pointer-events="none"><path d="M-72 22H72V520H-72Z" fill="url(#laser)" opacity=".07"/><path d="M0 22V520" stroke="url(#laser)" stroke-width="2" opacity=".65"/></g>'+
    '<g id="rightZone" pointer-events="none" aria-hidden="true" transform="translate(574 215)">'+
      '<path d="M-151 -95V-125H-121 M121 -125H151V-95 M-151 57V87H-121 M121 87H151V57" fill="none" stroke="#d5ff4a" stroke-width="3"/>'+
      '<path d="M-86 -146H86V-111H9L0 -102L-9 -111H-86Z" fill="#d5ff4a"/>'+
      '<text y="-121" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="22" fill="#16231d">LOOK RIGHT</text></g>';

  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  let stopped=reduce.matches, changed=false, selected="B", order=0, tween=null, clock=0, last=0, frame=0;
  let timing=false, stage=0;
  const originalIntro=$("intro").textContent, originalCaption=$("caption").textContent;
  const deskLabel=$("desk").getAttribute("aria-label");
  const locationOf=id=>((id==="A")!==changed?"left":"right");
  function position(t) {
    const path=Math.cos(Math.PI*t), arch=Math.sin(Math.PI*t);
    for(const id of ["A","B"]) {
      const s=id==="A"?-1:1;
      const x=400+s*(174*path+27*arch);
      const y=281-s*(66*path+111*arch);
      const pos=`translate(${x.toFixed(2)} ${y.toFixed(2)})`;
      $("body"+id).setAttribute("transform",pos);
      $("shadow"+id).setAttribute("transform",pos);
    }
  }
  function pauseState(){
    $("pause").setAttribute("aria-pressed",String(stopped));
    $("pause").setAttribute("aria-label",timing?(stopped?"Enable crossing motion":"Disable crossing motion"):(stopped?"Play animation":"Pause animation"));
    $("pause").querySelector("span").textContent=timing?(stopped?"Motion off":"Motion on"):(stopped?"Play":"Pause");
    $("icon").setAttribute('d',stopped?'M3 1L14 8L3 15Z':'M3 2h3v12H3zm7 0h3v12h-3z');
    $("beam").style.display=stopped?'none':'';
  }
  function verdict(clear=true) {
    for(const id of ["A","B"]) {
      $("body"+id).setAttribute("aria-pressed",String(id===selected));
      $("body"+id).setAttribute("aria-label",$("body"+id).textContent.replace(/\s+/g," ").trim()+", select shell "+id+" on the "+locationOf(id));
    }
    $("voteLabel").textContent="Approve "+selected;
    $("which").textContent="Selected · "+selected;
    $("frameName").textContent=changed?" / Swapped":" / Start";
    $("instruction").textContent="Shell "+selected+(changed?" moved to the ":" starts on the ")+locationOf(selected)+".";
    if(clear){
      for(const id of ["mainResult","fixResult"]){$(id).textContent="Awaiting vote";$(id).className="outcome"}
      $("interpretation").innerHTML=changed?"<b>They crossed.</b> Approve the selected shell and compare the two records.":"<b>The test.</b> Both approaches see the same confident gesture. Only the way they identify the shell changes.";
      $("status").textContent=$("instruction").textContent;
    }
  }
  function vote(){
    if(timing||tween)return;
    const byPosition=locationOf(selected)==='left'?"A":"B";
    const byID=selected;
    for(const [label,id] of [["mainResult",byPosition],["fixResult",byID]]){
      $(label).textContent="Approved "+id;
      $(label).className="outcome "+(id===selected?"good":"bad");
    }
    $("interpretation").innerHTML=changed?
      "<b>Wrong shell on main.</b> The "+locationOf(selected)+" slot used to hold "+byPosition+". The fix follows "+selected+"’s camera ID to its new position.":
      "<b>The records agree.</b> Shell "+selected+" is still on its original side. Swap the shells and approve it again.";
    $("status").textContent="Main approved "+byPosition+". Fix approved "+byID+". "+$("interpretation").textContent;
  }
  // Fixed inputs from test_crossing_before_next_attention_tick_requires_new_target.
  // Both camera IDs stay in view. The cached estimate still names B, but its
  // nearest target switches to A. The guard discards it on that frame.
  const after={A:.7,B:-.7};
  const old={zone:"B",position:.8,confidence:.9};
  const fresh={zone:"A",position:.7,confidence:.9};
  function route(reading, guard) {
    if(reading.confidence<=.35||!(reading.zone in after))return null;
    if(guard) {
      const a=Math.abs(after.A-reading.position), b=Math.abs(after.B-reading.position);
      // Dwell is 1.5 s in this replay, above the 1.2 s dwell cap.
      const confidence=Math.max(0,1-Math.min(a,b)/.7);
      if(Math.abs(a-b)<1e-9 || (a<b?"A":"B")!==reading.zone || confidence<=.35)return null;
    }
    return reading.zone;
  }
  function renderTiming(){
    const moving=!!tween, sampled=stage>=2;
    $("frameName").textContent=moving?" / Crossing":" / Swapped";
    $("which").textContent=moving?"Right side · B":"Right side · A";
    $("sample").textContent=sampled?"Fresh reading · A":"Last reading · B";
    $("stage").classList.toggle("outdated",!moving&&!sampled);
    $("stage").classList.toggle("fresh",sampled);
    $("advance").setAttribute("aria-disabled",String(moving));
    $("stepCount").textContent=stage===3?"Done":"0"+(stage+1)+" / 03";
    $("advanceLabel").textContent=moving?"Crossing…":["Vote now","Get fresh reading","Vote again","Replay test"][stage];
    $("instruction").textContent=moving?"First reading on B, on the right.":[
      "A replaced B on the right. Vote in the gap.",
      "The guard discarded the old reading.",
      "The new reading identifies A. Vote again.",
      "Only the second vote counted with the guard."
    ][stage];
    // Taking a new reading does not retroactively resolve the first vote.
    const reading=stage===3?fresh:old;
    for(const [label,guard] of [["mainResult",false],["fixResult",true]]){
      const target=route(reading,guard);
      $(label).textContent=!stage?"Awaiting vote":target?"Approved "+target:"Unresolved";
      $(label).className="outcome"+(!stage?"":target==="B"?" bad":" good");
    }
    $("interpretation").innerHTML=moving?
      "<b>Look right.</b> The last attention reading picked B. Both shells will stay in view." : [
      "<b>Time is paused.</b> The camera sees A on the right. Your last attention reading still names B.",
      "<b>B is still visible.</b> The old reading points to B. The guard sees a different shell on the right and leaves the vote unresolved.",
      "<b>A is now confirmed.</b> These are still the first vote’s results. A fresh reading can’t cast a vote for you.",
      "<b>Two gestures, one guarded approval.</b> The first vote stayed unresolved. The second went to A on the right."
    ][stage];
    $("status").textContent=$("instruction").textContent+" ID only, "+$("mainResult").textContent+
      ". With guard, "+$("fixResult").textContent+". "+$("interpretation").textContent;
  }
  function begin(test){
    timing=test;stage=0;tween=null;changed=false;order=0;selected="B";position(0);
    $("stage").classList.toggle("timing",timing);
    $("stage").classList.remove("outdated","fresh");
    $("follow").setAttribute("aria-pressed",String(!test));
    $("timing").setAttribute("aria-pressed",String(test));
    $("normalActions").hidden=test;$("advance").hidden=!test;
    $("intro").textContent=test?
      "Keep looking right. The shells trade places before the next attention reading. Which one gets your vote?":originalIntro;
    $("caption").textContent=test?
      "Slow-motion replay. Attention updates eight times a second. The fresh reading assumes a steady 1.5-second look to the right.":originalCaption;
    $("reset").textContent=test?"Restart":"Reset";
    $("mainLabel").textContent=test?"ID only":"Main branch";
    $("mainMethod").textContent=test?"Cached target":"Desk position";
    $("fixLabel").textContent=test?"With guard":"Fix branch";
    $("fixMethod").textContent=test?"Recheck side":"Tracker ID";
    $("sample").textContent="Simulated input";
    $("desk").setAttribute("aria-label",test?"Shell B starts on the right. Shell A moves into its place. The sightline stays on the right.":deskLabel);
    for(const id of ["A","B"]){
      const button=$("body"+id);
      button.setAttribute("tabindex",test?"-1":"0");
      if(test)button.setAttribute("aria-hidden","true");
      else button.removeAttribute("aria-hidden");
    }
    if(test)swap();
    else complete();
    pauseState();schedule();
  }
  function complete(){
    tween=null;order=changed?1:0;position(order);
    $("vote").removeAttribute("aria-disabled");$("swap").removeAttribute("aria-disabled");
    if(timing)renderTiming();else verdict();
  }
  function schedule(){
    if(!frame&&!stopped&&!document.hidden&&(!timing||tween))frame=requestAnimationFrame(step);
  }
  function step(now){
    frame=0;
    if(stopped||document.hidden)return;
    const dt=last?Math.min(now-last,80):0;
    clock+=dt;last=now;
    if(tween) {
      tween.age+=dt;
      const t=Math.min(tween.age/1050,1);
      position(order+(1-2*order)*(t*t*(3-2*t)));
      if(t===1)complete();
    }
    const x=400-446*Math.cos(clock*.00074);
    $("beam").setAttribute('transform','translate('+x.toFixed(1)+' 0)');
    schedule();
  }
  function pause(value) {
    stopped=value;
    pauseState();
    if(tween&&stopped)complete();
    if(frame)cancelAnimationFrame(frame);
    last=0;frame=0;
    schedule();
  }
  function swap(){
    if(tween)return;
    changed=!changed;
    if(stopped)return complete();
    $("vote").setAttribute("aria-disabled","true");$("swap").setAttribute("aria-disabled","true");
    $("frameName").textContent=" / Crossing";$("instruction").textContent="Switching positions…";
    tween={age:0};
    if(timing)renderTiming();
  }
  for(const id of ["A","B"]){
    const pick=()=>{if(timing||tween)return;selected=id;verdict()};
    $("body"+id).addEventListener("click",pick);
    $("body"+id).addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick()}});
  }
  $("follow").addEventListener("click",()=>{if(timing)begin(false)});
  $("timing").addEventListener("click",()=>{if(!timing)begin(true)});
  $("advance").addEventListener("click",()=>{
    if(!timing||tween)return;
    if(stage===3)return begin(true);
    stage++;renderTiming();
  });
  $("reset").addEventListener("click",()=>begin(timing));
  $("swap").addEventListener("click",swap);
  $("vote").addEventListener("click",vote);
  $("pause").addEventListener("click",()=>pause(!stopped));
  document.addEventListener("visibilitychange",()=>pause(stopped));
  reduce.addEventListener("change",()=>pause(reduce.matches));
  position(order);verdict();pause(stopped);
})();
