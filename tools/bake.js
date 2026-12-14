// Intègre des niveaux exportés (« Exporter mes niveaux du jeu ») dans BAKED de index.html.
// Usage : node tools/bake.js index.html lignes.txt   (une ligne : nom|difficulté|CR1.code)
var fs=require('fs');
var DIFFS={'Facile':1,'Normal':2,'Difficile':3,'Très difficile':5,'Extrême':4,'Démon':6};
var html=fs.readFileSync(process.argv[2],'utf8'),lines=fs.readFileSync(process.argv[3],'utf8').split('\n').filter(function(l){return l.trim();});
var m=/var BAKED=(\[[\s\S]*?\]);/.exec(html);if(!m)throw new Error('BAKED introuvable');
var arr=JSON.parse(m[1]);
lines.forEach(function(l){
  var p=l.split('|'),name=p[0].trim(),diff=p[1].trim(),code=p.slice(2).join('|').trim();
  if(code.indexOf('CR1.')!==0)throw new Error('Code invalide : '+name);
  var d=JSON.parse(Buffer.from(code.slice(4),'base64').toString('utf8'));
  var id='b'+name.toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,20);
  if(arr.some(function(x){return x.id===id;}))throw new Error('Déjà présent : '+id);
  arr.push({id:id,name:name,diff:diff,lvl:DIFFS[diff]||3,hue:Number(d.h)||200,speed:Number(d.s),mode:d.m||'cube',end:Number(d.e)||0,h:Number(d.r)||8,objs:String(d.o||'')});
});
html=html.replace(m[0],'var BAKED='+JSON.stringify(arr)+';');
fs.writeFileSync(process.argv[2],html);console.log(arr.length+' niveau(x) intégré(s)');
