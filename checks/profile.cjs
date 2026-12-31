// Rebuild both side panels on the profile from the actual films.
// The center animation is the independent 40–70–40 degree brace protocol.
const {execFileSync} = require('node:child_process');
const {join,resolve} = require('node:path');
const destination = resolve(__dirname,'../assets');
const sources = resolve(__dirname,'../docs/posters');
const run = (...args) => execFileSync('ffmpeg',
  ['-nostdin','-hide_banner','-loglevel','error','-y',...args], {windowsHide:true});
const palette = 'split[c][d];[c]palettegen=max_colors=180:stats_mode=full[p];[d][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle';
for (const [name,id] of [['walk','h1'],['atlas','atlas']]) {
  const target = join(destination,name+'-loop');
  run('-i',join(sources,id+'.mp4'),'-filter_complex',
    '[0:v]fps=25/2,scale=320:224:flags=lanczos,setsar=1,'+palette,
    '-loop','0',target+'.gif');
  run('-i',join(sources,id+'.webp'),'-frames:v','1','-update','1',target+'.png');
}
for (const ext of ['png','gif']) {
  const args = ['walk','knee','atlas'].flatMap(name=>['-i',join(destination,name+'-loop.'+ext)]);
  const layout = ['0','1','2'].map(n=>'['+n+':v]fps=10,scale=300:210:flags=lanczos,setsar=1[v'+n+']').join(';')+
    ';[v0][v1][v2]xstack=inputs=3:layout=0_0|305_0|610_0:fill=0xf3f1e7';
  const file = join(destination,'experiments.'+ext);
  if(ext==='gif') {
    // Repeat the protocol only. Each of the outer clips ends on its own last frame.
    args.splice(2,0,'-stream_loop','1');
    run(...args,'-filter_complex',layout+',trim=duration=8,'+palette,'-t','8','-loop','0',file);
  } else {
    run(...args,'-filter_complex',layout.replaceAll('fps=10,',''),'-frames:v','1','-update','1',file);
  }
}
