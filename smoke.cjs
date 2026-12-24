// No browser or npm dependencies. Execute the production scripts, in page order.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8');
const noop=()=>{};
function gamePage(file){
  const ctx=new Proxy({}, {get:(_,k)=>k==='createLinearGradient'||k==='createRadialGradient'
    ?()=>({addColorStop:noop}):['getImageData','createImageData'].includes(k)?()=>({data:new Uint8ClampedArray(144*144*4)}):noop,set:()=>true});
  const nodes=new Map(),storage=new Map();
  function make(){return {textContent:'',innerHTML:'',style:{},dataset:{},classList:{add:noop,remove:noop,toggle:noop},
    append:noop,replaceChildren:noop,addEventListener:noop,getContext:()=>ctx}}
  function element(id){if(!nodes.has(id))nodes.set(id,make());return nodes.get(id)}
  const sandbox={Image:class{},document:{createElement:make,getElementById:element,addEventListener:noop,querySelectorAll:()=>[]},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},performance:{now:()=>0},
    requestAnimationFrame:noop,addEventListener:noop,console,Math,assert};
  sandbox.window=sandbox;
  vm.createContext(sandbox);
  const run=source=>vm.runInContext(source,sandbox);
  for(const [,path,inline] of read(file).matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g))run(path?read(path):inline);
  return run;
}
const run=gamePage('index.html');
run(`
  function steps(n){for(let i=0;i<n&&state==='run';i++)tick(STEP)}
  function until(x){while(dist<x&&state==='run'&&elapsed<120)tick(STEP)}
  assert.equal(stages.length,8);
  assert.equal(takeCount,24);
  assert.equal(Object.values(AOI_STUNTS.clips).flat().length,19);
  assert.equal(AOI_STUNTS.cell,AOI_ASSET.cell);
  atlasReady=extraReady=true;
  draw(0,.016);start();jump();steps(2);assert(p.y<G&&p.jumps===1);
  jump();assert.equal(p.jumps,2);action('dash');assert(p.dash>0&&charge<1);
  pause();assert.equal(state,'pause');pause();assert.equal(state,'run');
  $('film').onclick();assert(!filmEnabled);draw(0,.016);$('film').onclick();assert(filmEnabled);
  for(const [at,type,w,h] of layout)obstacle({at,type,w,h,x:300,floor:baseY(at)},1);
  // A new game has three hearts. No input must eventually exhaust them.
  start();steps(1800);assert.equal(state,'dead');
  start(true);assert.equal(p.hp,3);assert.equal(takes,0);
  until(215);action('slide');until(330);assert.equal(onRide(),'tray');
  const ride=p.ride;pause();steps(50);assert.equal(p.ride,ride);pause();
  action('jump');assert(!p.ride&&p.v<0);assert.equal(takes,0);
  for(let i=0;i<stages.length;i++){
    pause();$('route'+i).onclick();assert(practice);
    assert.equal(dist,stages[i].start);assert.equal(chapter,i);assert.equal(p.hp,3);
    assert(!p.ride&&!pursuit);draw(1,.016);
  }
  assert.equal(availableTakes,7);
  start();until(250);steps(100);assert.equal(p.hp,2);
  // Same inputs at the same wall-clock instants for four display rates.
  const paint=draw;draw=()=>{};
  let expected;
  for(const hz of [30,60,120,144]){
    start();last=0;
    for(let i=1;i<=hz*4;i++){
      loop(i*1000/hz);
      if(i===1.5*hz)action('slide');
      if(i===3.5*hz)action('jump');
    }
    const result=[elapsed,dist,p.y,score,takes,runPhase,p.hp];
    if(!expected)expected=result;
    assert.deepEqual(result,expected);assert.equal(takes,1);
  }
  draw=paint;
  // Drive only through action(), with no player or obstacle state edits.
  const actions={crate:'jump',reel:'jump',wheel:'jump',hook:'jump',gap:'jump',
    sign:'dash',gust:'dash',chase:'dash',relay:'dash',gate:'slide',awning:'slide',tray:'slide'};
  const lead={crate:.30,reel:.27,hook:.28,wheel:.28,gap:.16,sign:.30,chase:-.12,
    relay:.27,gust:.14,gate:.23,awning:.18,tray:.22};
  const inputs=layout.filter(([,type,w,,parent])=>parent==null&&actions[type]&&!(type==='gap'&&w>120));
  let next=0,lastAct=-1;
  const clips=new Set();
  start();
  for(let i=0;state==='run'&&i<120*150;i++){
    if(next<inputs.length){
      const [at,k]=inputs[next];
      if(at-dist<speed*lead[k]){action(actions[k]);next++}
    }
    tick(STEP);
    assert.equal(p.hp,3,'unexpected damage at '+dist);
    if(chapter!==lastAct||!clips.has(stuntPose())||i%100===0){
      lastAct=chapter;clips.add(stuntPose());draw(elapsed,.016);
    }
    if(onRide()==='reel'&&p.rideTime>.12)assert(Math.abs(p.y+34-baseY(dist))<.001);
    if(p.support!=='deck'&&p.grounded)assert(obstacles.some(o=>o.at===p.support));
  }
  assert.equal(state,'win');assert.equal(takes,takeCount);assert.equal(next,inputs.length);
  for(const clip of ['hang','balance','skid','still','brace','run','slide','dash','jump'])assert(clips.has(clip),clip);
  // Snap controls to the common 1/6 s boundaries and replay all eight
  // acts on each simulated display. Only presentation is skipped here.
  draw=()=>{};
  let replay;
  for(const hz of [30,60,120,144]){
    start();last=0;next=0;
    for(let i=1;i<=hz*150&&state==='run';i++){
      loop(i*1000/hz);
      if(i%(hz/6)===0&&next<inputs.length){
        const [at,k]=inputs[next];
        if(at-dist<speed*(lead[k]+1/12)){action(actions[k]);next++}
      }
      assert.equal(p.hp,3,'replay damage at '+dist+' ('+hz+'Hz)');
    }
    assert.equal(state,'win');assert.equal(takes,takeCount);
    const result=[elapsed,dist,p.y,score,takes,runPhase,p.hp];
    if(!replay)replay=result;
    assert.deepEqual(result,replay);
  }
  draw=paint;
  console.log('8 acts, '+takes+' takes, no damage, '+score+' points. Display timing matches at 30/60/120/144 Hz.');
`);
// A 50 ms preview frame on a 16 ms screen must not become a 64 ms frame.
gamePage('studio.html')(`
  groups.run=[blank(),blank(),blank()];clip().forEach(f=>f.ms=50);
  $('loop').checked=true;toggle();animate(64);animate(112);assert.equal(playIndex,2);
  animate(160);assert.equal(playIndex,0);assert.equal(last,150);
  console.log('Studio preserves partial-frame time.');
`);
