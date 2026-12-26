var test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
var html=fs.readFileSync(process.env.CR_HTML||path.join(__dirname,'..','index.html'),'utf8');
var a=html.indexOf('/*CORE-START*/'),b=html.indexOf('/*CORE-END*/');
function load(){return new Function(html.slice(a,b)+';return {COINS:COINS,DAILY_SEEDS:DAILY_SEEDS,dailyDef:dailyDef,levelToJson:levelToJson,validateLevelJson:validateLevelJson,serObjs:serObjs,snapshotRunner:snapshotRunner,restoreRunner:restoreRunner,createRunner:createRunner,runnerInput:runnerInput,runnerAdvance:runnerAdvance,mkLevel:mkLevel,genLevel:genLevel,startState:startState,step:step,LEVELS:LEVELS,DT:DT,T:T,SPEEDS:SPEEDS};')();}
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

function replay(fps,seconds,log,def){
  var lv=api.mkLevel(def),s=api.startState(lv,0),r=api.createRunner(lv,s);r.trace=[];
  var dt=1/fps,k=0,wall=0,frames=Math.round(seconds*fps);
  for(var f=0;f<frames;f++){
    // les entrées sont livrées avec leur horodatage exact dans la fenêtre de la trame
    while(k<log.length&&log[k][0]<=wall+dt){api.runnerInput(r,log[k][0],log[k][1]);k++;}
    api.runnerAdvance(r,dt);wall+=dt;
  }
  return r.trace;
}
test('mêmes entrées horodatées = mêmes trajectoires à 30, 60, 144 et 240 FPS',function(){
  var log=[[0.10,1],[0.2331,0],[0.9,1],[1.0713,0],[1.9,1],[2.05,0],[2.6,1],[2.7,0]];
  var def={objs:[['S',14,0,0],['B',20,0,3,1],['S',30,0,0]],speed:10.39,end:200,h:8,mode:'cube'};
  var ref=replay(240,3.5,log,def);
  [30,60,144].forEach(function(fps){
    var tr=replay(fps,3.5,log,def),n=Math.min(tr.length,ref.length);
    assert.ok(Math.abs(tr.length-ref.length)<=2,fps+' fps : longueurs '+tr.length+' / '+ref.length);
    for(var i=0;i<n;i++){assert.deepEqual(tr[i],ref[i],fps+' fps : écart au pas '+i);}
  });
});
test('tous les niveaux : un pique pris de face tue à chaque vitesse (pas de traversée)',function(){
  api.SPEEDS.forEach(function(v){assert.ok(sim([['S',12,0,0]],v,4000).s.dead,'vitesse '+v);});
});
test('l\'entrée très brève (moins d\'un pas) déclenche quand même un saut',function(){
  var lv=api.mkLevel({objs:[],speed:10.39,end:200,h:8,mode:'cube'}),s=api.startState(lv,0),r=api.createRunner(lv,s);
  api.runnerInput(r,0.0001,true);api.runnerInput(r,0.0002,false);
  var peak=0;for(var i=0;i<120;i++){api.runnerAdvance(r,1/60);if(s.py>peak)peak=s.py;}
  assert.ok(peak/api.T>1.5,'pic '+peak/api.T);
});

test('point de contrôle : la restauration redonne exactement le même futur (mode, gravité, taille, objets déclenchés)',function(){
  var objs=[['T',6,0,'mode','ship',1],['T',10,0,'size',1,1],['T',14,0,'grav',1,1],['O',20,1,'y'],['P',26,0,'y',0]];
  var lv=api.mkLevel({objs:objs,speed:10.39,end:200,h:8,mode:'cube'}),s=api.startState(lv,0),r=api.createRunner(lv,s);
  api.runnerInput(r,0.5,true);api.runnerInput(r,0.9,false);api.runnerInput(r,1.3,true);api.runnerInput(r,1.45,false);
  for(var q=0;q<16;q++)api.runnerAdvance(r,0.1);
  var snap=api.snapshotRunner(r);var inputs=[[0.2,0],[0.6,1],[1.0,0]];
  function future(){inputs.forEach(function(e){api.runnerInput(r,r.simT+e[0],e[1]);});r.trace=[];for(var q=0;q<20;q++)api.runnerAdvance(r,0.1);return r.trace.slice();}
  var a=future();
  api.restoreRunner(r,snap);
  var b=future();
  assert.ok(a.length>100);assert.deepEqual(b,a);
});

