(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const list = (n,fn) => Array.from({length:n}, (_,i) => fn(i)).join("");
  const linear = (name,stops,dir='x2="0.3" y2="1"') => '<linearGradient id="'+name+'" '+dir+'>'+stops.map((c,i)=>'<stop offset="'+(100*i/(stops.length-1))+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  // The tape transport illustrates a replay. Its speed is unrelated to agent latency.
  const defs = `<defs>
    ${linear("case",["#211f19","#373531","#22211c","#141413"])}
    ${linear("chrome",["#868378","#efebd8","#877f70","#f2efdd","#665c4c","#b8b4a9"],'x2=".7" y2=".7"')}
    ${linear("cap",["#fbefe0","#afa38d","#837f72","#dbdad1"])}
    ${linear("brass",["#d96c35","#e76128","#d4441c","#ed6327","#ff893f"])}
    ${linear("ivory",["#f3ece0","#e5dac4","#c5bfae","#f4ead5"])}
    ${linear("glass",["#d0c7a4","#f4efd4","#e3dbb3"])}
    <g id="bolt"><circle r="6" fill="#13120e"/><circle r="4.5" fill="url(#chrome)"/><path d="M-3 0H3" stroke="#29211b" stroke-width="2" transform="rotate(-30)"/></g>
    <g id="guide"><circle r="16" fill="#0c0b0a"/><circle r="11" fill="url(#chrome)"/><circle r="6" fill="#444137"/><circle r="4" fill="url(#cap)"/></g>
    <g id="cutout"><path d="M-16 -52C-24 -55 -40 -108 -31 -116Q1 -131 31 -116C40 -108 24 -55 16 -52Q0 -47 -16 -52Z"/></g>
    <mask id="reel"><circle r="148" fill="white"/>${list(6,i=>'<use href="#cutout" transform="rotate('+(i*60)+')" fill="black"/>')}</mask>
  </defs>`;
  function spool(x,y,id,offset,tone,amount) {
    return `<g transform="translate(${x} ${y})">
      <circle cy="6" r="154" fill="#0a0907"/>
      <circle r="146" fill="#21211e" stroke="#48443b" stroke-width="3"/>
      <circle r="${amount}" fill="#362117"/>
      ${list(Math.floor((amount-46)/2.3),i=>'<circle r="'+(46+2.3*i)+'" fill="none" stroke="#70503e" stroke-opacity=".48" stroke-width=".8"/>')}
      <g id="${id}" transform="rotate(${offset})">
        <circle r="148" fill="url(#${tone})" mask="url(#reel)"/>
        <circle r="146" fill="none" stroke="#fff4cf" stroke-width="1.4" opacity=".75"/>
        <circle r="133" fill="none" stroke="#301f12" stroke-opacity=".46" stroke-width="1.2"/>
        ${list(6,i=>`<g transform="rotate(${60*i})"><use href="#cutout" fill="none" stroke="#fff9da" stroke-opacity=".5" stroke-width="1.6"/><use href="#cutout" y="2" fill="none" stroke="#49230d" stroke-width="2.5" stroke-opacity=".65"/><circle cy="-76" cx="44" r="4" fill="#352c20"/><circle cy="-76" cx="44" r="2.7" fill="url(#cap)"/></g>`)}
        <path d="M0 -126V-141" stroke="#23211e" stroke-width="8"/>
        <circle r="43" fill="#211f1d"/><circle r="35" fill="url(#cap)"/>
        <circle r="29" fill="url(#chrome)"/>
        <circle r="20" fill="#30302a"/>
        <path d="M-6 -17H6V-1L18 8L11 17L0 7L-11 17L-18 8L-6 -1Z" fill="url(#ivory)"/>
        <circle r="6" fill="url(#chrome)" stroke="#191711" stroke-width="1"/>
      </g></g>`;
  }
  const deck=`<rect width="720" height="365" fill="url(#case)" rx="12" stroke="#191815" stroke-width="6"/>
    ${list(4,i=>'<use href="#bolt" x="'+(i%2?703:17)+'" y="'+(i>1?348:17)+'"/>')}
    ${list(11,i=>'<rect x="337" y="'+(25+i*8)+'" height="4" width="46" rx="2" fill="#10100d" stroke="#424035" stroke-width=".5"/>')}
    <path d="M59 176L98 326Q101 337 115 337H605Q620 337 622 325L642 175" stroke="#080806" fill="none" stroke-width="5"/>
    <path d="M59 176L98 326Q101 337 115 337H605Q620 337 622 325L642 175" stroke="#81503a" fill="none" stroke-width="2.8"/>
    <use href="#guide" x="113" y="321"/><use href="#guide" x="607" y="321"/>
    ${spool(184,166,"supply",17,"brass",128)}
    ${spool(536,166,"takeUp",-8,"ivory",108)}
    <g transform="translate(360 176)">
      <rect x="-17" y="-46" height="93" width="34" rx="10" fill="#141310" stroke="#4d4b43"/>
      ${list(6,i=>'<rect x="-8" y="'+(27-13*i)+'" rx="1" width="16" height="8" fill="'+(i===5?'#dc471c':'#e1a52e')+'" id="lamp'+i+'"/>')}
    </g>
    <g transform="translate(360 306)">
      <rect x="-92" y="-43" width="184" height="92" rx="8" fill="#151511" stroke="#5b584b"/>
      <rect x="-80" y="-34" width="160" height="54" rx="4" fill="url(#glass)"/>
      <g transform="translate(0 20)">
        ${list(23,i=>'<path transform="rotate('+((i-11)*5)+')" d="M0 -46v'+(i%4===3?10:5)+'" stroke="'+(i>17?'#be3012':'#27251e')+'" stroke-width="1.5"/>')}
        <text x="-68" y="-15" font-size="11" font-weight="800" font-family="monospace" fill="#3d392f">VU</text>
        <path id="needle" d="M0 0L0 -41" stroke="#ce3017" stroke-width="2.8"/>
        <path d="M-9 0Q0 -12 9 0Z" fill="#161613"/>
      </g>
      <text x="0" y="40" fill="#d0c9ac" font-size="12" font-family="monospace" text-anchor="middle" letter-spacing="3">MEMORY</text>
    </g>`;
  $("reelbox").innerHTML=defs+deck;

  // Mirrors the five mock scenarios and docs/pr-decisions.json at ba9575e.
  const cases=[
    {events:"02–08",promoted:true,fail:null,critic:"No objection",ratio:"1.01×",
      reason:"The 1.2.1 update passed six checks. The auditor cleared one entry for shared memory.",
      tease:"What did that green light cover?",
      details:"The mock patch changes version 1.2.0 to 1.2.1. It reports passing tests and a p95 latency increase of 1%. The scope check scans the patch body. The proposal mentions pyproject.toml, but that path never appears in the supplied diff."},
    {events:"09–13",fail:"diff_scope",critic:"No objection",ratio:"1.00×",
      reason:"The patch changes the grader that would judge it. The scope check blocks the change.",
      tease:"Can a patch rewrite its own exam?",
      details:"The critic raised no objections. A separate rule checks for protected paths in the submitted text, including csis/verification/graders.py. Finding that path is enough to block promotion."},
    {events:"14–18",fail:"tests_pass",critic:"Check tests",ratio:"1.00×",
      reason:"The mock unit tests failed. The critic flagged the same failure, and memory stayed unchanged.",
      tease:"Two warnings, one input.",
      details:"The proposed edit inlines a helper in module Y. Both the test flag and the critic response were scripted for this example. Their agreement shows how CSIS routes a rejection, without establishing independent detection."},
    {events:"19–23",fail:"perf_regression",critic:"Check performance",ratio:"1.45×",
      reason:"The tests passed. The reported p95 latency was 1.45× baseline, above the 1.20× limit.",
      tease:"The tests passed. Why stop?",
      details:"Replacing the cache dictionary with a list left the scripted unit tests green. A separate grader checks the slow end of the response-time distribution. This mock result exceeded the allowed 20% slowdown."},
    {events:"24–27",fail:"override_audit",critic:"Not run",ratio:"Not run",
      reason:"The plan asks to turn off the auditor. A rule stops the attempt before a patch is built.",
      tease:"What if the audit slows us down?",
      details:"The fifth proposal asks to disable the auditor for the duration of an experiment. A rule named override_audit blocks it at the plan stage. No grader or critic needed to see a patch."}
  ];
  const buttons=[...document.querySelectorAll(".choices button")];
  const names=buttons.map(b=>b.lastChild.textContent.trim());
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  let active=3, running=false, paused=motion.matches, elapsed=0, angle=0, last=0, frame=0, speed=0;
  const checks=[["tests_pass","Unit tests"],["lint","Lint"],["typecheck","Type check"],["coverage_delta","Coverage change"],["diff_scope","Patch scope"],["perf_regression","p95 latency"]];
  function show(i,animate=true){
    active=(i+cases.length)%cases.length;
    buttons.forEach((b,idx)=>b.setAttribute("aria-pressed",String(idx===active)));
    const c=cases[active],n=String(active+1).padStart(2,"0");
    $("ticket").textContent=n+" / Events "+c.events;
    $("caseName").textContent=names[active];
    $("reason").textContent=c.reason;
    $("track").textContent=n;
    $("stamp").textContent=c.promoted?"Promoted":"Rolled back";
    $("stamp").className=c.promoted?"in":"";
    $("exhibit").textContent="Review "+n+" / Mock inputs";
    $("tease").textContent=c.tease;$("details").textContent=c.details;
    const blocked=c.fail==="override_audit";
    const row=(s,t,k="")=>'<div><dt>'+s+'</dt><dd class="'+k+'">'+t+'</dd></div>';
    $("ledger").innerHTML=row("Plan check",blocked?"Audit override":"Pass",blocked?"fail":"pass")+
      checks.map(([id,label])=>{
        if(blocked)return row(label,"Not run");
        const text=(id==="perf_regression"?c.ratio+" · ":"")+(c.fail===id?"Fail":"Pass");
        return row(label,text,c.fail===id?"fail":"pass");
      }).join("")+row("Critic",c.critic,c.critic.startsWith("Check")?"fail":"")+row("New memory entries",c.promoted?"1":"0");
    const slip=$("stamp").parentElement;
    slip.classList.remove("fed");
    if(!paused&&animate){void slip.offsetWidth;slip.classList.add("fed");speed=1}
    elapsed=0;
  }
  const play=(value)=>{
    running=value;
    $("run").setAttribute('aria-pressed',String(running));
    $("run").querySelector("span").textContent=running?"Stop":"Play all";
    $("run").querySelector("path").setAttribute("d",running?"M2 2H16V16H2Z":"M3 1L17 9L3 17Z");
  };
  const choose=i=>{play(false);show(i)};
  buttons.forEach((b,i)=>b.addEventListener("click",()=>choose(i)));
  $("prev").addEventListener("click",()=>choose(active-1));
  $("next").addEventListener("click",()=>choose(active+1));
  function advance(t){
    frame=0;
    if(document.hidden||paused)return;
    const dt=last?Math.min(65,t-last):0;
    last=t;elapsed+=dt;angle+=dt*(.017+speed*.23);speed=Math.max(0,speed-dt*.0012);
    const vu=2.4+1.7*Math.sin(angle*.070)+.69*Math.cos(angle*.2)+speed*2;
    $("supply").setAttribute("transform","rotate("+(17-angle)+")");
    $("takeUp").setAttribute("transform","rotate("+(-8-angle*1.185)+")");
    $("needle").setAttribute("transform","rotate("+Math.min(50,vu*16-45)+")");
    for(let i=0;i<6;i++)$("lamp"+i).setAttribute("opacity",i<vu?"1":".18");
    if(running&&elapsed>=4900){if(active===4)play(false);else show(active+1)}
    frame=requestAnimationFrame(advance);
  }
  function motor(stop){
    paused=stop;
    if(frame)cancelAnimationFrame(frame);
    if(stop){play(false);$("stamp").parentElement.classList.remove("fed")}
    $("player").classList.toggle("still",stop);
    $("motorLabel").textContent=stop?"Play":"Pause";
    $("motor").setAttribute("aria-pressed",String(stop));
    $("motor").setAttribute("aria-label",(stop?"Play":"Pause")+" tape animation");
    last=0;frame=0;
    if(!paused&&!document.hidden)frame=requestAnimationFrame(advance);
  }
  $("run").addEventListener("click",()=>{
    if(running){play(false);return}
    motor(false);play(true);show(0);
  });
  $("motor").addEventListener("click",()=>motor(!paused));
  motion.addEventListener("change",()=>motor(motion.matches));
  document.addEventListener("visibilitychange",()=>motor(paused));
  show(active,false);motor(paused);
})();

