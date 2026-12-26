// Liste les graines franchissables pour le défi du jour. Usage : node tools/daily-seeds.js index.html 1 300
var b=require('./bot.js');
var from=parseInt(process.argv[3]||'1',10),to=parseInt(process.argv[4]||'300',10),ok=[];
for(var s=from;s<=to;s++){
  var def={id:'daily',name:'Défi du jour',diff:'Défi',lvl:2,speed:12.91,length:300,seed:s,hue:(s*47)%360,span:70,tol:4,gap:[6,9],intro:18,root:62,
    bass:[0,3,7,3,0,5,8,5],pool:['spk','twin','pit','blk','plat','step','pad','hop','tri','saw','saw2','pitspk']};
  var r=b.solve(b.mkLevel(def),def.tol);if(r.ok)ok.push(s);
}
console.log(JSON.stringify(ok));
