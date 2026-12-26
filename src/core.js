
function rng32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* Vitesses de saut selon la vitesse (0,5x..4x), rapportées au cube 1x = 11,18 */
var CUBEJ=[10.62,11.18,11.42,11.23,11.23],BALLJ=[3.186,3.354,3.426,3.369,3.369],ROBJ=[5.31,5.59,5.71,5.615,5.615];
function spIdx(v){var b=1,d=1e9;for(var i=0;i<SPEEDS.length;i++){var e=Math.abs(SPEEDS[i]-v);if(e<d){d=e;b=i;}}return b;}
function nearSpeed(v){var b=SPEEDS[1],d=1e9;for(var i=0;i<SPEEDS.length;i++){var e=Math.abs(SPEEDS[i]-v);if(e<d){d=e;b=SPEEDS[i];}}return b;}

function mkAdder(objs){
  return {
    S:function(x,n,y,rr){for(var i=0;i<n;i++)objs.push(['S',x+i,y,rr?1:0]);},
    B:function(x,y,w,h){for(var i=0;i<w;i++)for(var j=0;j<h;j++)objs.push(['B',x+i,y+j]);},
    G:function(x,w){for(var i=0;i<w;i++)objs.push(['G',x+i,0]);},
    P:function(x,y,k,rr){objs.push(['P',x,y,k,rr?1:0]);},
    O:function(x,y,k){objs.push(['O',x,y,k]);},
    W:function(x,y){objs.push(['W',x,y]);},
    T:function(x,y,k,v,tall){objs.push(['T',x,y,k,v,tall?1:0]);}
  };
}

/* Segments de niveau : chacun pose des obstacles à partir de x (en blocs) et renvoie sa largeur. */
var CHUNKS={
  spk:function(c,x,r){var n=1+((r()*3)|0);c.S(x,n,0);return n;},
  twin:function(c,x,r){var a=1+((r()*2)|0),b=1+((r()*2)|0),d=4+((r()*2)|0);c.S(x,a,0);c.S(x+d,b,0);return d+b;},
  pit:function(c,x,r){var k=2+((r()*2)|0);c.G(x,k);return k;},
  blk:function(c,x,r){c.B(x,0,1,1);if(r()<0.45)c.S(x,1,1);return 1;},
  plat:function(c,x,r){var L=2+((r()*3)|0),g=2+((r()*2)|0),n=1+((r()*2)|0);c.B(x,0,L,1);c.S(x+L+g,n,0);return L+g+n;},
  step:function(c,x){c.B(x,0,2,1);c.S(x+2,2,0);c.B(x+4,0,1,2);return 5;},
  pad:function(c,x,r){var n=2+((r()*2)|0);c.P(x,0,'y');c.S(x+2,n,0);return 7;},
  hop:function(c,x){c.B(x,0,1,1);c.S(x+1,3,0);c.B(x+4,0,1,1);c.S(x+5,3,0);c.B(x+8,0,1,1);return 9;},
  ladder:function(c,x){c.B(x,0,1,1);c.S(x+1,3,0);c.B(x+4,0,1,2);c.S(x+5,3,0);c.B(x+8,0,1,3);return 9;},
  tri:function(c,x){c.G(x,2);c.G(x+5,2);c.G(x+10,2);return 12;},
  pitorb:function(c,x,r){var k=5+((r()*2)|0);c.G(x,k);c.O(x+1,2,'y');return k;},
  orbspk:function(c,x){c.S(x,5,0);c.O(x+2,2,'y');return 5;},
  blkspk:function(c,x){c.B(x,0,2,1);c.S(x+2,3,0);return 5;},
  saw:function(c,x,r){c.W(x,0);if(r()<0.5)c.W(x+4,0);return 5;},
  saw2:function(c,x){c.W(x,0);c.S(x+4,2,0);return 6;},
  pitspk:function(c,x){c.G(x,3);c.S(x+6,2,0);return 8;},
  redspk:function(c,x){c.S(x,6,0);c.O(x+2,2,'r');return 6;},
  orbchain:function(c,x){c.G(x,9);c.O(x+1,2,'y');c.O(x+6,2,'y');return 9;},
  flip:function(c,x){c.T(x,0,'grav',-1,1);c.S(x+8,2,7,1);c.S(x+13,1,7,1);c.T(x+17,0,'grav',1,1);return 22;},
  flip2:function(c,x){c.P(x,0,'b');c.S(x+9,2,7,1);c.P(x+14,7,'b',1);return 20;},
  fast:function(c,x,r){
    c.T(x,0,'speed',3,1);
    var safe=['spk','pit','plat','pad','tri','pitorb','orbspk','redspk','pitspk'],p=x+10,n=3+((r()*3)|0);
    for(var i=0;i<n;i++){var nm=safe[(r()*safe.length)|0];var w=CHUNKS[nm](c,p,r);p+=w+8+((r()*3)|0);}
    c.T(p,0,'speed',2,1);
    return p-x+1;
  }
};

