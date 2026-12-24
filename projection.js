// Scene art in world units. Objects behind and in front of Aoi share anchors.
const brass='#ffca6b', mint='#89f4d3', paper='#fff0c7', border='#281e38', berry='#bd455c';
function disc(x,y,r,c){ellipse(x,y,r,r,c)}
function stripe(x,y,w,c){
  rect(x,y,w,4,border);
  for(let i=1;i<w-3;i+=6)rect(x+i,y+1,3,2,c);
}
function reel(x,y,r,angle,clock=false){
  g.save();g.translate(x,y);g.rotate(angle);
  for(const [scale,c] of [[1,border],[.93,clock?berry:'#628caa'],[.84,brass],[.76,border],[.67,clock?paper:'#394366']])disc(0,0,r*scale,c);
  for(let i=0;i<(clock?12:5);i++){
    if(clock)rect(-1,-r*.64,2,r*.13,border);
    else {disc(0,-r*.46,r*.174,'#15182a');disc(0,-r*.48,r*.12,mint)}
    g.rotate(2*Math.PI/(clock?12:5));
  }
  if(clock){
    line(-3,4,3,-r*.48,border,3);line(0,0,r*.34,4,berry,3);
    for(let i=0;i<2;i++){rect(-17,-r-4,9,6,border);rect(-16,-r-4,7,3,brass);g.scale(-1,1)}
  }
  disc(0,0,r*.18,border);disc(0,0,r*.1,brass);g.restore();
}
function tray(x,y,t){
  rect(x-23,y-3,46,4,border);rect(x-21,y-2,42,2,'#c35540');
  rect(x-19,y,38,5,border);rect(x-18,y,36,3,'#96c1d6');
  rect(x-14,y+1,25,1,paper);rect(x-18,y-4,36,2,brass);
  for(let i of [-1,1]){rect(x+19*i-3,y-7,6,6,border);rect(x+19*i-2,y-6,4,3,brass)}
  // A slice bounces on the end like an unfastened passenger.
  g.save();g.translate(x-15,y-7-Math.abs(Math.sin(t*12))*5);g.rotate(.25);
  rect(-4,-5,8,8,'#853742');rect(-5,-6,10,4,'#a95638');rect(-3,-5,6,7,'#ffdfa0');rect(-2,-4,4,4,paper);g.restore();
}
function cable(x,y,x0,y0,at){
  line(x0,y0,x,y,border,2.5);line(x0+.7,y0,x+.7,y,brass,1);
  reel(x0,y0,7,at*.06);
  rect(x-4,y-6,8,7,border);rect(x-2,y-5,4,4,brass);
  rect(x-10,y-1,20,4,border);rect(x-9,y,18,2,mint);
}
function umbrella(x,y){
  const tip=y-21;
  line(x,tip,x,y,brass,2);rect(x-7,y-1,15,3,border);rect(x-6,y,13,1,brass);
  for(let j=-29;j<=29;j++){
    const h=Math.sqrt(1-(j/29)**2),k=(j+30)%12;
    rect(x+j,tip-14*h-2,1,13*h+3+Math.sin(k*.26)*3,border);
    rect(x+j,tip-14*h,1,11*h+1+Math.sin(k*.26)*3,Math.floor((j+30)/12)%2?paper:berry);
  }
  disc(x,tip-16,2,brass);
}
function palmFan(x,y){
  rect(x-3,y-38,6,38,border);rect(x-14,y-4,28,4,border);rect(x-11,y-4,22,2,brass);
  g.save();g.translate(x,y-40);disc(0,0,25,border);disc(0,0,23,'#8cbccc');disc(0,0,21,'#2d3a58');
  g.rotate(elapsed*12);
  for(let i=0;i<4;i++){ellipse(4,-10,6,9,'#57b9b0');ellipse(3,-13,4,5,mint);g.rotate(Math.PI/2)}
  disc(0,0,6,border);disc(0,0,4,brass);g.restore();
}
function punch(o,t){
  const x=o.x+20,y=o.floor;
  const q=o.began==null?clamp((160-o.at+dist)/160,0,1)*.12:
    clamp(t/.20,0,1)**2*(1-clamp((t-.37)/.18,0,1));
  const bottom=y-105*(1-q);
  // A brass perforator cuts out a life-size ticket. The print remains
  // on the conveyor after the jaws release.
  for(const a of [-1,1]){
    let px=x+a*49;
    rect(px-4,y-136,8,136,border);rect(px-2,y-136,4,134,'#9a6558');
    for(let j=1;j<10;j++)rect(px-2,y-j*12,4,4,brass);
  }
  rect(x-24,y-2,48,3,mint);
  if(o.struck&&o.type==='press'){
    rect(x-18,y-56,36,56,brass);rect(x-16,y-54,32,51,'#faddab');
    for(let i=0;i<6;i++){rect(x-18,y-i*10-4,3,2,border);rect(x+15,y-i*10-4,3,2,border)}
    if(t>.42){
      // The ticket keeps a second, entirely unhurried Aoi.
      sprite(x,y-15,'still',t,.62);
      text('AOI',x,y-5,berry,9,'center');
    }
  }
  for(let i=-1;i<=1;i+=2){
    const a=x+(i<0?-45:19);
    rect(a,bottom-82,26,82,border);rect(a+2,bottom-80,22,76,berry);
    rect(a+5,bottom-65,16,57,'#952f50');rect(a+8,bottom-64,4,44,'#e7786f');
    stripe(a+1,bottom-7,24,brass);
  }
  rect(x-50,bottom-96,100,39,border);rect(x-48,bottom-93,96,33,'#914668');
  rect(x-43,bottom-89,86,24,border);stripe(x-42,bottom-65,84,brass);
  text('T I C K E T',x,bottom-72,paper,11,'center');
  if(!o.passed){rect(x-17,y-9,34,7,'#1d373f');text('○',x,y-12,mint,16,'center')}
}
function prop(o){
  const {x,w,floor:y}=o,d=dist-o.at,t=elapsed-(o.began??elapsed);
  const aboard=p.ride===o;
  const after=elapsed-o.released,looseX=x+(o.exit-o.at)+o.exitSpeed*after;
  g.save();
  switch(o.type){
    case 'tray':
      if(aboard)tray(p.x,p.y+2,t);
      else if(!o.began)tray(x+14,y-4,0);
      else if(after<.85){
        const slip=looseX+after*105;
        g.save();g.translate(slip,y-4-30*Math.sin(after*4));
        g.rotate(after*10);tray(0,0,t);g.restore();
      }
      for(let j=0;j<12;j++){
        const yy=y+13+Math.sin(j+elapsed*9)*2;
        rect(x+57+j*12,yy,13,47,'#934452');rect(x+57+j*12,yy,13,3,'#ff9874');
        rect(x+59+j*12,yy+2,6,1,'#ffdf8c');
      }
      if(!o.passed)text('↓',x+22,y-23,mint,15,'center');
      break;
    case 'reel':
      if(!o.began||aboard){
        const u=aboard?p.x:x+17;
        reel(u,baseY(aboard?dist:o.at)-17,17,aboard?d/17:0);
        if(!aboard)text('↑',u,y-39,mint,14,'center');
      }else if(after<1.0){
        const roll=looseX+after*125;
        reel(roll,baseY(dist+roll-p.x)-17+Math.max(0,after-.55)**2*550,17,d/17);
      }
      break;
    case 'hook':{
      const end=x+282;
      line(x-30,y-117,end+33,y-117,border,4);stripe(x-25,y-120,330,brass);
      for(const u of [x-5,end+12]){
        rect(u-2,y-120,4,120,'#423356');rect(u-5,y-121,10,6,brass);
      }
      if(aboard)cable(p.x,p.y-52,p.x+14*Math.sin((d-130)*.02),y-117,d);
      else{
        const pos=o.began?Math.min(end,looseX):x+12;
        const swing=o.began?Math.sin(after*13)*15*Math.exp(-after*3):0;
        cable(pos+swing,o.began?y-87:y-104,pos,y-117,0);
        if(!o.passed)text('↑',pos,y-63,mint,16,'center');
      }
      break;
    }
    case 'lever':{
      const q=clamp(t/.18,0,1)**2,angle=leverAngle(t);
      const a=x-34;
      const landing=y-2-27*Math.tan(angle)-4/Math.cos(angle);
      const bottom=y-78+q*(landing-y+78);
      line(a,y-122,a,bottom-24,border,3);
      rect(a-13,bottom-28,26,28,border);rect(a-11,bottom-26,22,22,'#687692');
      text('1t',a,bottom-11,paper,12,'center');stripe(a-10,bottom-5,20,brass);
      g.save();g.translate(x-7,y-2);g.rotate(angle);
      rect(-42,-4,83,8,border);rect(-41,-3,81,4,brass);rect(7,-5,31,4,mint);
      g.restore();disc(x-7,y-1,5,border);disc(x-7,y-1,2,paper);
      if(!o.passed)text('○',x+16,y-14,mint,12,'center');
      break;
    }
    case 'relay':{
      const f=o.sent?clamp((dist-o.kicked-51)/36,0,1):0;
      const u=o.sent?x+16+Math.min(105,(dist-o.kicked)*2.1):x+16;
      if(o.folded){disc(x+124,y-5,6,border);disc(x+124,y-5,4,paper)}else{disc(u,y-16,16,border);disc(u,y-16,14,paper);disc(u,y-16,10,'#b47b62');disc(u,y-16,8,'#ffddaa');disc(u,y-16,4,border)}
      g.save();g.translate(x+137,y);g.rotate(f*Math.PI/2);
      rect(0,-116,10,116,border);rect(1,-114,8,113,'#ffde99');rect(0,-116,2,116,mint);
      for(let j=1;j<13;j++){rect(4,-j*8,4,3,'#7b384b');rect(4,-j*8+4,3,1,border)}
      g.restore();
      if(!o.sent){text('→',u,y-38,brass,16,'center');text('号外',x+139,y-120,paper,10,'center')}
      break;
    }
    case 'gust':{
      palmFan(x+162,y+3);
      if(!o.began&&d<150){
        for(let j=0;j<13;j++){
          let px=x+138-wrap(j*37+elapsed*230,176),py=y-12-j*5;
          line(px,py,px-(j%3)*11-6,py+2,'#e1f7ffff',1);
          if(j%4===0)rect(px-9,py,4,3,paper);
        }
        umbrella(x+21,y-7);
      }
      if(aboard)umbrella(p.x,p.y-52);
      else if(after<.9)umbrella(looseX-375*after,o.exitY-52-133*after);
      break;
    }
    case 'press':punch(o,t);break;
    case 'chase':{
      const ft=elapsed-o.finished;
      if(o===pursuit||ft>=0&&ft<.45){
        const px=o===pursuit?p.x-o.lead:p.x+o.lastX-dist;
        const py=baseY(dist-o.lead)-30+(o===pursuit?0:ft*ft*960);
        for(let j=2;j>=1;j--)reel(px-j*44,py+10,19,elapsed*9);
        reel(px,py,31,elapsed*6,true);
      }
      if(!o.passed)text('→',x,y-23,brass,16,'center');
      break;
    }
  }
  g.restore();
}
function frontProp(){
  if(onRide()==='tray'){
    rect(p.x-21,p.y-2,42,3,border);rect(p.x-20,p.y-2,40,1,brass);
  }
  if(onRide()==='hook'||onRide()==='gust'){
    rect(p.x-7,p.y-53,14,2,border);rect(p.x-6,p.y-53,12,1,mint);
  }
}

