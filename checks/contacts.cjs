// Regenerate the gallery contacts from the exact frames used for each cue.
// node checks/contacts.cjs --write [--check] or --check for a read-only comparison.
// Requires FFmpeg + libwebp, no network or npm packages.
const fs = require('node:fs'), path = require('node:path'), {execFileSync: run} = require('node:child_process');
const vm = require('node:vm'), assert = require('node:assert/strict');
const docs=path.resolve(__dirname,'../docs');
const timing=require('./timing.json');
const {records}=vm.runInNewContext(fs.readFileSync(path.join(docs,'moments.js'),'utf8')+'\n;({records: MOMENTS})');
const out=path.join(docs,'frames');
const write=process.argv.includes('--write');
if (write) fs.mkdirSync(out,{recursive:true});
const ff=(...args)=>run('ffmpeg',['-hide_banner','-nostdin','-loglevel','error',...args],{maxBuffer:5000000,windowsHide:true});
const noImages=args=>ff(...args,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1');
let count=0, bytes=0;
assert.deepEqual(Object.keys(records).sort(),Object.keys(timing).sort());
for(const [id,events] of Object.entries(records)){
  let last=-1;
  for(const [frame,title,caption] of events) {
    assert(Number.isInteger(frame)&&frame>last&&frame<timing[id].frames && title && caption);
    last=frame;
    const input=path.join(docs,'posters',id+'.mp4');
    const sample=['-i',input,'-vf','select=eq(n\\,'+frame+'),scale=260:182:flags=lanczos,format=rgb24,setsar=1'];
    const dest=path.join(out,id+'-'+frame+'.webp');
    if(write) ff('-y',...sample,'-frames:v','1','-c:v','libwebp','-lossless','1','-compression_level','6',dest);
    if(!write||process.argv.includes('--check')){
      const original=noImages(sample);
      assert.equal(original.length,260*182*3);
      assert(original.equals(noImages(['-i',dest])),id+'/'+frame);
    }
    count++;bytes+=fs.statSync(dest).size;
  }
}
console.log(count+' film frames, '+bytes+' bytes',write?'generated':'verified');
