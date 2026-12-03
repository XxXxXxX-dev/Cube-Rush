// Recherche en faisceau : décide tenir/relâcher toutes les 25 ms pour vérifier qu'un niveau (tous modes) est franchissable.
var fs=require('fs');
var html=fs.readFileSync(process.argv[2],'utf8');
var a=html.indexOf('/*CORE-START*/'),b=html.indexOf('/*CORE-END*/');
var api=new Function(html.slice(a,b)+';return {mkLevel:mkLevel,genLevel:genLevel,startState:startState,step:step,LEVELS:LEVELS,DT:DT,T:T};')();
function cl(s){var c={};for(var k in s)c[k]=s[k];c.used=s.used.slice();return c;}
var idx=parseInt(process.argv[3]||'4',10),WIDTH=parseInt(process.argv[4]||'2500',10),SUB=parseInt(process.argv[5]||'3',10);
var lv=api.mkLevel(api.genLevel(api.LEVELS[idx]));
var layer=[{s:api.startState(lv,0),held:false}],t=0,rng=1;
function rand(){rng=(rng*1664525+1013904223)>>>0;return rng/4294967296;}
while(layer.length){
  var next={},cnt=0;
  for(var i=0;i<layer.length;i++){
    for(var act=0;act<2;act++){
      var s=cl(layer[i].s),was=layer[i].held,held=!!act;
      for(var k=0;k<SUB&&!s.dead&&!s.win;k++)api.step(s,lv,api.DT,held,held&&!was&&k===0);
      if(s.dead)continue;
      if(s.win){console.log('FRANCHISSABLE en',(t*SUB*api.DT).toFixed(1),'s');process.exit(0);}
      var key=[Math.round(s.px/20),Math.round(s.py/10),Math.round(s.vy/80),s.gs,s.mode,s.mini,held?1:0,s.dash>0?1:0,s.rj>0?1:0,s.grounded?1:0].join('|');
      if(!next[key]){next[key]={s:s,held:held};cnt++;}
    }
  }
  var arr=Object.keys(next).map(function(k){return next[k];});
  if(arr.length>WIDTH){for(var j=arr.length-1;j>0;j--){var r=Math.floor(rand()*(j+1)),tmp=arr[j];arr[j]=arr[r];arr[r]=tmp;}arr=arr.slice(0,WIDTH);}
  layer=arr;t++;
  if(t%40===0&&process.env.V)console.log('t',(t*SUB*api.DT).toFixed(1),'états',layer.length,'px/T',(layer[0].s.px/api.T).toFixed(0));
}
console.log('BLOQUE vers',(t*SUB*api.DT).toFixed(1),'s');
