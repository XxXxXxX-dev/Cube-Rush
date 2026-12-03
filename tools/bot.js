// Bot de vérification : cherche un chemin jouable avec marge de timing.
var fs=require('fs');
var html=fs.readFileSync(process.argv[2],'utf8');
var a=html.indexOf('/*CORE-START*/'),b=html.indexOf('/*CORE-END*/');
var core=html.slice(a,b);
var api=new Function(core+';return {mkLevel:mkLevel,genLevel:genLevel,startState:startState,newState:newState,step:step,LEVELS:LEVELS,CHUNKS:CHUNKS,DT:DT,T:T};')();
var mkLevel0=api.mkLevel,genLevel=api.genLevel,startState=api.startState,newState=api.newState,step=api.step,DT=api.DT,T=api.T,LEVELS=api.LEVELS,CHUNKS=api.CHUNKS;

function mkLevel(def){var lv=mkLevel0(genLevel(def));lv.chunks=genLevel(def).chunks;lv.def=def;return lv;}
function cl(s){var c={};for(var k in s)c[k]=s[k];c.used=s.used.slice();return c;}
function nearOrb(lv,s){
  var cC=Math.floor(s.px/T);
  for(var i=cC-1;i<=cC+1;i++){var c=lv.cols[i];if(!c)continue;
    for(var j=0;j<c.o.length;j++){var o=c.o[j];if(s.used.indexOf(o.id)>=0)continue;
      var dx=s.px-(o.x+0.5)*T,dy=s.py+30-(o.y+0.5)*T;if(Math.abs(dx)<54&&Math.abs(dy)<54)return true;}}
  return false;
}
function fly(lv,s,n,out,first,depth){
  if(first){step(s,lv,DT,true,false);n++;}
  for(;;){
    if(s.dead)return;
    if(s.win){out.push({win:1});return;}
    if(s.grounded){out.push({s:s,n:n});return;}
    if(depth<2&&(n%3===0)&&nearOrb(lv,s)){var b2=cl(s);step(b2,lv,DT,false,true);fly(lv,b2,n+1,out,false,depth+1);}
    step(s,lv,DT,false,false);n++;
  }
}
function solve(lv,tol){
  var seen={},q=[],head=0,maxN=0,WMAX=110;
  q.push({s:startState(lv,0),n:0});seen['0|0']=1;
  while(head<q.length){
    var node=q[head++];if(node.n>maxN)maxN=node.n;
    var run=cl(node.s),n=node.n,res=[],auto=null,w;
    for(w=0;w<=WMAX+tol;w++){
      var out=[];fly(lv,cl(run),n,out,true,0);res.push(out);
      step(run,lv,DT,false,false);n++;
      if(run.dead)break;
      if(run.win)return {ok:true};
      if(!run.grounded){auto=[];fly(lv,run,n,auto,false,0);break;}
    }
    var cand=[];
    for(w=0;w<res.length&&w<=WMAX;w++){
      var valid=true;
      for(var d=-tol;d<=tol;d++){var idx=w+d;if(idx<0)continue;if(idx>=res.length||res[idx].length===0){valid=false;break;}}
      if(valid)for(var r=0;r<res[w].length;r++)cand.push(res[w][r]);
    }
    if(auto)for(var r2=0;r2<auto.length;r2++)cand.push(auto[r2]);
    for(var i=0;i<cand.length;i++){
      var c=cand[i];if(c.win)return {ok:true};
      var key=c.n+'|'+Math.round(c.s.py)+'|'+c.s.gs;
      if(!seen[key]){seen[key]=1;q.push({s:c.s,n:c.n});}
    }
  }
  return {ok:false,maxTile:maxN*DT*lv.speed};
}
module.exports={mkLevel:mkLevel,solve:solve,LEVELS:LEVELS,CHUNKS:CHUNKS};

if(require.main===module){
  var mode=process.argv[3];
  if(mode==='chunks'){
    Object.keys(CHUNKS).forEach(function(name){
      var fails=0,N=6;
      for(var sd=1;sd<=N;sd++){
        var SPD=parseFloat(process.argv[4]||'10.39');
        var def={id:'t',name:'t',speed:SPD,length:70,seed:sd*7,hue:0,span:0,tol:4,gap:[6,6],intro:18,pool:[name],root:50,bass:[0]};
        var TL=parseInt(process.argv[5]||'4',10);var lv=mkLevel(def);var r=solve(lv,TL);
        if(!r.ok){fails++;console.log('  ',name,'seed',sd*7,'bloque vers tuile',r.maxTile.toFixed(1),'chunks',JSON.stringify(lv.chunks.slice(0,4)));}
      }
      console.log(name,fails===0?'OK':('ECHECS '+fails+'/'+N));
    });
  }else if(mode==='level'){
    var idx=parseInt(process.argv[4],10),from=parseInt(process.argv[5]||'1',10),to=parseInt(process.argv[6]||'40',10);
    for(var sd=from;sd<=to;sd++){
      var def=JSON.parse(JSON.stringify(LEVELS[idx]));def.seed=sd;
      var lv=mkLevel(def),t0=Date.now(),r=solve(lv,def.tol);
      var info=r.ok?'OK':('bloque tuile '+r.maxTile.toFixed(1));
      if(!r.ok){var fc=lv.chunks.filter(function(c){return c.x<=r.maxTile+6&&c.x+c.w>=r.maxTile-6;}).map(function(c){return c.n+'@'+c.x.toFixed(0);});info+=' chunks: '+fc.join(',');}
      console.log(def.name,'seed',sd,info,'('+(Date.now()-t0)+'ms, fin '+lv.end.toFixed(0)+' tuiles)');
      if(r.ok)break;
    }
  }
}