// Local landmarks for the four new districts.
function district(d,t){
  const palette=palettes[chapter],ink=palette[5],tint=palette[2];
  g.save();
  for(let j=0;j<5;j++){
    const x=wrap(j*198-d*(flowEnabled?.68:.31),990)-170;
    if(chapter===3){
      const h=116+(j%3)*22;
      rect(x,h,5,180,ink);
      for(let k=0;k<10;k++){
        const xx=x+k*20,yy=h+Math.sin(k*.314)*19;
        line(xx,yy,xx+20,h+Math.sin((k+1)*.314)*19,ink,1.5);
        if(k%2){
          const c=['#f4c198','#63c7c3','#cd7182'][k%3];
          const dx=Math.round(Math.sin(t*3+k)*3);
          rect(xx,yy,17,7,c);rect(xx+3+dx,yy+6,12,16,c);rect(xx+4+dx,yy+17,11,2,tint);
          rect(xx+3,yy-1,2,5,ink);
        }
      }
    }else if(chapter===4){
      rect(x,165,180,96,ink);rect(x+7,175,166,38,'#a25057');
      text('MORNING   POST',x+90,201,'#ffd298',18,'center');
      for(let i=0;i<3;i++)reel(x+38+i*42,237,19,t*(i%2?2:-2));
      for(let i=0;i<2;i++){rect(x+i*32+96,108+i*15,18,57,ink);rect(x+i*32+94,108+i*15,22,6,'#d47769')}
    }else if(chapter===5){
      rect(x,127,6,138,ink);
      g.save();g.translate(x+3,127);g.rotate(t*.94+j);
      for(let i=0;i<3;i++){rect(-2,0,4,64,'#c7bed0');rect(0,24,6,27,'#b59fbe');g.rotate(2*Math.PI/3)}
      disc(0,0,7,ink);disc(0,0,3,tint);g.restore();
    }else{
      rect(x,130,86,165,ink);
      for(let i=0;i<9;i++)rect(x+5*i,130-4*i,86-i*10,6,ink);
      rect(x-4,132,94,5,'#af6858');
      disc(x+43,181,36,'#955553');disc(x+43,181,32,'#eab576');
      g.save();g.translate(x+43,181);g.rotate(j+t*.2);
      for(let i=0;i<12;i++){rect(-1,-29,2,6,ink);g.rotate(Math.PI/6)}
      line(0,0,0,-22,ink,3);line(0,0,-14,6,ink,3);g.restore();
    }
  }
  g.restore();
}

