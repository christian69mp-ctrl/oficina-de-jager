const { chromium } = require('playwright'); const fs=require('fs'); const {spawn}=require('child_process');
const [,,out,dur,fps='30']=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}}); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/'+(process.env.HTML||'escena.html')); await p.waitForFunction('window.ready===true');
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',fps,'-i','-','-c:v','libx264','-crf','17','-pix_fmt','yuv420p',out]);
const N=Math.round(dur*fps); for(let n=0;n<N;n++){await p.evaluate(t=>window.frame(t),n/fps); const buf=await p.locator('#c').screenshot({type:'jpeg',quality:92}); ff.stdin.write(buf); if(n%60==0)console.log(n,'/',N);}
ff.stdin.end(); await new Promise(r=>ff.on('close',r)); await b.close();})();
