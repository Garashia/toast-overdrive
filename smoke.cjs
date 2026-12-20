const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const noop=()=>{}; const context=new Proxy({}, {get:(_,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):noop,set:()=>true});
const elems=new Map();function element(id){if(!elems.has(id))elems.set(id,{textContent:'',innerHTML:'',style:{},classList:{add:noop,remove:noop},addEventListener:noop,getContext:()=>context});return elems.get(id)}
const sandbox={Image:class{},document:{createElement:()=>({getContext:()=>context}),getElementById:element,addEventListener:noop,querySelectorAll:()=>[]},window:{},localStorage:{getItem:()=>null,setItem:noop},performance:{now:()=>0},requestAnimationFrame:noop,addEventListener:noop,console,Math};
vm.createContext(sandbox);vm.runInContext(src,sandbox);
const run=s=>vm.runInContext(s,sandbox);
run('draw(0,.016);start();draw(1,.016);jump();tick(.016);draw(1,.016)');assert(run('p.y<G&&p.jumps===1'));run('jump()');assert.equal(run('p.jumps'),2);run('action("dash")');assert(run('p.dash>0&&charge<1'));run('pause()');assert.equal(run('state'),'pause');run('pause()');assert.equal(run('state'),'run');
for(const type of ['crate','awning','gap','sign','wheel','gate'])run('obstacle({type:'+JSON.stringify(type)+',x:300,w:55},1)');
run('start();for(let i=0;i<250&&state==="run";i++)tick(1/60)');assert.equal(run('state'),'dead');run('start();for(let i=0;i<85;i++)tick(1/60);jump();for(let i=0;i<19;i++)tick(1/60);jump();for(let i=0;i<45&&state==="run";i++)tick(1/60)');assert(run('combo>=1'));console.log('Smoke tests passed: title/render, jump, double jump, dash, pause, all hazard drawing, collision, retry, clearance.');
