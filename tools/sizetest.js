var fs=require('fs');var h=fs.readFileSync((process.argv[2]||'index.html')+'','utf8');
var a=h.indexOf('/*CORE-START*/'),b=h.indexOf('/*CORE-END*/');
var api=new Function(h.slice(a,b)+';return {mkLevel:mkLevel,startState:startState,step:step,DT:DT,T:T};')();
function run(objs,tallv,label,hold){
  var lv=api.mkLevel({objs:objs,speed:10.39,end:60,h:8,mode:'cube'});var s=api.startState(lv,0);
  var dead=false;for(var i=0;i<4000&&!s.dead&&!s.win;i++)api.step(s,lv,api.DT,hold?hold(i):false,false);
  console.log(label,s.dead?'MORT':'ok',s.mini,s.mode,s.py.toFixed(1));}
// mini au sol -> normal au sol
run([['T',2,0,'size',1,1],['T',10,0,'size',0,1]],0,'mini->normal sol');
run([['T',2,0,'mode','wave',1],['T',10,0,'mode','cube',1]],0,'onde->cube');
run([['T',2,0,'size',1,1],['T',10,0,'mode','ship',1],['T',14,0,'size',0,1],['T',20,0,'mode','cube',1]],0,'mini ship->normal');
run([['T',2,0,'mode','wave',1],['T',4,0,'size',1,1],['T',12,0,'size',0,1],['T',16,0,'mode','cube',1]],0,'onde mini->cube');
// saut de cube mini juste avant portail
run([['T',2,0,'size',1,1],['T',9,0,'size',0,1]],0,'mini saut->normal',function(i){return i%70<12;});