var LEVELS=[
  {id:'neon',name:'Néon',diff:'Facile',lvl:1,speed:10.39,length:300,seed:6,hue:190,span:80,tol:5,gap:[6,9],intro:18,root:55,
   bass:[0,0,7,5,0,0,10,7],pool:['spk','spk','pit','blk','plat','step','pad','saw']},
  {id:'pulse',name:'Pulse',diff:'Normal',lvl:2,speed:12.91,length:400,seed:1,hue:305,span:70,tol:4,gap:[6,9],intro:18,root:62,
   bass:[0,3,7,3,0,5,8,5],pool:['spk','twin','pit','blk','plat','step','pad','hop','tri','saw','saw2','pitspk']},
  {id:'vertige',name:'Vertige',diff:'Difficile',lvl:3,speed:12.91,length:520,seed:1,hue:18,span:50,tol:3,gap:[5,8],intro:18,root:58,
   bass:[0,0,3,0,5,5,7,3],pool:['twin','pit','blk','plat','step','pad','hop','tri','ladder','pitorb','blkspk','saw2','pitspk','redspk','flip','orbchain']},
  {id:'zenith',name:'Zénith',diff:'Extrême',lvl:4,speed:12.91,length:620,seed:1,hue:265,span:110,tol:2,gap:[6,9],intro:18,root:49,
   bass:[0,0,12,10,7,7,5,3],pool:['twin','spk','hop','tri','ladder','pitorb','orbspk','blkspk','pad','plat','saw2','pitspk','redspk','flip','flip2','orbchain','fast','fast']},
  {id:'orage',name:'Orage',diff:'Très difficile',lvl:5,dyn:true,speed:12.91,seed:3,hue:215,span:90,tol:0,gap:[5,5],intro:18,root:57,
   bass:[0,3,5,7,0,3,10,8],plan:[['cube',5],['ship',7],['cube',4],['ball',6],['wave',7],['cube',4],['ufo',6],['robot',4],['swing',6],['cube',5]]},
  {id:'tempete',name:'Tempête',diff:'Extrême',lvl:6,dyn:true,speed:12.91,seed:5,hue:340,span:70,tol:0,gap:[5,5],intro:18,root:50,
   bass:[0,0,7,5,3,3,8,10],plan:[['ship',8,0],['cube',5],['wave',9,2,1],['spider',6],['ufo',7,0],['cube',4,3],['wave',8],['ship',8,3],['ball',6],['swing',8,2],['cube',6]]},
  {id:'labo',name:'Laboratoire',diff:'Démo',lvl:7,demo:true,speed:10.39,length:700,seed:1,hue:170,span:200,tol:0,gap:[5,5],intro:16,root:52,
   bass:[0,7,3,10,0,5,8,3],pool:[]}
];

function demoLevel(def){
  var objs=[],c=mkAdder(objs),f0=function(){return 0.1;},x;
  c.S(18,1,0);c.S(25,2,0);
  CHUNKS.pad(c,34,f0);CHUNKS.pitorb(c,48,f0);CHUNKS.redspk(c,60,f0);
  CHUNKS.flip(c,72,f0);
  c.T(102,0,'size',1,1);c.S(108,2,0);c.S(115,1,0);c.T(122,0,'size',0,1);
  c.T(128,0,'speed',3,1);c.S(138,2,0);c.S(150,3,0);c.T(162,0,'speed',1,1);
  function back(xx){c.T(xx,0,'grav',1,1);c.T(xx+2,0,'mode','cube',1);}
  function sect(x0,mode,hz){
    c.T(x0,0,'mode',mode,1);
    for(var i=0;i<hz.length;i++){var h=hz[i];if(h[0]==='f')c.S(x0+h[1],h[2],0);else c.S(x0+h[1],h[2],7,1);}
  }
  var secs=[
    ['ship',[['f',14,3],['c',23,3],['f',32,3],['c',41,3],['f',50,3],['c',59,3]],72],
    ['ball',[['f',14,2],['c',28,2],['f',42,2],['c',56,2]],72],
    ['ufo',[['f',14,3],['c',26,3],['f',38,3],['c',50,3]],66],
    ['wave',[['f',14,3],['c',26,3],['f',38,3],['c',50,3]],66],
    ['robot',[['f',16,2],['f',30,3],['f',44,1],['f',56,3]],68],
    ['spider',[['f',14,2],['c',26,2],['f',38,2],['c',50,2]],66],
    ['swing',[['f',14,3],['c',26,3],['f',38,3],['c',50,3]],66]
  ];
  x=176;
  for(var i=0;i<secs.length;i++){sect(x,secs[i][0],secs[i][1]);back(x+secs[i][2]);x+=secs[i][2]+14;}
  return {name:def.name,hue:def.hue,span:def.span,speed:def.speed,mode:'cube',objs:objs,end:x,start:0,h:8,def:def};
}

