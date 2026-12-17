// Règle BASE_JV et les facteurs K pour retrouver les hauteurs de référence (en blocs) au pas de simulation courant.
var m=require('./measure.js');var api=m.api;
function bis(get,set,target,lo,hi){
  for(var i=0;i<40;i++){var mid=(lo+hi)/2;set(mid);if(get()<target)lo=mid;else hi=mid;}
  return (lo+hi)/2;
}
var R={};
R.BASE_JV=bis(function(){return m.jump('cube',0,true,0.001).peak;},api.setJV,2.1333,1000,1700);
R.cubeMini=bis(function(){return m.jump('cube',1,true,0.001).peak;},function(v){api.K.cubeMini=v;},1.3583,0.4,1.2);
R.ufoG=bis(function(){return -m.jump('ufo',0,false,0).peak;},function(v){api.K.ufoG=v;},-1.5667,0.2,1.0);
R.ufoMini=bis(function(){return m.jump('ufo',1,false,0).peak;},function(v){api.K.ufoMini=v;},1.2,0.5,1.5);
R.robotT=bis(function(){return m.jump('robot',0,true,5).peak;},function(v){api.K.robotT=v;},3.5111,0.1,0.6);
R.robotMini=bis(function(){return m.jump('robot',1,true,5).peak;},function(v){api.K.robotMini=v;},2.7666,0.4,1.2);
console.log(JSON.stringify(R));
