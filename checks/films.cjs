const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const src = process.argv[2] || path.resolve(__dirname, '../docs/posters');
const jobs = JSON.parse(fs.readFileSync(path.join(__dirname, 'timing.json'), 'utf8'));

function run(program, args) {
  const p = spawnSync(program, args, { maxBuffer: 10 * 1024 * 1024, windowsHide: true });
  if (p.status !== 0) throw new Error(String(p.error || p.stderr).slice(-700));
  return p.stdout;
}
function rgb(file, select = []) {
  return run('ffmpeg', ['-v', 'error', '-nostdin', '-threads', '2', '-i', file, ...select,
    '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1']);
}
function sha(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

const report = [];
for (const [slug, {frames, fps, poster}] of Object.entries(jobs)) {
  const mp4 = path.join(src, slug + '.mp4'), webp = path.join(src, slug + '.webp');
  const {streams} = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames', '-show_entries',
    'stream=codec_name,width,height,r_frame_rate,nb_read_frames,pix_fmt,duration', '-of', 'json', mp4]));
  assert.equal(streams.length, 1);
  const {codec_name, width, height, r_frame_rate, nb_read_frames, pix_fmt, duration} = streams[0];
  assert.deepEqual([codec_name, width, height, r_frame_rate, Number(nb_read_frames), pix_fmt],
    ['h264', 1000, 700, fps + '/1', frames, 'yuv420p'], slug);
  assert.ok(Math.abs(duration - frames / fps) < .001 && poster >= 0 && poster < frames);
  const still = rgb(webp);
  const clip = rgb(mp4, ['-vf', 'select=eq(n\\,' + poster + ')']);
  assert.equal(clip.length, width * height * 3);
  assert.equal(still.length, clip.length);
  let errors = 0, max = 0, sum = 0;
  for(let i=0;i<clip.length;i+=3) {
    let delta = 0;
    for(let c=0;c<3;c++){
      const e = Math.abs(clip[i+c] - still[i+c]); delta = Math.max(delta, e); sum += e;
    }
    if (delta) errors++;
    max = Math.max(max,delta);
  }
  report.push({slug, width, height, frames, fps, seconds: Number(duration), poster, errors, max, mean: sum/clip.length,
    mp4:sha(fs.readFileSync(mp4)), webp:sha(fs.readFileSync(webp)), posterRGB:sha(still), frameRGB:sha(clip)});
  console.log(slug, 'frame', poster, 'of', frames, 'mismatched pixels', errors, 'max', max, 'mean', Number((sum/clip.length).toFixed(4)));
}
assert.equal(report.length, 8);
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(report, null, 2) + '\n');
assert.ok(report.every(row => row.errors === 0), 'At least one poster differs from the stated video frame');