/* Niveaux dynamiques : enchaînent les modes, changent de vitesse et de taille, générés par graine. */
function dynLevel(def){
  var r=rng32(def.seed),objs=[],c=mkAdder(objs),x=def.intro||16,rows=8,bi=spIdx(def.speed),prevA=1;
  var safe=['spk','twin','pit','plat','pad','hop','tri','pitorb','orbspk','redspk','blkspk','saw2','pitspk','step','ladder'];
  var fastSafe=['spk','pit','plat','pad','tri','pitorb','orbspk','redspk','pitspk'];
  for(var si=0;si<def.plan.length;si++){
    var sec=def.plan[si],m=sec[0],n=sec[1],sp=sec[2]==null?bi:sec[2],mini=sec[3]|0,V=SPEEDS[sp];
    var gap=Math.max(8,Math.round(V*(m==='cube'?0.72:0.9)));
    if(m!=='cube'){c.T(x,0,'mode',m,1);x+=4;}
    if(sp!==bi){c.T(x,0,'speed',sp,1);x+=3;}
    if(mini){c.T(x,0,'size',1,1);x+=3;}
    x+=8;
    for(var k=0;k<n;k++){
      if(m==='cube'){var pool=sp>=3?fastSafe:safe;x+=CHUNKS[pool[(r()*pool.length)|0]](c,x,r)+gap-3;}
      else if(m==='ship'||m==='ufo'||m==='wave'||m==='swing'){
        var g=mini?3:(m==='wave'?4:4),a=Math.max(0,Math.min(rows-g,prevA+(((r()*7)|0)-3)));
        var b=rows-g-a;prevA=a;
        if(a>0)c.B(x,0,1,a);if(b>0)c.B(x,rows-b,1,b);
        x+=gap;
      }else if(m==='ball'||m==='spider'){
        var w=1+((r()*2)|0);
        if(k%2===0)c.S(x,w,0);else c.S(x,w,rows-1,1);
        x+=gap+2;
      }else{c.S(x,1+((r()*2)|0),0);x+=gap+2;}
    }
    x+=6;
    if(mini){c.T(x,0,'size',0,1);x+=3;}
    if(sp!==bi){c.T(x,0,'speed',bi,1);x+=3;}
    if(m!=='cube'){c.T(x,0,'grav',1,1);c.T(x+2,0,'mode','cube',1);x+=8;}
    x+=4;
  }
  return {name:def.name,hue:def.hue,span:def.span,speed:def.speed,mode:'cube',objs:objs,end:x+2,start:0,h:8,def:def};
}

function genLevel(def){var d=genLevel0(def);d.coins=(typeof COINS!=='undefined'&&COINS[def.id])||[];return d;}
function genLevel0(def){
  if(def.dyn)return dynLevel(def);
  if(def.demo)return demoLevel(def);
  var r=rng32(def.seed),objs=[],chunks=[],c=mkAdder(objs),x=def.intro,pool=def.pool;
  while(x<def.length){
    var name=pool[(r()*pool.length)|0];
    var w=CHUNKS[name](c,x,r);
    chunks.push({n:name,x:x,w:w});
    x+=w+def.gap[0]+((r()*(def.gap[1]-def.gap[0]+1))|0);
  }
  return {name:def.name,hue:def.hue,span:def.span,speed:def.speed,mode:'cube',objs:objs,end:x+2,start:0,h:8,def:def,chunks:chunks};
}

function serObjs(arr){return arr.map(function(a){return a.join(',');}).join(';');}
function parseObjs(str){
  if(!str)return [];
  return str.split(';').map(function(t){
    var p=t.split(',');
    for(var i=1;i<p.length;i++){if(p[i]!==''&&!isNaN(p[i]))p[i]=Number(p[i]);}
    return p;
  });
}

