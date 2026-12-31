// A kinematic illustration of the brace protocol, not a recorded trial.
// Requires @napi-rs/canvas and ffmpeg. Run after instrument.py has rendered 40..70.
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const here = (...parts) => path.join(__dirname, ...parts);
const run = (...args) => execFileSync('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-nostdin','-y', ...args
], {windowsHide: true});
const rad = Math.PI / 180;
const az = -31 * rad, el = -8 * rad, unit = 1280 / 3.94;
function position(degrees, r) {
  const a = (222 - 1.42 * degrees) * rad;
  const x = r * Math.cos(a), y = r * Math.sin(a), z = -.374;
  const u = x * Math.cos(az) - z * Math.sin(az);
  const v = -x * Math.sin(az) * Math.sin(el) + y * Math.cos(el) - z * Math.cos(az) * Math.sin(el);
  return [640 + (u - .23) * unit, 504 - (v + .063) * unit];
}
function sweep(ctx, value, r) {
  ctx.beginPath();
  ctx.moveTo(...position(0, r));
  for (let i = 1; i < value; ++i) ctx.lineTo(...position(i, r));
  ctx.lineTo(...position(value, r));
}
function cursor(ctx, degrees, r, color) {
  ctx.beginPath();
  ctx.moveTo(...position(degrees, r - .04));
  ctx.lineTo(...position(degrees, r + .069));
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#130f0c';
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(...position(degrees, r), 7.2, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}


const fps = 25, n = 100;
function flexion(i) {
  // 0.52 s at target, 1.16 s flexion, 0.64 s held, 1.16 s extension, 0.52 s held.
  const s = Math.min(1, Math.max(0, (Math.min(i, n-i) - 13) / 29));
  return 40 + 30*s*s*(3 - 2*s);
}
async function main() {
  assert(GlobalFonts.registerFromPath(here('CommitMono-500.otf'), 'Gauge Mono'));
  for (const dir of ['sequence', 'published']) fs.mkdirSync(here(dir), { recursive: true });
  const cache = new Map();
  const count = process.argv.includes('--review') ? [0,27,50] : Array.from({length:n}, (_,i)=>i);
  const canvas = createCanvas(1000,700);
  const c = canvas.getContext('2d');
  const file = i => here('sequence',String(i).padStart(3,'0')+'.png');
  const dest = ext => here('published', 'knee-loop.'+ext);
  for (const i of count) {
    const reading = flexion(i), angle = Math.round(reading);
    if (!cache.has(angle)) cache.set(angle, await loadImage(here('plates',String(angle).padStart(3,'0')+'.png')));
    const pose = cache.get(angle);
    assert.equal(pose.width,1280); assert.equal(pose.height,1008);
    const bg = c.createRadialGradient(416,228,3,436,255,620);
    bg.addColorStop(0,'#25262a'); bg.addColorStop(.52,'#141518'); bg.addColorStop(1,'#07080a');
    c.fillStyle=bg;
    c.fillRect(0,0,1000,700);
    c.save();
    c.translate(315,641); c.scale(1,.11);
    const sh = c.createRadialGradient(0,0,0,0,0,312);
    sh.addColorStop(0,'#000000f0');sh.addColorStop(1,'#00000000');
    c.fillStyle=sh;c.fillRect(-314,-314,629,629);c.restore();
    c.save();
    c.translate(-26,-20);
    c.scale(.73,.73);
    c.imageSmoothingQuality='high';
    c.drawImage(pose,0,0);
    c.lineCap='round';
    sweep(c,reading,.895);
    c.lineWidth=10;c.strokeStyle='#fc5412';
    c.shadowBlur=17;c.shadowColor='#fa5916';c.stroke();c.shadowBlur=0;
    c.lineWidth=4;c.strokeStyle='#ffc78a';c.stroke();
    cursor(c,reading,.895,'#ffdfaf');
    c.restore();
    c.textAlign='center';
    c.font='34px "Gauge Mono"';c.fillStyle='#ffc290';
    c.fillText('FLEXION',827,246);
    c.font='146px "Gauge Mono"';c.fillStyle='#fffbf6';
    c.fillText(String(angle)+'°',843,402);
    c.fillStyle='#414145'; c.fillRect(731,464,192,4);
    c.fillStyle='#ff7e3a'; c.fillRect(731,464,192*(reading-40)/30,4);
    c.fillStyle='#fff2e7'; c.beginPath(); c.arc(731+192*(reading-40)/30,466,8,0,2*Math.PI); c.fill();
    fs.writeFileSync(file(i),canvas.toBuffer('image/png'));
  }
  if (process.argv.includes('--review')) return;
  run('-framerate',String(fps),'-i',here('sequence','%03d.png'),'-frames:v',String(n),
    '-pix_fmt','yuv420p','-c:v','libx264','-crf','15','-preset','medium','-movflags','+faststart',dest('mp4'));
  run('-i',dest('mp4'),'-frames:v','1','-update','1',dest('png'));
  run('-i',dest('mp4'),'-filter_complex',
    'fps=20,scale=400:280:flags=lanczos,setsar=1,split[a][b];[a]palettegen=max_colors=230[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle',
    '-loop','0',dest('gif'));
  for (const ext of ['gif','mp4','png']) console.log(ext, fs.statSync(dest(ext)).size);
}
main().catch(e=>{console.error(e); process.exitCode=1});
