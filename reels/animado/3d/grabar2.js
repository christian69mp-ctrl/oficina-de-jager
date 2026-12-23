// render por trozos reanudable: node grabar2.js id dur  -> partes/id_NN.mp4 (300 fotogramas cada uno)
const { chromium } = require('playwright'); const fs=require('fs'); const {spawn}=require('child_process');
const [,,id,dur]=process.argv; const fps=30, CH=300, N=Math.round(dur*fps);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}}); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/'+id+'.html'); await p.waitForFunction('window.ready===true');
for(let c=0;c*CH<N;c++){ const fin=`partes/${id}_${String(c).padStart(2,'0')}.mp4`; if(fs.existsSync(fin)) continue; const tmp=fin+'.tmp.mp4';
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-i','-','-c:v','libx264','-crf','17','-pix_fmt','yuv420p',tmp]);
  for(let n=c*CH;n<Math.min(N,(c+1)*CH);n++){await p.evaluate(t=>window.frame(t),n/fps); const buf=await p.locator('#c').screenshot({type:'jpeg',quality:92}); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));}
  ff.stdin.end(); await new Promise(r=>ff.on('close',r)); fs.renameSync(tmp,fin); console.log(id,'trozo',c,'listo', new Date().toISOString());}
await b.close();
const L=fs.readdirSync('partes').filter(f=>f.startsWith(id+'_')&&!f.includes('tmp')).sort(); fs.writeFileSync(`partes/${id}.txt`,L.map(f=>`file '${f}'`).join('\n'));
spawn('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',`partes/${id}.txt`,'-c','copy',`${id}_3d_v.mp4`],{stdio:'inherit'}).on('close',()=>console.log('UNIDO',id));})();