function mkLevel(data){
  var objs=typeof data.objs==='string'?parseObjs(data.objs):data.objs;
  var rows=Math.max(6,Math.min(16,(data.h|0)||CEILR));
  var lv={data:data,speed:nearSpeed(data.speed||BASE_V),ceilR:rows,cpx:rows*T,blocks:[],spikes:[],saws:[],pads:[],orbs:[],portals:[],cols:{},end:0,start:data.start|0};
  function col(i){var c=lv.cols[i];if(!c){c=lv.cols[i]={s:[],b:[],w:[],p:[],o:[],t:[],g:false};}return c;}
  var mx=0,i,o,t,x,y;
  for(i=0;i<objs.length;i++){
    o=objs[i];t=o[0];x=o[1]|0;y=o[2]|0;
    if(x<0||x>5000)continue;
    if(x>mx)mx=x;
    if(t==='B'){var b={x:x,y:y};lv.blocks.push(b);col(x).b.push(b);}
    else if(t==='S'){var sp={x:x,y:y,r:o[3]?1:0};lv.spikes.push(sp);col(x).s.push(sp);}
    else if(t==='W'){var sw={x:x,y:y};lv.saws.push(sw);col(x).w.push(sw);}
    else if(t==='G'){col(x).g=true;}
    else if(t==='P'){var pd={x:x,y:y,k:o[3]||'y',r:o[4]?1:0};lv.pads.push(pd);col(x).p.push(pd);}
    else if(t==='O'){var ob={x:x,y:y,k:o[3]||'y',id:lv.orbs.length};lv.orbs.push(ob);for(var q=x-1;q<=x+1;q++)col(q).o.push(ob);}
    else if(t==='T'){var tall=o[5]?1:0,po={x:x,y:tall?0:y,hh:tall?rows:3,k:o[3],v:o[4],id:lv.portals.length};lv.portals.push(po);col(x).t.push(po);}
  }
  lv.portals.sort(function(a,b){return a.x-b.x;});
  lv.end=data.end>0?data.end:Math.max(40,mx+12);
  lv.coins=(data.coins||[]).map(function(c){return {x:c[0],y:c[1]};});
  return lv;
}

function inPit(lv,px){
  var c=lv.cols[Math.floor(px/T)];
  return !!(c&&c.g);
}
/* Hitbox (en px, 1 unité = 2 px) : boîte rouge 30 u (mini 18 u), onde 10 u (mini 6 u), araignée 27,5 u.
   Boîte bleue centrale : 9 u (mini 10 u), onde 3 u. Elle seule décide de la mort contre un bloc. */
function hsz(s){return s.mode==='wave'?(s.mini?12:20):s.mode==='spider'?(s.mini?33:55):(s.mini?36:60);}
function bsz(s){return s.mode==='wave'?6:(s.mini?20:18);}

function newState(lv){
  var d=(lv&&lv.data)||{};
  return {px:0,py:0,vy:0,gs:1,mode:(MODES.indexOf(d.mode)>=0?d.mode:'cube'),mini:0,spd:nearSpeed(d.speed||BASE_V),grounded:true,coy:0,buf:0,padCool:0,used:[],dead:0,win:0,ev:0,imp:0,dash:0,dang:0,rj:0,cg:0};
}
/* Changement de taille de hitbox (taille ou mode) : on garde le côté posé (sol ou plafond), sinon on centre, puis on rentre dans le niveau pour ne jamais mourir sans raison. */
function resizeBox(s,lv,h0){
  var h1=hsz(s),CP=lv.cpx;
  if(s.grounded&&s.gs>0)return;
  if(s.grounded&&s.gs<0){s.py=s.py+h0-h1;return;}
  s.py+=(h0-h1)/2;
  if(s.py+h1>CP)s.py=CP-h1;
  if(s.py<0&&!inPit(lv,s.px))s.py=0;
}
function applyPortal(s,p,lv){
  var ev=0;
  if(p.k==='grav'){if(s.gs!==p.v){s.gs=p.v;ev=16;}}
  else if(p.k==='speed'){var ns=SPEEDS[p.v]||BASE_V;if(s.spd!==ns){s.spd=ns;ev=32;}}
  else if(p.k==='size'){var m=p.v?1:0;if(s.mini!==m){var h0=hsz(s);s.mini=m;resizeBox(s,lv,h0);ev=64;}}
  else if(p.k==='mode'){if(s.mode!==p.v&&MODES.indexOf(p.v)>=0){var h1=hsz(s);s.mode=p.v;s.dash=0;s.rj=0;s.vy*=0.5;resizeBox(s,lv,h1);ev=128;}}
  return ev;
}
function startState(lv,col){
  var s=newState(lv);
  if(col>0){
    for(var i=0;i<lv.portals.length;i++){if(lv.portals[i].x<=col)applyPortal(s,lv.portals[i],lv);}
    s.px=col*T;
  }
  s.py=s.gs>0?0:lv.cpx-hsz(s);
  return s;
}