// Print texture is applied once to the colour canvas before optional WebGL.
// Separate deterministic grain keeps gameplay and scenery RNG independent.
let filmEnabled=true,grainPattern;
function filmUI(){
  const b=$('film');
  try{filmEnabled=localStorage.getItem('toastFilm')!=='0'}catch{}
  function refresh(){b.textContent='フィルム '+(filmEnabled?'ON':'OFF');b.setAttribute?.('aria-pressed',String(filmEnabled))}
  b.onclick=()=>{filmEnabled=!filmEnabled;try{localStorage.setItem('toastFilm',filmEnabled?'1':'0')}catch{}refresh()};
  refresh();
}
function filmPass(t){
  if(!filmEnabled)return;
  if(!grainPattern){
    const tile=document.createElement('canvas');tile.width=156;tile.height=114;
    const c=tile.getContext('2d');
    let s=712;
    for(let i=0;i<4500;i++){
      s=Math.imul(s,1664525)+1013904223|0;
      c.fillStyle=s<0?'#33153033':'#ffecca4d';
      c.fillRect((s>>>8)%156,(s>>>18)%114,1,1);
    }
    grainPattern=g.createPattern(tile,'repeat');
  }
  const k=reducedMotion?0:Math.floor(t*18);
  g.save();
  const tint=g.createLinearGradient(0,0,W,H);
  tint.addColorStop(0,'#ff944026');tint.addColorStop(.38,'#ffc25d0c');tint.addColorStop(1,'#81215a1e');
  g.fillStyle=tint;g.fillRect(0,0,W,H);
  g.save();g.translate(-wrap(k*73,156),-wrap(k*53,114));g.fillStyle=grainPattern;
  g.globalAlpha=.31;g.fillRect(0,0,W+156,H+114);g.restore();
  if(!reducedMotion){
    if(k%53<8)rect(481+(k%3)*.5,8,1,H-16,'#ffe4be38');
    if(k%107<19)rect(68+Math.round(Math.sin(k/4)*2),0,1,H,'#50234332');
    for(let i=0;i<8;i++){
      const px=wrap(13*k*k+i*79,W),py=wrap(k*33+i*i*23,H);
      rect(px,py,i%3?1:2,1,i%2?'#fff4c78a':'#1b162987');
    }
  }
  for(const x of [0,W-7]){
    rect(x,0,7,H,'#1b1329bc');
    for(let j=-1;j<25;j++)rect(x+2,j*16+3,3,7,'#e9be9a70');
  }
  g.restore();
}
