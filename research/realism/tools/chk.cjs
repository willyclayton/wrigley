const { chromium } = require('/tmp/wrig/pw/node_modules/playwright');
(async()=>{const b=await chromium.connectOverCDP('http://127.0.0.1:9333',{timeout:300000});const [port,y]=process.argv.slice(2);const p=await b.newPage({viewport:{width:800,height:500}});
p.on('pageerror',e=>console.log('[pageerror]',e.stack.slice(0,900)));p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log('[console]',m.text().slice(0,400))});p.on('requestfailed',r=>console.log('[reqfail]',r.url(),r.failure().errorText));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())});
const t=Date.now();await p.goto(`http://127.0.0.1:${port}/app.html?q=0&z=${t}#y=${y}`);
try{await p.waitForFunction(()=>window.engine&&engine.worlds&&engine.worlds.size>0,null,{timeout:150000});console.log('loaded',port,y,Date.now()-t,'ms')}catch(e){console.log('no world',await p.evaluate(()=>({engine:!!window.engine,worlds:window.engine&&engine.worlds&&engine.worlds.size,vis:document.visibilityState,txt:document.body.innerText.slice(0,200)})))}
await p.close();})().then(()=>process.exit(0),e=>{console.log(e.message);process.exit(1)});
