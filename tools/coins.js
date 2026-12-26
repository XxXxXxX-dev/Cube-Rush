// Place 3 pièces par niveau sur une trajectoire franchissable trouvée par recherche en faisceau, puis la rejoue pour vérifier.
// Usage : node tools/coins.js index.html <indice> [largeur] [sous-pas]  -> affiche [[x,y],[x,y],[x,y]]
var fs=require('fs');
var html=fs.readFileSync(process.argv[2],'utf8');
var a=html.indexOf('/*CORE-START*/'),b=html.indexOf('/*CORE-END*/');
var api=new Function(html.slice(a,b)+';return {mkLevel:mkLevel,genLevel:genLevel,startState:startState,step:step,hsz:hsz,LEVELS:LEVELS,DT:DT,T:T};')();
function cl(s){var c={};for(var k in s)c[k]=s[k];c.used=s.used.slice();return c;}
var idx=parseInt(process.argv[3],10),WIDTH=parseInt(process.argv[4]||'2500',10),SUB=parseInt(process.argv[5]||'3',10);
var def=api.LEVELS[idx],data=api.genLevel(def);data.coins=[];
var lv=api.mkLevel(data);
var layer=[{s:api.startState(lv,0),held:false,par:null,g:0}],t=0,rng=1,win=null;
function rand(){rng=(rng*1664525+1013904223)>>>0;return rng/4294967296;}
while(layer.length&&!win){
  var next={};
  for(var i=0;i<layer.length&&!win;i++){
    for(var act=0;act<2;act++){
      var s=cl(layer[i].s),was=layer[i].held,held=!!act;
      for(var k=0;k<SUB&&!s.dead&&!s.win;k++)api.step(s,lv,api.DT,held,held&&!was&&k===0);
      if(s.dead)continue;
      var node={s:s,held:held,par:layer[i],px:s.px,py:s.py,gr:s.grounded,h:api.hsz(s),mode:s.mode};
      if(s.win){win=node;break;}
      var key=[Math.round(s.px/20),Math.round(s.py/10),Math.round(s.vy/80),s.gs,s.mode,s.mini,held?1:0,s.dash>0?1:0,s.rj>0?1:0,s.grounded?1:0].join('|');
      if(!next[key])next[key]=node;
    }
  }
  var arr=Object.keys(next).map(function(k){return next[k];});
  if(arr.length>WIDTH){for(var j=arr.length-1;j>0;j--){var r=Math.floor(rand()*(j+1)),tmp=arr[j];arr[j]=arr[r];arr[r]=tmp;}arr=arr.slice(0,WIDTH);}
  layer=arr;t++;
}
if(!win){console.error('BLOQUE');process.exit(1);}
var path=[];for(var n=win;n&&n.par;n=n.par)path.push(n);path.reverse();
var N=path.length,coins=[];
[0.22,0.5,0.8].forEach(function(f){
  var base=Math.floor(N*f),best=-1;
  for(var minY=100;minY>=20&&best<0;minY-=40)for(var d=0;d<120&&best<0;d++){
    [base+d,base-d].forEach(function(i){
      if(best>=0||i<2||i>=N-2)return;var q=path[i];
      if(!q.gr&&q.py>minY&&q.py<420&&q.px>20*api.T)best=i;   // en l'air, pas au départ
    });
  }
  if(best<0)best=base;
  var q=path[best];coins.push([Math.round(q.px),Math.round(q.py+q.h/2)]);
});
// Vérification : on rejoue la même suite d'actions avec les pièces
var lv2=api.mkLevel(Object.assign({},data,{coins:coins})),s2=api.startState(lv2,0),was2=false;
for(var m=0;m<path.length;m++){for(var k2=0;k2<SUB;k2++)api.step(s2,lv2,api.DT,path[m].held,path[m].held&&!was2&&k2===0);was2=path[m].held;}
if(!s2.win||s2.cg!==7){console.error('Vérification échouée : win',s2.win,'pièces',s2.cg);process.exit(2);}
console.log(JSON.stringify(coins));
