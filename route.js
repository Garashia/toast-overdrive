// Coordinates are local to each act. A prop and the obstacle it affects form
// one cue, so moving a cue also moves its landing, gap and scoring target.
const acts = [
  {
    name:'朝市の大騒動', stop:'朝市', speed:145, length:1870,
    terrain: [],
    cues:[[250,'tray'],[740,'crate',60,29],[1050,'press'],[1380,'awning',70],[1630,'gap',65]]
  },
  {
    name:'高架線の曲乗り', stop:'高架線', speed:157, length:1920,
    terrain:[[190,28],[720,28],[910,48],[1400,48],[1650,0]],
    cues:[[310,'reel'],[820,'wheel',40],[1090,'sign',38],[1430,'reel']]
  },
  {
    name:'工事場の天秤', stop:'工事場', speed:166, length:2020,
    terrain:[[205,33],[710,33],[850,58],[1130,58],[1230,25],[1750,25]],
    cues:[[295,'lever'],[780,'crate',85,36],[1010,'gate',72],[1330,'lever'],[1740,'wheel',42]]
  },
  {
    name:'洗濯日和の空中線', stop:'物干し通り', speed:175, length:2080,
    terrain:[[210,30],[680,30],[880,8],[1030,8],[1230,40],[1720,40]],
    cues:[[310,'hook'],[895,'tray'],[1340,'hook'],[1820,'awning',75]]
  },
  {
    name:'号外、刷り上がり！', stop:'印刷所', speed:181, length:2150,
    terrain:[[230,16],[770,16],[900,48],[1540,48],[1680,8],[2060,8]],
    cues:[[335,'relay'],[860,'gate',70],[1160,'reel'],[1690,'relay']]
  },
  {
    name:'向かい風の屋上', stop:'屋上', speed:188, length:2220,
    terrain:[[225,45],[800,45],[1020,70],[1790,70],[2070,0]],
    cues:[[320,'gust'],[850,'press'],[1160,'sign',40],[1510,'gust'],[1970,'gap',74]]
  },
  {
    name:'時計坂の追いかけっこ', stop:'時計坂', speed:194, length:2350,
    terrain:[[250,65],[400,65],[1050,12],[1200,12],[1420,64],[2150,0]],
    cues:[[295,'chase',710],[600,'crate',58,27],[870,'awning',65],
          [1160,'spring',32],[1215,'gap',146],[1270,'platform',58,16],
          [1480,'chase',680],[1790,'sign',42],[2060,'wheel',42]]
  },
  {
    name:'映写室まであと一息', stop:'映画館', speed:201, length:3540,
    terrain:[[200,22],[750,22],[930,50],[1350,50],[1520,24],[2600,24],[2780,0]],
    cues:[[340,'tray'],[810,'hook'],[1340,'lever'],[1780,'relay'],
          [2280,'gust'],[2650,'chase',605],[2890,'crate',64,30],[3320,'press']]
  }
];
const stages=[], hills=[[0,0]], layout=[];
let routeLength=0;
for(const [i,act] of acts.entries()){
  const start=routeLength;
  routeLength+=act.length;
  stages.push({name:'0'+(i+1)+'  '+act.name,stop:act.stop,speed:act.speed,start,end:routeLength});
  for(const [x,y] of act.terrain)hills.push([start+x,y]);
  hills.push([routeLength,0]);
  for(const [x,type,w,h] of act.cues){
    const at=start+x;
    layout.push([at,type,w??({tray:50,reel:36,hook:40,lever:46,relay:34,gust:130,press:40})[type],h]);
    const follow=(dx,kind,width,height)=>layout.push([at+dx,kind,width,height,at]);
    switch(type){
      case 'tray': follow(57,'gap',147);break;
      case 'reel': follow(172,'crate',56,40);break;
      case 'lever': follow(42,'gap',137);break;
      case 'hook': follow(55,'gap',197);break;
      case 'relay': follow(137,'gap',116);break;
      case 'gust': follow(184,'wheel',40);break;
    }
  }
}
layout.sort((a,b)=>a[0]-b[0]);
const GOAL=routeLength;
const gaps=layout.filter(row=>row[1]==='gap');
function stageAt(x){
  const found=stages.findIndex(stage=>x<stage.end);
  return found<0?stages.length-1:found;
}
function baseY(x){
  for(let i=1;i<hills.length;i++){
    const [b,h]=hills[i],[a,k]=hills[i-1];
    if(x<=b)return G-(k+(h-k)*clamp((x-a)/(b-a),0,1));
  }
  return G;
}
const gapAt=x=>gaps.find(([a,,w])=>x>a&&x<a+w);
const floorAt=x=>gapAt(x)?null:baseY(x);
const isPlatform=o=>o.type==='crate'||o.type==='platform'||o.bridge;
const platformTop=o=>o.floor-o.h;
const overlaps=(o,x,pad=0)=>x>=o.at-pad&&x<=o.at+o.w+pad;
const titles={crate:'木箱にぶつかった',awning:'低い屋根にぶつかった',gap:'足場から落下',sign:'看板にぶつかった',wheel:'歯車にぶつかった',gate:'ゲートにぶつかった',press:'切符にされてしまった',chase:'時間に追いつかれた',reel:'リールに足を取られた',relay:'紙の重さを甘く見た'};