test('JSON de niveau : aller-retour sans perte',function(){
  var objs='B,3,0;S,6,0,0;S,9,7,1;W,12,2;G,15,0;P,18,0,y,0;O,20,2,k;T,24,0,mode,ship,1;T,30,0,size,1,0;T,34,0,speed,3,1;T,40,0,grav,-1,1';
  var m={name:'Test',hue:120,speed:10.39,mode:'cube',end:50,objs:objs,h:8};
  var back=api.validateLevelJson(api.levelToJson(m));
  assert.equal(back.name,'Test');assert.equal(back.objs,api.serObjs(JSON.parse(api.levelToJson(m)).objects.map(function(o){return o;})));
  assert.equal(back.speed,10.39);assert.equal(back.h,8);assert.equal(back.mode,'cube');
});
test('JSON de niveau : refuse les contenus invalides',function(){
  var ok=JSON.parse(api.levelToJson({name:'x',hue:1,speed:10.39,mode:'cube',end:10,objs:'B,1,0',h:8}));
  function bad(mut,msg){var d=JSON.parse(JSON.stringify(ok));mut(d);assert.throws(function(){api.validateLevelJson(JSON.stringify(d));},msg);}
  assert.throws(function(){api.validateLevelJson('pas du json');});
  assert.throws(function(){api.validateLevelJson('{"format":"autre"}');});
  bad(function(d){d.version=99;});
  bad(function(d){d.speed=1000;});
  bad(function(d){d.mode='teleporteur';});
  bad(function(d){d.objects=[['X',1,1]];});
  bad(function(d){d.objects=[['B',-3,0]];});
  bad(function(d){d.objects=[['B',1,99]];});
  bad(function(d){d.objects=[['O',1,1,'z']];});
  bad(function(d){d.objects=[['T',1,0,'mode','__proto__',1]];});
  bad(function(d){d.objects=[['T',1,0,'speed',9,1]];});
  bad(function(d){d.objects=new Array(20001).fill(['B',1,0]);});
  bad(function(d){d.objects=[['B',1,0,'alert(1)']];});
});

test('un bloc 1x1 pris de face tue le cube, avec ou sans saut trop tôt',function(){
  assert.ok(sim([['B',12,0]],10.39,2400).s.dead,'sans saut');
  assert.ok(sim([['B',12,0]],10.39,2400,function(i){return i<2;}).s.dead,'saut trop tôt');
});
test('on peut toujours sauter sur un bloc 1x1 et rester dessus',function(){
  // le saut part à 4 blocs du bloc : on retombe dessus (4 blocs de vol au 1x)
  var r=sim([['B',14,0]],10.39,2400,function(i){return i>=234&&i<236;});
  assert.ok(!r.s.dead,'mort sur le bloc, x='+r.s.px);
});
['ship','ufo','swing'].forEach(function(m){
  test('mode '+m+' : percuter un mur posé au sol tue',function(){
    var r=sim([['T',2,0,'mode',m,1],['B',14,0],['B',15,0],['B',16,0]],10.39,2400);
    assert.ok(r.s.dead,'vivant');
  });
});

test('une pièce posée sur la trajectoire est ramassée une seule fois',function(){
  var lv=api.mkLevel({objs:[],speed:10.39,end:200,h:8,mode:'cube',coins:[[600,30]]}),s=api.startState(lv,0),n=0,evs=0;
  for(var i=0;i<600&&!s.dead;i++){api.step(s,lv,api.DT,false,false);if(s.ev&256)evs++;}
  assert.equal(s.cg,1);assert.equal(evs,1);
});
test('une pièce hors de portée n\'est pas ramassée',function(){
  var lv=api.mkLevel({objs:[],speed:10.39,end:200,h:8,mode:'cube',coins:[[600,300]]}),s=api.startState(lv,0);
  for(var i=0;i<600&&!s.dead;i++)api.step(s,lv,api.DT,false,false);
  assert.equal(s.cg,0);
});
test('les niveaux du jeu portent 3 pièces chacun (sauf la démo)',function(){
  api.LEVELS.forEach(function(d){var c=api.genLevel(d).coins;assert.equal(c.length,d.demo?0:3,d.name);});
});
test('défi du jour : graines valides et niveau généré',function(){
  assert.ok(api.DAILY_SEEDS.length>=30);
  api.DAILY_SEEDS.slice(0,5).forEach(function(sd){var lv=api.genLevel(api.dailyDef(sd));assert.ok(lv.end>20&&lv.objs.length>0);});
});