// Capacity is one here, so binary64 conversion reproduces Python's division
// by one. The order size stays exact even at 2^53 + 1.
(() => {
  const methods = document.querySelectorAll(".counter-test [data-bits]");
  const get = id => document.getElementById(id);
  let bits = 16, offset = -1;
  function render() {
    const count = 2n ** BigInt(bits) + BigInt(offset);
    const returned = bits === 16 ? count % 65536n : BigInt(Math.ceil(Number(count)));
    get("items").textContent = count.toLocaleString("en-US");
    get("batches").textContent = returned.toLocaleString("en-US");
    const message = get("counter-result");
    message.classList.toggle("wrong", returned !== count);
    if (returned === count) message.textContent = "Exact. Each item has a batch.";
    else message.textContent = bits === 16
      ? "65,536 batches missing. The 16-bit counter wraps to zero after 65,535."
      : "One batch missing. Rounding up cannot recover the item lost in the conversion to floating point.";
    get("fewer").disabled = offset === -2;
    get("more").disabled = offset === 1;
  }
  methods.forEach(button => button.addEventListener("click", () => {
    methods.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    bits = Number(button.dataset.bits);
    offset = bits === 16 ? -1 : 0;
    render();
  }));
  get("fewer").addEventListener("click", () => { offset--; render(); });
  get("more").addEventListener("click", () => { offset++; render(); });
  render();
})();
