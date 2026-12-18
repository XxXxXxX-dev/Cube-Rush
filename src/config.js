var VERSION='1.7.0';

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
