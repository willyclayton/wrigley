// node cmp.cjs out shots.json [port] [only]; one reused tab in the shared Chrome
const { chromium } = require('/tmp/wrig/pw/node_modules/playwright');const fs=require('fs'),{execFileSync,execSync}=require('child_process');
const R='/Users/will.clayton/Desktop/Aside_project/wrigley/';const zz=ms=>new Promise(r=>setTimeout(r,ms));
const busy=()=>{try{return execSync("ps -axo command | grep 'MacOS/Google Chrome ' | grep -- '--remote-debugging-pipe' | grep -v -- '--type=' | grep -v grep").toString().trim().length>0}catch{return false}};
const LK='/tmp/wrig/render.lock';const take=async()=>{for(;;){try{fs.mkdirSync(LK);fs.writeFileSync(LK+'/pid',String(process.pid));return}catch{let d=0;try{const q=+fs.readFileSync(LK+'/pid');try{process.kill(q,0)}catch{d=1}}catch{}if(d)fs.rmSync(LK,{recursive:true,force:true});await zz(1500)}}};process.on('exit',()=>{try{if(+fs.readFileSync(LK+'/pid')===process.pid)fs.rmSync(LK,{recursive:true,force:true})}catch{}});
const give=()=>{try{if(+fs.readFileSync(LK+'/pid')===process.pid)fs.rmSync(LK,{recursive:true,force:true})}catch{}};
(async()=>{const [out,file,port='5181',only]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});let shots=JSON.parse(fs.readFileSync(file));if(only)shots=shots.filter(s=>only.split(',').includes(s.n));
const b=await chromium.connectOverCDP('http://127.0.0.1:9333',{timeout:300000});const p=await b.newPage({viewport:{width:1280,height:800}});let cur='';
p.on('pageerror',e=>console.log('[pageerror]',cur,e.message.slice(0,300)));let k=0;
for(const s of shots){give();if(k)await zz(4000);await take();cur=s.n;let w0=Date.now();while(busy()){if(Date.now()-w0>240000)break;await zz(4000)}if(busy()){console.log('SKIP',s.n,'other job running');continue}
const [w,h]=s.photo?JSON.parse(execFileSync('python3',['-c','import sys,json;from PIL import Image;print(json.dumps(Image.open(sys.argv[1]).size))',R+s.photo]).toString()):[1280,800];
const W=1280,H=Math.round(W*h/w);
try{await p.setViewportSize({width:W,height:H});await p.goto(`http://127.0.0.1:${port}/app.html?q=0&n=${k++}#y=${s.y}${s.extra||''}`);
await p.waitForFunction(()=>window.engine&&engine.worlds&&engine.worlds.size>0,null,{timeout:180000});await zz(4000);
await p.addStyleTag({content:'body > :not(#gl):not(#stage), header, nav, #timeline, #panel, #pad { display: none !important }'});
await p.evaluate(([n,r,W,H,sh,sx])=>{const e=engine,c=e.camera;e.setPad(0,0);e.free=true;e.walking=false;e.controls.enabled=false;c.position.set(n[0],n[2],-n[1]);c.up.set(0,1,0);c.lookAt(n[3],n[5],-n[4]);c.rotateZ(r*Math.PI/180);c.aspect=W/H;c.fov=2*Math.atan(Math.tan(n[6]*Math.PI/360)/c.aspect)*180/Math.PI;c.near=.5;if(sh||sx)c.setViewOffset(W,H,(sx||0)*W,(sh||0)*H,W,H);else c.clearViewOffset();c.updateProjectionMatrix()},[[...s.pos,...s.look,s.hfov],s.roll||0,W,H,s.shift||0,s.shiftX||0]);
await zz(5000);await p.locator('#gl').screenshot({path:`${out}/${s.n}-m.jpg`,type:'jpeg',quality:90,timeout:90000});
if(s.photo)execFileSync('python3',['-c',`
import sys
from PIL import Image
a=Image.open(sys.argv[1]).convert('RGB');m=Image.open(sys.argv[2]).convert('RGB');a=a.resize(m.size);v=m.width>m.height*1.2
o=Image.new('RGB',(m.width,m.height*2+6) if v else (m.width*2+6,m.height),(255,0,255));o.paste(a,(0,0));o.paste(m,(0,m.height+6) if v else (m.width+6,0));o.save(sys.argv[3],quality=88)`,R+s.photo,`${out}/${s.n}-m.jpg`,`${out}/${s.n}.jpg`]);
console.log('ok',s.n,W+'x'+H)}catch(e){console.log('FAIL',s.n,e.message.slice(0,200))}}
await b.close()})().then(()=>process.exit(0),e=>{console.log('FAIL',e.message);process.exit(1)});
