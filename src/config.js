var VERSION='1.9.0';

/* Valeurs de référence du genre converties : 1 bloc = 30 unités = 60 px, 60 images/s.
   Saut du cube : 11,18 u/image soit 1341 px/s, gravité 0,958 u/image² soit 6899 px/s², hauteur 2,17 blocs. */
var T=60,DT=1/240,BASE_G=6899,BASE_JV=1343,BASE_V=10.39,CEILR=8;
var SPEEDS=[8.37,10.39,12.91,15.6,19.2];
var MODES=['cube','ship','ball','ufo','wave','robot','spider','swing'];
var FALLMAX=1800,RISEMAX=2600;
/* Physique des modes d'après des mesures publiées du genre (1 Vel = 1 unité/image à 60 i/s = 120 px/s ici) :
   gravité ×0,6 balle/araignée/planeur, ×0,9 robot ; vitesse max -15 (cube, balle, robot, araignée), vaisseau +8/-6,4, OVNI -6,4, planeur 8 ;
   clic de balle 0,3×saut, clic d'OVNI 7, saut du robot 5,59 maintenu, planeur ×0,8 ; véhicules mini : accélérations et plafonds ÷0,85.
   Les facteurs ci-dessous règlent les hauteurs mesurées : cube 2,13 blocs (mini 1,36), OVNI 1,57 (mini 1,2), robot 3,51 (mini 2,77). */
var VEL=120;
var K={cubeMini:0.8001,ufoG:0.5341,ufoMini:0.9514,robotMini:0.8229,robotT:0.2625,shipUp:0.4,shipDown:0.4,swing:0.6};
/* Pièces secrètes : positions [x, y] en pixels (centre du héros), calculées par tools/coins.js sur une trajectoire réellement franchissable. */
var COINS={neon:[[3920,137],[9250,158],[14977,133]],pulse:[[5354,144],[12161,145],[19268,135]],vertige:[[7126,137],[16063,137],[25562,138]],zenith:[[8932,137],[19147,136],[30660,138]],orage:[[12394,144],[30132,134],[45430,133]],tempete:[[14812,122],[33853,394],[58960,426]]};

/* Défi du jour : niveau généré à partir d'une graine vérifiée franchissable (tools/daily-seeds.js), choisie d'après la date. */
var DAILY_SEEDS=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240];
function dailyDef(seed){
  return {id:'daily',name:'Défi du jour',diff:'Défi',lvl:2,speed:12.91,length:300,seed:seed,hue:(seed*47)%360,span:70,tol:4,gap:[6,9],intro:18,root:62,
    bass:[0,3,7,3,0,5,8,5],pool:['spk','twin','pit','blk','plat','step','pad','hop','tri','saw','saw2','pitspk']};
}