/* Surface opposée pour l'araignée */
function spiderSurface(lv,s,h,cL,cR){
  var best=null,i,j,c,b,left=s.px-h/2,right=s.px+h/2;
  if(s.gs>0){
    best=lv.cpx;
    for(i=cL;i<=cR;i++){c=lv.cols[i];if(!c)continue;
      for(j=0;j<c.b.length;j++){b=c.b[j];var bot=b.y*T;
        if(right>b.x*T+3&&left<(b.x+1)*T-3&&bot>=s.py+h-1&&bot<best)best=bot;}}
    return best-h;
  }
  best=inPit(lv,s.px)?-1e9:0;
  for(i=cL;i<=cR;i++){c=lv.cols[i];if(!c)continue;
    for(j=0;j<c.b.length;j++){b=c.b[j];var top=(b.y+1)*T;
      if(right>b.x*T+3&&left<(b.x+1)*T-3&&top<=s.py+1&&top>best)best=top;}}
  return best;
}

/* ev : 256 pièce, 1 saut/action, 2 pad, 4 orbe, 8 atterrissage, 16 gravité, 32 vitesse, 64 taille, 128 mode */
function step(s,lv,dt,held,press){
  s.ev=0;
  if(s.dead||s.win)return;
  if(press)s.buf=0.12;else if(s.buf>0)s.buf-=dt;
  if(s.padCool>0)s.padCool-=dt;
  if(s.coy>0)s.coy-=dt;
  var si=spIdx(s.spd),ev=0,i,j,c,b,G=BASE_G,jv=BASE_JV*CUBEJ[si]/11.18,gs=s.gs,mode=s.mode,CP=lv.cpx;
  var h=hsz(s),hb=h/2,wasG=s.grounded,prevY=s.py,spdpx=s.spd*T,vy=s.vy,dead=false,q;
  s.px+=spdpx*dt;

  if(s.dash>0){
    if(!held){s.dash=0;vy=0;}
    else{s.dash-=dt;vy=s.dang?gs*spdpx*s.dang:0;}
  }else if(mode==='wave'){vy=(held?gs:-gs)*spdpx*(s.mini?2:1);}
  else{
    var mf=s.mini?1/0.85:1;
    if(mode==='ship'){q=vy*gs+(held?K.shipUp*(vy*gs<0?1.5:1):-K.shipDown*(vy*gs>0?1.2:0.8))*G*mf*dt;q=Math.max(-6.4*VEL*mf,Math.min(8*VEL*mf,q));vy=q*gs;}
    else if(mode==='swing'){q=vy*gs-K.swing*G*mf*dt;q=Math.max(-8*VEL*mf,Math.min(8*VEL*mf,q));vy=q*gs;}
    else if(mode==='ball'){vy-=gs*G*0.6*mf*dt;}
    else if(mode==='ufo'){vy-=gs*G*K.ufoG*mf*dt;}
    else if(mode==='spider'){vy-=gs*G*0.6*dt;}
    else if(mode==='robot'){
      if(!(s.rj>0&&held))vy-=gs*G*0.9*dt;
      if(s.rj>0){if(held)s.rj-=dt;else s.rj=0;}
    }else vy-=gs*G*dt;
    if(mode!=='ship'&&mode!=='swing'){q=vy*gs;var fm=mode==='ufo'?6.4*VEL*mf:FALLMAX;if(q<-fm)q=-fm;else if(q>RISEMAX)q=RISEMAX;vy=q*gs;}
  }
  var vyPre=vy;

  var py=s.py+vy*dt,px=s.px,left=px-hb,right=px+hb,cL=Math.floor(left/T),cR=Math.floor(right/T);
  var floorC=false,ceilC=false,NC=!!lv.noclip;

  if(py<=0){
    if(inPit(lv,px)&&!NC){if(py<-T*2.5)dead=true;}
    else if(prevY>=-1||NC){py=0;if(vy<0)vy=0;floorC=true;}
    else dead=true;
  }
  if(!dead&&py+h>=CP){py=CP-h;if(vy>0)vy=0;ceilC=true;}
  if(dead){s.dead=1;return;}

  var bb=bsz(s),tol=(h-bb)/2;
  for(i=cL;i<=cR&&!dead;i++){
    c=lv.cols[i];if(!c)continue;
    for(j=0;j<c.b.length;j++){
      b=c.b[j];
      var bx0=b.x*T,bx1=bx0+T,bot=b.y*T,top=bot+T;
      if(right>bx0&&left<bx1&&py<top&&py+h>bot){
        var bBot=py+tol,bTop=bBot+bb;
        if(px+bb/2>bx0&&px-bb/2<bx1&&bBot<top&&bTop>bot){if(!NC){dead=true;break;}}
        var dT=top-py,dB=py+h-bot;
        /* On n'atterrit (ou ne se cogne au plafond) que si le bord est dans la tolérance ; sinon c'est un choc de face, mortel dès que la boîte bleue touche. */
        if(dT<=dB&&dT<=tol&&vy<=0){py=top;vy=0;floorC=true;}
        else if(dB<dT&&dB<=tol&&vy>=0){py=bot-h;vy=0;ceilC=true;}
      }
    }
  }
  if(dead){s.dead=1;return;}

  /* Hazards : piques 12×24 px, scies cercle de 25 px, contre la boîte rouge du joueur */
  var l2=left,r2=right,b2=py,t2=py+h;
  for(i=cL;i<=cR&&!dead;i++){
    c=lv.cols[i];if(!c)continue;
    for(j=0;j<c.s.length;j++){
      var sp=c.s[j],cx=(sp.x+0.5)*T;
      if(r2>cx-6&&l2<cx+6){
        if(sp.r){if(t2>(sp.y+1)*T-24&&b2<(sp.y+1)*T){if(!NC){dead=true;break;}}}
        else if(b2<sp.y*T+24&&t2>sp.y*T){if(!NC){dead=true;break;}}
      }
    }
    if(dead)break;
    for(j=0;j<c.w.length;j++){
      var sw=c.w[j],sx=(sw.x+0.5)*T,sy=(sw.y+0.5)*T;
      var dx=Math.max(l2-sx,0,sx-r2),dy=Math.max(b2-sy,0,sy-t2);
      if(dx*dx+dy*dy<25*25){if(!NC){dead=true;break;}}
    }
    if(dead)break;
    for(j=0;j<c.p.length;j++){
      var pd=c.p[j];
      if(s.padCool>0)break;
      var ylo=pd.r?(pd.y+1)*T-24:pd.y*T,yhi=pd.r?(pd.y+1)*T:pd.y*T+24;
      if(right>pd.x*T+6&&left<(pd.x+1)*T-6&&py<yhi&&py+h>ylo){
        var dir=pd.r?-1:1;
        if(pd.k==='y')vy=dir*1.43*jv;
        else if(pd.k==='p')vy=dir*0.93*jv;
        else if(pd.k==='r')vy=dir*1.79*jv;
        else if(pd.k==='b'){gs=-dir;s.gs=gs;vy=dir*0.57*jv;}
        s.padCool=0.2;ev|=2;floorC=false;ceilC=false;s.coy=0;
      }
    }
  }
  if(dead){s.dead=1;return;}

  if(s.buf>0&&s.dash<=0){
    var cC=Math.floor(px/T),used=false;
    for(i=cC-1;i<=cC+1&&!used;i++){
      c=lv.cols[i];if(!c)continue;
      for(j=0;j<c.o.length;j++){
        var o=c.o[j];
        if(s.used.indexOf(o.id)>=0)continue;
        var ox=px-(o.x+0.5)*T,oy=py+hb-(o.y+0.5)*T,rr=36+hb;
        if(Math.abs(ox)<rr&&Math.abs(oy)<rr){
          var kk=o.k;
          if(kk==='y')vy=gs*jv;
          else if(kk==='p')vy=gs*jv*0.72;
          else if(kk==='r')vy=gs*jv*1.38;
          else if(kk==='b'){gs=-gs;s.gs=gs;vy=-gs*jv*0.4;}
          else if(kk==='g'){gs=-gs;s.gs=gs;vy=-gs*jv;}
          else if(kk==='k')vy=-gs*jv*1.4;
          else if(kk==='d'){s.dash=3/s.spd;s.dang=0;vy=0;}
          else if(kk==='e'){s.dash=3/s.spd;s.dang=1;vy=gs*spdpx;}
          s.used.push(o.id);s.buf=0;ev|=4;floorC=false;ceilC=false;s.coy=0;used=true;break;
        }
      }
    }
  }

  var contact=gs>0?floorC:ceilC;
  if(mode==='cube'||mode==='robot'){
    if((contact||s.coy>0)&&(held||s.buf>0)&&vy*gs<=0){
      if(mode==='robot'){vy=gs*ROBJ[si]*VEL*(s.mini?K.robotMini:1);s.rj=K.robotT;}else vy=gs*jv*(s.mini?K.cubeMini:1);
      contact=false;s.coy=0;s.buf=0;ev|=1;
    }
  }else if(mode==='ball'){
    if(s.buf>0&&(contact||s.coy>0)){gs=-gs;s.gs=gs;vy=-gs*BASE_JV*BALLJ[si]/11.18;contact=false;s.coy=0;s.buf=0;ev|=1;}
  }else if(mode==='ufo'){
    if(s.buf>0){vy=gs*7*VEL*(s.mini?K.ufoMini:1);contact=false;s.buf=0;ev|=1;}
  }else if(mode==='swing'){
    if(s.buf>0){gs=-gs;s.gs=gs;vy*=0.8;s.buf=0;ev|=1;}
  }else if(mode==='spider'){
    if(s.buf>0&&contact){
      s.py=py;
      var tgt=spiderSurface(lv,s,h,cL,cR);
      if(tgt<-T*2){if(NC)tgt=0;else{s.dead=1;return;}}
      py=tgt;gs=-gs;s.gs=gs;vy=0;contact=false;s.buf=0;ev|=1;
    }
  }
  if(contact&&!wasG){ev|=8;s.imp=Math.abs(vyPre);}
  if(wasG&&!contact&&vy*gs<=0&&(mode==='cube'||mode==='robot'||mode==='ball'))s.coy=0.05;
  s.vy=vy;s.py=py;s.grounded=contact;

  var pcol=Math.floor(s.px/T);
  for(i=pcol-1;i<=pcol+1;i++){
    c=lv.cols[i];if(!c)continue;
    for(j=0;j<c.t.length;j++){
      var po=c.t[j];
      if(s.px+hb>po.x*T+6&&s.px-hb<(po.x+1)*T-6&&s.py<(po.y+po.hh)*T&&s.py+hsz(s)>po.y*T)ev|=applyPortal(s,po,lv);
    }
  }
  if(lv.coins&&lv.coins.length){
    var cy0=s.py+hsz(s)/2;
    for(i=0;i<lv.coins.length;i++){q=lv.coins[i];
      if(!(s.cg&(1<<i))&&Math.abs(s.px-q.x)<hb+22&&Math.abs(cy0-q.y)<hb+22){s.cg|=1<<i;ev|=256;}}
  }
  s.ev=ev;
  if(s.px>=lv.end*T)s.win=1;
}

