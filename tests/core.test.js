var test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
var html=fs.readFileSync(process.env.CR_HTML||path.join(__dirname,'..','index.html'),'utf8');
var a=html.indexOf('/*CORE-START*/'),b=html.indexOf('/*CORE-END*/');
function load(){return new Function(html.slice(a,b)+';return {mkLevel:mkLevel,genLevel:genLevel,startState:startState,step:step,LEVELS:LEVELS,DT:DT,T:T,SPEEDS:SPEEDS};')();}
var api=load();
function sim(objs,speed,n,hold,mode,mini){
  var lv=api.mkLevel({objs:objs,speed:speed,end:200,h:8,mode:mode||'cube'});var s=api.startState(lv,0);
  if(mini)s.mini=1;var peak=0;
  for(var i=0;i<n&&!s.dead&&!s.win;i++){api.step(s,lv,api.DT,hold?hold(i):false,i===0&&hold&&hold(0));if(s.py>peak)peak=s.py;}
  return {s:s,peak:peak/api.T};
}
test('chaque niveau du jeu se génère et se termine après son départ',function(){
  api.LEVELS.forEach(function(d){var lv=api.genLevel(d);assert.ok(lv.end>20,d.name);assert.ok(lv.objs.length>0,d.name);});
});
test('hauteur du saut de cube à 1x ≈ 2,13 blocs',function(){
  var r=sim([],10.39,400,function(i){return i<2;});
  assert.ok(r.peak>2.08&&r.peak<2.2,'pic '+r.peak);
});
test('hauteur du saut de cube pour chaque vitesse entre 1,9 et 2,4 blocs',function(){
  api.SPEEDS.forEach(function(v){var r=sim([],v,500,function(i){return i<2;});assert.ok(r.peak>1.9&&r.peak<2.4,v+' : '+r.peak);});
});
test('le cube mini saute moins haut que le cube normal',function(){
  var n=sim([],10.39,400,function(i){return i<2;}).peak,m=sim([],10.39,400,function(i){return i<2;},'cube',1).peak;
  assert.ok(m<n*0.8,m+' vs '+n);
});
test('déterminisme : mêmes entrées, même résultat',function(){
  var inp=function(i){return (i%97)<31;};
  var r1=sim([['S',20,0,0]],10.39,1500,inp),r2=sim([['S',20,0,0]],10.39,1500,inp);
  assert.equal(r1.s.px,r2.s.px);assert.equal(r1.s.py,r2.s.py);assert.equal(!!r1.s.dead,!!r2.s.dead);
});
[['mini->normal',[['T',2,0,'size',1,1],['T',10,0,'size',0,1]]],
 ['onde->cube',[['T',2,0,'mode','wave',1],['T',10,0,'mode','cube',1]]],
 ['vaisseau mini->cube normal',[['T',2,0,'size',1,1],['T',10,0,'mode','ship',1],['T',14,0,'size',0,1],['T',20,0,'mode','cube',1]]],
 ['onde mini->cube',[['T',2,0,'mode','wave',1],['T',4,0,'size',1,1],['T',12,0,'size',0,1],['T',16,0,'mode','cube',1]]]
].forEach(function(c){
  test('changement de taille ou de mode sans mort : '+c[0],function(){assert.ok(!sim(c[1],10.39,3000).s.dead);});
});
test('un pique sans saut tue le joueur',function(){
  assert.ok(sim([['S',12,0,0]],10.39,3000).s.dead);
});
