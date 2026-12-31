// node pack.cjs [--preview] using sharp. Only updated regions are sampled from the sheet.
const fs=require('node:fs');
const path=require('node:path');
const sharp=require('sharp');
const out=path.join(__dirname,'published');
const draft=process.argv.includes('--preview');
const image=i=>path.join(__dirname,'plates',String(i).padStart(3,'0')+'.png');
const crop={left:192,top:384,width:736,height:624};
async function main(){
 fs.mkdirSync(out,{recursive:true});
 const ref=draft?0:41;
 const {width,height}=await sharp(image(ref)).metadata();
 if(width!==1280||height!==1008)throw new Error('Use default 1280×1008 plates');
 await sharp(image(ref)).webp({quality:93,alphaQuality:100,effort:6}).toFile(path.join(out,'flexion.webp'));
 for(const [s,filename,quality] of [[.625,'knee-poses.webp',87],[.375,'knee-small.webp',83]]){
  const w=crop.width*s,h=crop.height*s,wide=w+4,high=h+4;
  const tiles=[];
  const sample=draft?await sharp(image(0)).extract(crop).resize(w,h).png().toBuffer():null;
  for(let i=0;i<64;i++) {
   const input=sample||await sharp(image(i)).extract(crop).resize(w,h).png().toBuffer();
   tiles.push({input,left:wide*(i%8)+2,top:high*Math.floor(i/8)+2});
  }
  const layer=sharp({create:{width:8*wide,height:8*high,channels:4,background:'#00000000'}});
  const {size}=await layer.composite(tiles).webp({quality,alphaQuality:96,effort:5}).toFile(path.join(out,filename));
  console.log(filename,wide*8,high*8,size);
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