/* ---------- Boucle de simulation déterministe ----------
   Les entrées portent un horodatage (secondes sur l'horloge du runner) et sont appliquées au premier pas dont le début est >= à cet horodatage :
   le résultat ne dépend donc pas du nombre d'images par seconde de l'affichage. */
function createRunner(lv,s){return {lv:lv,s:s,wall:0,simT:0,acc:0,q:[],held:false,press:false,pPx:s.px,pPy:s.py,log:[]};}
function runnerInput(r,te,down){
  var last=r.q.length?r.q[r.q.length-1].t:0;
  if(te<last)te=last;
  r.q.push({t:te,d:!!down});r.log.push([Math.round(te*1e6)/1e6,down?1:0]);
}
function runnerAdvance(r,dt){
  var n=0,ev=0;r.wall+=dt;r.acc+=dt;
  while(r.acc>=DT&&!r.s.dead&&!r.s.win&&n<120){
    while(r.q.length&&r.q[0].t<=r.simT){var e=r.q.shift();if(e.d){r.held=true;r.press=true;}else r.held=false;}
    r.pPx=r.s.px;r.pPy=r.s.py;
    step(r.s,r.lv,DT,r.held,r.press);r.press=false;
    if(r.trace)r.trace.push([r.s.px,r.s.py,r.s.vy]);
    r.simT+=DT;r.acc-=DT;ev|=r.s.ev;n++;
  }
  if(n>=120&&r.acc>=DT)r.acc=0;
  return {steps:n,ev:ev};
}

