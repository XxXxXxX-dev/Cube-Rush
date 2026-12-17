// Vérifie qu'un niveau généré (tel que défini dans LEVELS) est franchissable par le solveur de taps.
// Usage : node tools/verify-levels.js index.html <indice>
var b=require('./bot.js');var i=parseInt(process.argv[3],10);
var def=b.LEVELS[i],lv=b.mkLevel(def),t0=Date.now(),r=b.solve(lv,def.tol);
console.log(def.name,'seed',def.seed,r.ok?'FRANCHISSABLE':('BLOQUE tuile '+r.maxTile.toFixed(1)),'('+(Date.now()-t0)+' ms)');
process.exit(r.ok?0:1);
