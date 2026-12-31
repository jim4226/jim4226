// Check the file pair in a fresh render directory, or the checked-in pair.
const {execFileSync: run} = require('node:child_process');
const {join} = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const local=fs.existsSync(join(__dirname,'published','knee-loop.mp4'));
const film=join(__dirname,local?'published':'','knee-loop.mp4');
const photo=join(__dirname,local?'published':'../../assets','knee-loop.png');
const opts={windowsHide:true,maxBuffer:8*1024*1024};
const probe=JSON.parse(run('ffprobe',['-v','error','-show_streams','-of','json',film],opts));
assert.equal(probe.streams.length,1);
const {width,height,nb_frames,codec_name,r_frame_rate}=probe.streams[0];
assert.deepEqual([width,height,nb_frames,codec_name,r_frame_rate],[1000,700,'100','h264','25/1']);
function rgb(file,frame=0) {
  return run('ffmpeg',['-v','error','-nostdin','-i',file,'-vf','select=eq(n\\,'+frame+')',
    '-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],opts);
}
const start=rgb(film);
assert.equal(start.length,1000*700*3);
assert(start.equals(rgb(photo)),'Poster differs from the first decoded frame');
assert(!start.equals(rgb(film,50)),'Midpoint is unchanged');
console.log('Verified 100 frames over four seconds and a pixel-matched cover.');
