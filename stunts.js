// An action starts in world space. The same time, path and contact points
// drive the rider, the prop, collision and scoring, even between render frames.
const cues = {
  tray:  ['↓','天板に滑り込む','天板でひと滑り'],
  reel:  ['↑','リールに乗る','曲乗りで開通'],
  hook:  ['↑','取っ手に跳びつく','空の近道'],
  lever: ['○','そのまま踏む','天秤ジャンプ'],
  relay: ['→','巻紙を飛ばす','号外の橋'],
  gust:  ['→','風にダッシュ','傘で離陸'],
  chase: ['→','時計から逃げる','時間を振り切った'],
  press: ['○','手を離して直立','切符の中で一服']
};
const takeCount=layout.filter(([,type])=>cues[type]).length;
let availableTakes=takeCount,takes=0,savedTakes=0,caption=null,pursuit=null;
const onRide=()=>p.ride?.type;
const stopped=()=>onRide()==='lever'||onRide()==='press';
const inGust=()=>obstacles.some(o=>o.type==='gust'&&!o.passed&&dist>=o.at&&dist<o.at+130);
function velocity(){
  if(stopped())return 0;
  const drag=!p.ride&&!p.dash&&inGust();
  return speed*(p.stumble>0?.72:drag?.54:1)+(p.dash>0?75:0)+(p.ride?48:0);
}
function award(o){
  if(o.paid)return;
  o.paid=true; takes++;combo++;
  const value=200+Math.min(10,combo)*10;
  bonus+=value;caption={label:cues[o.type][2],value,at:elapsed};
  emit(p.x,p.y-25,12,'#ffd770');wave(p.x,p.y-24,'#fff4ad','burst',35);beep(915,.12);
}
function mount(o){
  p.ride=o;p.rideTime=0;o.passed=true;o.began=elapsed;o.entry=dist;
  o.entryY=p.y;p.jumps=0;p.v=0;p.slide=p.dash=p.landing=p.coyote=0;
  p.grounded=false;p.support=null;p.jumpBuffer=0;
  beep(410,.06);
}
function unmount(launch=0){
  if(p.ride){
    p.ride.released=elapsed;p.ride.exit=dist;p.ride.exitY=p.y;
    p.ride.exitSpeed=velocity();
  }
  p.ride=null;p.rideTime=0;p.grounded=false;p.support=null;
  p.v=launch;p.airTime=0;p.jumps=launch?1:0;p.coyote=launch?0:.10;
  p.launched=!!launch;
}
function actJump(){
  if(stopped()){p.jumpBuffer=.14;return}
  if(p.ride)unmount();
  jump();
}
// The plank and the soles share the same pivot during anticipation and launch.
function leverAngle(t){
  const pull=clamp(t/.18,0,1),kick=clamp((t-.18)/.09,0,1);
  return .13*pull-.68*kick+.55*clamp((t-.34)/.35,0,1);
}
function advanceRide(dt){
  const o=p.ride;
  if(!o)return;
  p.rideTime+=dt;
  const t=p.rideTime,d=dist-o.at,y=baseY(dist);
  if(stopped()){
    if(!o.struck&&t>=.20){
      o.struck=true;shake=2;beep(165,.1,'square');
      dust(p.x,p.y,10);
      if(o.type==='press')award(o);
    }
    if(o.type==='lever'){
      const a=leverAngle(t);
      p.y=o.floor-2+Math.tan(a)*(d+7)-4/Math.cos(a);
      if(t>=.27){
        award(o);unmount(-421);p.airTime=.05;beep(695,.14);wave(p.x,p.y,'#89ffe2','burst',48);
      }
    }else if(t>=.46){unmount();land(y,'deck',0)}
    return;
  }
  // Never teleport to the handhold or wheel at contact.
  const blend=clamp(t/.105,0,1),ease=blend*(2-blend);
  let target,end;
  switch(o.type){
    case 'tray': target=y-6+Math.sin(d*.08);end=236;break;
    case 'hook': target=y-35-25*Math.sin(Math.PI*clamp(d/282,0,1));end=278;break;
    case 'reel': target=y-34;end=246;break;
    case 'gust': target=y-77*Math.sin(Math.PI*clamp((d-(o.entry-o.at))/(292-(o.entry-o.at)),0,1));end=292;break;
  }
  p.y=o.entryY+(target-o.entryY)*ease;
  if(d<end)return;
  award(o);
  if(o.type==='reel'||o.type==='hook')unmount(-115);
  else {unmount();land(y,'deck',138)}
}
// Start a chain only on contact. Missing one leaves the regular platformer
// route (e.g. a double jump), never a free success for just passing a prop.
function interact(o){
  const d=dist-o.at,alt=o.floor-p.y;
  if(o.type==='relay'&&o.sent&&!o.folded&&dist-o.kicked>=87){
    o.folded=true;
    const gap=obstacles.find(a=>a.parent===o.at);
    if(gap){
      gap.bridge=true;gap.h=0;gap.floor=baseY(gap.at);
      dust(gap.x,gap.floor,9);award(o);
    }
  }
  if(o.passed||p.ride)return;
  if(o.type==='chase'){
    if(d>=0&&d<o.w){pursuit=o;o.passed=true;o.lead=89;beep(160,.18)}
    return;
  }
  if(o.type==='gust'){
    if(d<0)return;
    if(d<=125&&p.dash>0&&p.grounded){mount(o);return}
    if(d>130)o.passed=true;
    return;
  }
  if(d< -6||d>o.w+6)return;
  switch(o.type){
    case 'tray':
      if(d>=14&&p.grounded&&p.slide>0)mount(o);
      break;
    case 'lever':
      if(d>=10&&p.grounded)mount(o);
      break;
    case 'hook':
      if(d>=12&&!p.grounded&&alt>=23&&alt<=78)mount(o);
      break;
    case 'reel':
      if(d>=16&&!p.grounded&&alt>=24&&alt<=74)mount(o);
      else if(d>18&&alt<24){
        o.passed=true;
        if(p.dash>0)breakObject(o);else hurt(titles.reel);
      }
      break;
    case 'relay':
      if(alt<30){
        o.passed=true;
        if(p.dash>0){
          o.sent=true;o.kicked=dist;emit(o.x,o.floor-20,12,'#f9e9af');beep(530);
        }else hurt(titles.relay);
      }
      break;
    case 'press':
      if(d>=20){
        o.passed=true;o.began=elapsed;
        if(p.grounded&&!p.dash&&!p.slide)mount(o);
        else if(!p.grounded||p.dash>0)hurt(titles.press);
      }
      break;
  }
}
function advanceClock(dt,move){
  if(!pursuit)return;
  const o=pursuit;
  o.lead+=move-(speed+19)*dt;
  if(o.lead<=39||dist>=o.at+o.w){
    pursuit=null;o.finished=elapsed;o.lastX=dist-o.lead;
    if(o.lead<=39)hurt(titles.chase);else award(o);
    emit(p.x-o.lead+21,p.y-20,18,'#ffc080','shard');
  }
}
function stuntPose(){
  if(onRide()==='reel'&&p.y<baseY(dist)-38)return 'jump';
  if(p.ride)return ({tray:'skid',reel:'balance',hook:'hang',gust:'hang',lever:'brace',press:'still'})[p.ride.type];
  if(p.dash)return 'dash';
  if(p.slide&&p.grounded)return 'slide';
  if(!p.grounded)return 'jump';
  if(p.stumble>0)return 'trip';
  if(p.landing>0)return 'brace';
  return 'run';
}
function hint(z,anchor){
  if(state!=='run')return;
  let ahead=obstacles.find(o=>!o.passed&&!o.destroyed&&o.type!=='platform'&&o.at!==p.support&&
    !(o.type==='spring'&&o.triggered)&&o.at+o.w>dist+4&&!o.bridge&&
    !(o.parent!=null&&(o.parent===p.ride?.at||obstacles.some(a=>a.at===o.parent&&a.sent))));
  const ride=onRide();
  if(ride||p.launched&&ahead?.type==='gap')ahead=null;
  if(pursuit){
    const size=clamp((pursuit.lead-39)/66,0,1);
    rect(12,79,108,23,'#171932ef');text('→  時計を振り切れ',18,92,'#ffeab1',10);
    rect(18,96,96,3,'#693850');rect(18,96,96*size,3,size<.4?'#ff8670':'#91ffe2');
  }
  if(caption&&elapsed-caption.at<.92){
    const v=caption;
    g.save();g.globalAlpha=clamp((.92-elapsed+v.at)*5,0,1);
    rect(228,62,184,23,'#201c35ed');rect(228,62,3,23,'#ffce62');
    text('★ '+v.label+'  +'+v.value,320,78,'#ffe8a5',11,'center');g.restore();
  }
  if(!ahead)return;
  const distance=Math.max(0,ahead.at-dist),sec=distance/Math.max(1,velocity());
  if(distance>Math.max((W-anchor)/z-12,speed*1.7))return;
  const type=ahead.type;
  const [glyph,label]=cues[type]||({
    crate:['↑','跳ぶ・踏める'],wheel:['↑','ジャンプ'],gap:['↑',ahead.w>102?'二段跳び':'ジャンプ'],
    awning:['↓','スライド長押し'],gate:['↓','スライド長押し'],sign:['→','ダッシュで破壊'],spring:['○','バネに乗る']
  })[type];
  const hold=glyph==='○';
  const beat=type==='gap'?.25:type==='chase'?.3:glyph==='↓'||glyph==='→'?.47:.38;
  const active=hold||sec<beat;
  const accent=active?'#9effdb':'#ffcf53',x=W-169,y=61;
  rect(x,y,157,38,'#161a2bef');rect(x,y,3,38,accent);
  text(glyph,x+19,y+25,accent,20,'center');text(label,x+35,y+16,'#fff4dd',12);
  text(hold?'操作せず待つ':active?'今！':sec.toFixed(1)+'s',x+35,y+31,accent,10);
  rect(x+108,y+28,40,3,'#49475e');rect(x+108,y+28,40*clamp(1-sec/1.7,0,1),3,accent);
}
