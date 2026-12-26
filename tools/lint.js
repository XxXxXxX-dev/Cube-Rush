// Vérifie que le script de la page est syntaxiquement valide et que la version est cohérente.
var fs=require('fs');var f=process.argv[2]||'index.html';
var h=fs.readFileSync(f,'utf8');
var m=/<script>([\s\S]*)<\/script>/.exec(h);if(!m){console.error('script introuvable');process.exit(1);}
try{new Function(m[1]);}catch(e){console.error('Erreur de syntaxe : '+e.message);process.exit(1);}
var pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
var v=/var VERSION='([^']+)'/.exec(h);
if(!v||v[1]!==pkg.version){console.error('Version incohérente : page='+(v&&v[1])+' package='+pkg.version);process.exit(1);}
var ch=fs.readFileSync('CHANGELOG.md','utf8');
if(ch.indexOf('## ['+pkg.version+']')<0){console.error('CHANGELOG.md sans entrée '+pkg.version);process.exit(1);}
var sw=fs.readFileSync('sw.js','utf8').match(/VERSION='([^']+)'/);
if(!sw||sw[1]!==pkg.version){console.error('sw.js : version incohérente ('+(sw&&sw[1])+')');process.exit(1);}
console.log('lint ok (version '+pkg.version+')');
