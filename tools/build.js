// Assemble src/*.html|js en un seul index.html (jeu jouable sans serveur).
// Usage : node tools/build.js [--check]   (--check échoue si index.html n'est pas à jour)
var fs=require('fs'),path=require('path');
var S=function(f){return fs.readFileSync(path.join(__dirname,'..','src',f),'utf8');};
var out=S('head.html')+'<script>\n'+'/*CORE-START*/'+S('config.js')+S('core.js')+'/*CORE-END*/'+S('ui.js')+'</script>'+S('tail.html');
var dst=path.join(__dirname,'..','index.html');
if(process.argv.indexOf('--check')>=0){
  if(fs.readFileSync(dst,'utf8')!==out){console.error('index.html n\'est pas à jour : lance « npm run build ».');process.exit(1);}
  console.log('build à jour');
}else{fs.writeFileSync(dst,out);console.log('index.html construit ('+out.length+' octets)');}
