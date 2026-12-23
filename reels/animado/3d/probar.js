const { chromium } = require('playwright');
const [,,html,...ts]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(!m.text().includes('GL Driver'))console.log('C',m.text())});
await p.goto('file://'+__dirname+'/'+html);await p.waitForFunction('window.ready===true',null,{timeout:60000});
for(const t of ts){const s=Date.now();const n=await p.evaluate(t=>window.frame(t),+t);await p.locator('#c').screenshot({path:'p_'+t+'.jpg',type:'jpeg',quality:80});console.log(t,n,Date.now()-s,'ms');}await b.close();})();
