var fs=require('fs');
var html=fs.readFileSync(process.argv[2]||'index.html','utf8');
var a=html.indexOf('/*CORE-START*/'),b=html.indexOf('/*CORE-END*/');
var core=html.slice(a,b);
var api=new Function(core+';return {mkLevel:mkLevel,startState:startState,step:step,DT:DT,T:T,K:K,setJV:function(v){BASE_JV=v;},getJV:function(){return BASE_JV;}};')();
function jump(mode,mini,hold,holdMax){
  var lv=api.mkLevel({objs:[],speed:10.39,end:200,h:8});
  var s=api.startState(lv,0);s.mode=mode;s.mini=mini;
  var peak=0,t=0,x0=0,landed=false,first=true;
  for(var i=0;i<2000;i++){
    var held=hold&&(t<holdMax);
    api.step(s,lv,api.DT,held||first,first);first=false;t+=api.DT;
    if(s.py>peak)peak=s.py;
    if(i>5&&s.grounded){landed=true;break;}
    if(s.dead)break;
  }
  return {peak:peak/60,t:t,dist:t*10.39};
}
module.exports={api:api,jump:jump};
if(require.main===module){
  console.log('cube',JSON.stringify(jump('cube',0,true,0.001)));
  console.log('cube mini',JSON.stringify(jump('cube',1,true,0.001)));
  console.log('ufo',JSON.stringify(jump('ufo',0,false,0)));
  console.log('ufo mini',JSON.stringify(jump('ufo',1,false,0)));
  console.log('robot hold',JSON.stringify(jump('robot',0,true,5)));
  console.log('robot mini hold',JSON.stringify(jump('robot',1,true,5)));
  console.log('robot tap',JSON.stringify(jump('robot',0,true,0.001)));
}