/* ---------- Points de contrôle : copie et restauration complètes de l'état (position, vitesse, mode, gravité, taille, objets déclenchés, horloge) ---------- */
function snapshotRunner(r){return {s:JSON.parse(JSON.stringify(r.s)),simT:r.simT};}
function restoreRunner(r,sn){
  var c=JSON.parse(JSON.stringify(sn.s));
  Object.keys(r.s).forEach(function(k){delete r.s[k];});
  Object.keys(c).forEach(function(k){r.s[k]=c[k];});
  r.simT=sn.simT;r.wall=sn.simT;r.acc=0;r.q.length=0;r.held=false;r.press=false;r.pPx=r.s.px;r.pPy=r.s.py;
}

/* ---------- Échange de niveaux : JSON versionné, validation stricte, migration des anciens codes CR1 ----------
   Aucun code n'est jamais exécuté : le texte est analysé par JSON.parse puis reconstruit objet par objet. */
var LEVEL_FORMAT='cube-rush-level',LEVEL_VERSION=2,MAX_OBJS=20000,MAX_X=5000;
function levelToJson(m){
  return JSON.stringify({format:LEVEL_FORMAT,version:LEVEL_VERSION,name:String(m.name||'Niveau'),hue:m.hue|0,speed:m.speed,mode:m.mode||'cube',rows:m.h||8,end:m.end||0,
    objects:typeof m.objs==='string'?parseObjs(m.objs):m.objs},null,1);
}
function validateLevelJson(text){
  var d;
  try{d=JSON.parse(String(text));}catch(e){throw new Error('JSON invalide.');}
  if(!d||typeof d!=='object'||d.format!==LEVEL_FORMAT)throw new Error('Ce fichier n\'est pas un niveau Cube Rush.');
  if(!(d.version>=1&&d.version<=LEVEL_VERSION&&d.version===(d.version|0)))throw new Error('Version de niveau non prise en charge : '+d.version+'.');
  var name=String(d.name==null?'Niveau importé':d.name).slice(0,40);
  var hue=Number(d.hue);if(!(hue>=0&&hue<=360))hue=200;
  var speed=Number(d.speed);if(!(speed>=3&&speed<=25))throw new Error('Vitesse hors limites.');
  if(MODES.indexOf(d.mode)<0)throw new Error('Mode de départ inconnu.');
  var rows=Number(d.rows==null?8:d.rows);if(!(rows>=6&&rows<=16&&rows===(rows|0)))throw new Error('Hauteur hors limites.');
  var end=Number(d.end||0);if(!(end>=0&&end<=MAX_X))throw new Error('Fin du niveau hors limites.');
  if(!Array.isArray(d.objects))throw new Error('Liste d\'objets manquante.');
  if(d.objects.length>MAX_OBJS)throw new Error('Niveau trop gros.');
  var KINDS={O:'yprbgkde',P:'yprb'},out=[];
  d.objects.forEach(function(o,i){
    var bad=function(){throw new Error('Objet '+(i+1)+' invalide.');};
    if(!Array.isArray(o)||typeof o[0]!=='string')bad();
    var t=o[0],x=o[1],y=o[2];
    if(!(x===(x|0)&&x>=0&&x<=MAX_X&&y===(y|0)&&y>=0&&y<rows))bad();
    if(t==='B'||t==='W'){if(o.length!==3)bad();out.push([t,x,y]);}
    else if(t==='S'){out.push([t,x,y,o[3]?1:0]);}
    else if(t==='G'){out.push([t,x,0]);}
    else if(t==='P'){if(KINDS.P.indexOf(o[3])<0||typeof o[3]!=='string')bad();out.push([t,x,y,o[3],o[4]?1:0]);}
    else if(t==='O'){if(typeof o[3]!=='string'||o[3].length!==1||KINDS.O.indexOf(o[3])<0)bad();out.push([t,x,y,o[3]]);}
    else if(t==='T'){
      var k=o[3],v=o[4];
      if(k==='grav'){if(v!==1&&v!==-1)bad();}
      else if(k==='speed'){if(!(v===(v|0)&&v>=0&&v<SPEEDS.length))bad();}
      else if(k==='size'){if(v!==0&&v!==1)bad();}
      else if(k==='mode'){if(MODES.indexOf(v)<0)bad();}
      else bad();
      out.push([t,x,y,k,v,o[5]?1:0]);
    }else bad();
  });
  return {name:name,hue:Math.round(hue)%360,speed:nearSpeed(speed),mode:d.mode,end:end,objs:serObjs(out),h:rows};
}

