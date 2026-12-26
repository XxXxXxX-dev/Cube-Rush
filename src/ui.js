

(function(){
  var cv=document.getElementById('c'),ctx=cv.getContext('2d');
  var W=960,H=540,GY=492,PXS=250,GYE=462,MMY=484;
  var P1='#6bff3a',P2='#27e6ff',DK='#04121a';
  /* ---------- Options, statistiques, succès (sauvegardés dans ce navigateur) ---------- */
  var SKINS=[['Néon','#6bff3a','#27e6ff'],['Braise','#ff9e3d','#fb7185'],['Glace','#a5f3fc','#818cf8'],['Orchidée','#f0abfc','#5eead4'],['Or','#fde047','#f97316'],['Ombre','#cbd5e1','#64748b'],
    ['Lave','#ff4d4d','#ffd23f','three'],['Abysse','#22d3ee','#1d4ed8','all'],['Orage','#a78bfa','#facc15','storm'],['Forêt','#4ade80','#166534','deaths'],['Bonbon','#f472b6','#fef08a','jumps'],['Menthe','#99f6e4','#34d399','practice'],['Obsidienne','#334155','#f43f5e','hour'],['Platine','#f8fafc','#38bdf8','att'],['Soleil','#fde047','#fef3c7','coin9'],['Spectre','#e2e8f0','#a855f7','coinall'],['Quotidien','#fb923c','#38bdf8','daily3']];
  function skinOk(i){var k=SKINS[i];return !!k&&(!k[3]||!!STATS.ach[k[3]]);}
  var OPT={music:0.8,sfx:0.8,reduceFx:false,contrast:false,fps:0,key:'',skin:0,form:{}};
  var STATS={attempts:0,deaths:0,wins:0,jumps:0,playMs:0,done:{},ach:{},practiceUsed:false,coins:{},daily:0,dailyDone:{}};
  function lsGetS(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function lsSetS(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
  function clampN(v,a,b,d){v=Number(v);return v>=a&&v<=b?v:d;}
  (function(){
    try{
      var o=JSON.parse(lsGetS('cuberush4-opts')||'{}');
      OPT.music=clampN(o.music,0,1,OPT.music);OPT.sfx=clampN(o.sfx,0,1,OPT.sfx);OPT.reduceFx=!!o.reduceFx;OPT.contrast=!!o.contrast;
      OPT.fps=(o.fps===30||o.fps===60)?o.fps:0;OPT.key=typeof o.key==='string'&&/^[A-Za-z0-9]{1,20}$/.test(o.key)?o.key:'';OPT.skin=clampN(o.skin,0,SKINS.length-1,0)|0;
      if(o.form&&typeof o.form==='object')['cube','ship','ball','ufo','wave','robot','spider','swing'].forEach(function(m){OPT.form[m]=clampN(o.form[m],0,2,0)|0;});
      var st=JSON.parse(lsGetS('cuberush4-stats')||'{}');
      ['attempts','deaths','wins','jumps','playMs'].forEach(function(k){STATS[k]=clampN(st[k],0,1e12,0);});
      STATS.done=st.done&&typeof st.done==='object'?st.done:{};STATS.ach=st.ach&&typeof st.ach==='object'?st.ach:{};STATS.practiceUsed=!!st.practiceUsed;STATS.coins=st.coins&&typeof st.coins==='object'?st.coins:{};STATS.daily=clampN(st.daily,0,1e6,0);STATS.dailyDone=st.dailyDone&&typeof st.dailyDone==='object'?st.dailyDone:{};
    }catch(e){}
    if(!skinOk(OPT.skin))OPT.skin=0;
    P1=SKINS[OPT.skin][1];P2=SKINS[OPT.skin][2];
  })();
  function achName(id){for(var i=0;i<ACH.length;i++)if(ACH[i][0]===id)return ACH[i][1];return id;}
  function saveOpt(){lsSetS('cuberush4-opts',JSON.stringify(OPT));}
  function saveStats(){lsSetS('cuberush4-stats',JSON.stringify(STATS));}
  var ACH=[
    ['first','Premier tour','Termine un niveau du jeu.',function(){return STATS.wins>=1;}],
    ['three','Série','Termine 3 niveaux différents.',function(){return Object.keys(STATS.done).length>=3;}],
    ['all','Maître du circuit','Termine les 6 niveaux du jeu.',function(){return LEVELS.filter(function(d){return !d.demo&&STATS.done[d.id];}).length>=LEVELS.filter(function(d){return !d.demo;}).length;}],
    ['storm','Dans l\'œil de la tempête','Termine Tempête.',function(){return !!STATS.done.tempete;}],
    ['deaths','Persévérant','Échoue 100 fois.',function(){return STATS.deaths>=100;}],
    ['jumps','Ressort','Effectue 1000 sauts.',function(){return STATS.jumps>=1000;}],
    ['practice','Entraîné','Utilise le mode entraînement.',function(){return STATS.practiceUsed;}],
    ['hour','Accro','Joue pendant une heure.',function(){return STATS.playMs>=3600000;}]
  ];
  /* Succès par niveau */
  LEVELS.forEach(function(d){ACH.push(['lv-'+d.id,d.name,'Termine '+d.name+'.',function(){return !!STATS.done[d.id];}]);});
  ACH.push(['att','Opiniâtre','Fais 500 tentatives.',function(){return STATS.attempts>=500;}]);
  function pop(n){var c=0;n=n|0;while(n){c+=n&1;n>>=1;}return c;}
  function coinTotal(){var n=0;LEVELS.forEach(function(d){if(!d.demo)n+=pop(STATS.coins[d.id]);});return n;}
  var COIN_MAX=LEVELS.filter(function(d){return !d.demo&&COINS[d.id];}).length*3;
  ACH.push(['coin1','Chasseur','Récupère 3 pièces secrètes.',function(){return coinTotal()>=3;}]);
  ACH.push(['coin9','Collectionneur','Récupère 9 pièces secrètes.',function(){return coinTotal()>=9;}]);
  ACH.push(['coinall','Chasseur de trésors','Récupère les '+COIN_MAX+' pièces secrètes.',function(){return coinTotal()>=COIN_MAX;}]);
  ACH.push(['daily1','Rendez-vous','Termine un défi du jour.',function(){return STATS.daily>=1;}]);
  ACH.push(['daily3','Régulier','Termine 3 défis du jour.',function(){return STATS.daily>=3;}]);
  var toastT=0;
  function toast(txt){var el=document.getElementById('toast');if(!el)return;el.textContent=txt;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){el.classList.remove('on');},2600);}
  function checkAch(){
    var n=0,last='';ACH.forEach(function(a){if(!STATS.ach[a[0]]&&a[3]()){STATS.ach[a[0]]=1;n++;last=a[1];}});
    if(n){saveStats();toast(n>1?n+' succès débloqués':'Succès : '+last);}
  }
  function fmtTime(ms){var m=Math.floor(ms/60000);return Math.floor(m/60)+' h '+(m%60)+' min';}
  var ORBS=[['y','Saut','#ff9e3d'],['p','Léger','#5eead4'],['r','Fort','#fb7185'],['b','Inverseur','#818cf8'],['g','Saut inversé','#a3e635'],['k','Plongeon','#94a3b8'],['d','Élan','#22d3ee'],['e','Élan diagonal','#f0abfc']];
  var PADS=[['y','Standard','#ff9e3d'],['p','Doux','#5eead4'],['r','Puissant','#fb7185'],['b','Inverseur','#818cf8']];
  var ORBC={y:'#ff9e3d',p:'#5eead4',r:'#fb7185',b:'#818cf8',g:'#a3e635',k:'#0b0b14',d:'#22d3ee',e:'#f0abfc'};
  var MODEC={cube:'#4be08a',ship:'#ff7ad9',ball:'#ff9f43',ufo:'#ffd23f',wave:'#27e6ff',robot:'#d0d4ff',spider:'#c06bff',swing:'#ff4d4d'};
  var MODEN={cube:'Cube',ship:'Ship',ball:'Ball',ufo:'UFO',wave:'Wave',robot:'Robot',spider:'Spider',swing:'Swing Copter'};
  var MODEL={cube:'CUB',ship:'SHP',ball:'BAL',ufo:'UFO',wave:'WAV',robot:'ROB',spider:'SPI',swing:'SWG'};
  var SPDC=['#ff9f43','#3fa9ff','#4be08a','#ff7ad9','#ff4d4d'],SPDL=['×0,5','×1','×2','×3','×4'];

  var lv=null,s=null,cur=null,mode='menu',testing=false,attempts=1,best=0,R=null,last=0,alpha=1,showHb=false,noclip=false,practice=false,tainted=false,cps=[],lastAuto=0;
  var pPx=0,pPy=0,parts=[],rings=[],trail=[],wtrail=[],deadT=0,shake=0,pulse=0,sq=1,rot=0,lastBeat=-1,sound=true,ac=null,trailT=0,ceilA=0.3,runT=0;
  var my=[],delConfirm=-1;
  var E={data:null,map:{},tool:'B',cam:0,hover:null,inv:false,tall:true,lv:null,dirty:true,drag:null,lastCell:'',undo:[],redo:[],idx:-1,sel:{},sb:null,clip:[],tab:'deco',cell:55,clearArm:false};

  var elAtt=document.getElementById('att'),elBest=document.getElementById('best'),elPct=document.getElementById('pct'),
      elFill=document.getElementById('fill'),ov=document.getElementById('ov'),elName=document.getElementById('lvName'),
      muteBtn=document.getElementById('mute'),menuBtn=document.getElementById('menuBtn'),hbBtn=document.getElementById('hbBtn'),ncBtn=document.getElementById('ncBtn'),prBtn=document.getElementById('prBtn'),stage=document.getElementById('stage'),
      panel=document.getElementById('panel'),hint=document.getElementById('hint');

  /* ---------- Stockage ---------- */
  function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function lsSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
  function bestOf(id){return parseInt(lsGet('cuberush4-best-'+id),10)||0;}
  function saveBest(id,p){lsSet('cuberush4-best-'+id,String(p));}
  function loadMy(){
    try{
      var a=JSON.parse(lsGet('cuberush4-my')||lsGet('cuberush3-my')||'[]');my=Array.isArray(a)?a:[];
    }catch(e){my=[];}
  }
  /* Niveaux « officiels » ajoutés par le propriétaire : stockés uniquement dans son navigateur. */
  /* Niveaux intégrés au dépôt (jouables par tout le monde). Format : {id,name,diff,lvl,hue,speed,mode,end,h,objs} */
  var BAKED=[];
  var owner=false,offi=[],tapN=0,tapT=0,offAdd=-1;
  function allOff(){return BAKED.concat(offi);}
  function offCode(d){return d.name.replace(/[|\n]/g,' ')+'|'+d.diff+'|'+levelCode(d);}
  function showOffExport(){
    loadOff();
    if(!offi.length){return;}
    ov.innerHTML='<h1>Exporter <b>mes niveaux</b></h1><p>Copie ce texte et envoie-le à Claude : il intégrera ces niveaux au jeu dans ton dépôt GitHub, pour tout le monde.</p><textarea id="codeBox" readonly></textarea>'+
      '<div class="row"><button type="button" data-act="copy">Copier</button><button type="button" class="alt" data-act="close">Fermer</button></div><p id="codeMsg"></p>';
    ov.hidden=false;document.getElementById('codeBox').value=offi.map(offCode).join('\n');
  }
  function loadOff(){try{var a=JSON.parse(lsGet('cuberush4-official')||'[]');offi=Array.isArray(a)?a:[];}catch(e){offi=[];}}
  function saveOff(){return lsSet('cuberush4-official',JSON.stringify(offi));}
  function pwHash(p){var h1=0xdeadbeef,h2=0x41c6ce57,c;p='cr-owner|'+p;for(var i=0;i<p.length;i++){c=p.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}
    h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
    return (4294967296*(2097151&h2)+(h1>>>0)).toString(36);}
  var DIFFS=[['Facile',1],['Normal',2],['Difficile',3],['Très difficile',5],['Extrême',4],['Démon',6]];
  function showOwner(){
    var has=lsGet('cuberush4-ownerhash');
    ov.innerHTML='<h1>Mode <b>créateur</b></h1><p>'+(has?'Entre ton mot de passe pour ajouter des niveaux au jeu de base.':'Choisis un mot de passe : il sera mémorisé dans ce navigateur uniquement.')+'</p>'+
      '<input type="password" id="ownPw" autocomplete="off" maxlength="60" placeholder="Mot de passe">'+(has?'':'<input type="password" id="ownPw2" autocomplete="off" maxlength="60" placeholder="Confirme">')+
      '<div class="row"><button type="button" data-act="ownok">'+(has?'Déverrouiller':'Enregistrer')+'</button><button type="button" class="alt" data-act="menu">Annuler</button></div><p id="codeMsg"></p>';
    ov.hidden=false;
  }
  function showAddOff(i){
    var m=my[i];if(!m)return;offAdd=i;
    ov.innerHTML='<h1>Ajouter au <b>jeu</b></h1><p>« '+esc(m.name)+' » apparaîtra parmi les niveaux du jeu, dans ce navigateur uniquement.</p>'+
      '<input type="text" id="offName" maxlength="40" value="'+esc(m.name)+'">'+
      '<select id="offDiff">'+DIFFS.map(function(d,k){return '<option value="'+d[1]+'"'+(k===2?' selected':'')+'>'+d[0]+'</option>';}).join('')+'</select>'+
      '<div class="row"><button type="button" data-act="ogok">Ajouter</button><button type="button" class="alt" data-act="menu">Annuler</button></div><p id="codeMsg"></p>';
    ov.hidden=false;
  }
  function saveMy(){return lsSet('cuberush4-my',JSON.stringify(my));}
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function toB64(t){return btoa(unescape(encodeURIComponent(t)));}
  function fromB64(t){return decodeURIComponent(escape(atob(t)));}
  function maxX(objs){var m=0;for(var i=0;i<objs.length;i++){if(objs[i][1]>m)m=objs[i][1];}return m;}
  function levelSecs(d){
    var arr=typeof d.objs==='string'?parseObjs(d.objs):d.objs;
    var e=d.end>0?d.end:Math.max(40,maxX(arr)+12);return Math.round(e/nearSpeed(d.speed||BASE_V));
  }

  /* ---------- Audio ---------- */
  function ctxA(){
    if(!sound)return null;
    try{
      if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
      if(ac.state==='suspended')ac.resume();
      return ac;
    }catch(e){return null;}
  }
  function tone(f,d,type,vol,slideTo,bus){
    var a=ctxA();if(!a)return;vol=vol*(bus==='m'?OPT.music:OPT.sfx);if(vol<=0.0001)return;
    try{
      var o=a.createOscillator(),g=a.createGain(),t=a.currentTime;
      o.type=type;o.frequency.setValueAtTime(f,t);
      if(slideTo)o.frequency.exponentialRampToValueAtTime(Math.max(25,slideTo),t+d);
      g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
      o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+0.02);
    }catch(e){}
  }
  function sfxJump(){tone(430,0.1,'square',0.035,780);}
  function sfxPad(){tone(480,0.25,'triangle',0.06,1500);}
  function sfxCoin(){tone(880,0.09,'square',0.05,1320);setTimeout(function(){tone(1320,0.14,'square',0.05,1760);},90);}
  function sfxOrb(){tone(700,0.18,'sine',0.07,1400);}
  function sfxPortal(){tone(300,0.3,'sawtooth',0.04,900);}
  function sfxDie(){tone(240,0.4,'sawtooth',0.06,40);}
  function sfxWin(){tone(520,0.14,'square',0.05);setTimeout(function(){tone(780,0.14,'square',0.05);},130);setTimeout(function(){tone(1040,0.3,'square',0.05);},260);}
  var BASSES=[[0,0,7,5,0,0,10,7],[0,3,7,3,0,5,8,5],[0,0,3,0,5,5,7,3],[0,0,12,10,7,7,5,3]];
  function music(){
    var i=Math.floor(s.px/(T*2.2)),d=(cur&&cur.def)||{},bass=d.bass||BASSES[(cur&&cur.hueIdx)|0]||BASSES[0],root=d.root||55;
    while(lastBeat<i){
      lastBeat++;
      tone(root*Math.pow(2,bass[lastBeat%bass.length]/12),0.2,'triangle',0.055,0,'m');
      if(lastBeat%2===0){tone(150,0.14,'sine',0.11,45,'m');pulse=OPT.reduceFx?0.2:1;}
      else tone(7000,0.03,'square',0.008,0,'m');
    }
  }
  muteBtn.addEventListener('click',function(e){e.stopPropagation();sound=!sound;muteBtn.textContent='Son : '+(sound?'oui':'non');});
  muteBtn.addEventListener('pointerdown',function(e){e.stopPropagation();});
  menuBtn.addEventListener('pointerdown',function(e){e.stopPropagation();});
  menuBtn.addEventListener('click',function(e){e.stopPropagation();leaveToMenu();});
  hbBtn.addEventListener('pointerdown',function(e){e.stopPropagation();});
  hbBtn.addEventListener('click',function(e){e.stopPropagation();toggleHb();});
  function toggleHb(){showHb=!showHb;hbBtn.setAttribute('aria-pressed',showHb?'true':'false');}
  ncBtn.addEventListener('pointerdown',function(e){e.stopPropagation();});
  ncBtn.addEventListener('click',function(e){e.stopPropagation();toggleNc();});
  prBtn.addEventListener('pointerdown',function(e){e.stopPropagation();});
  prBtn.addEventListener('click',function(e){e.stopPropagation();togglePractice();});
  function togglePractice(){
    practice=!practice;if(practice){tainted=true;STATS.practiceUsed=true;saveStats();checkAch();}prBtn.setAttribute('aria-pressed',practice?'true':'false');cps=[];lastAuto=0;
    if(mode==='play'&&lv){attempts=1;respawn();hud();}
  }
  function addCheckpoint(){
    if(!practice||mode!=='play'||!R||s.dead||s.win)return;
    var sn=snapshotRunner(R);sn.beat=lastBeat;cps.push(sn);if(cps.length>40)cps.shift();
  }
  function toggleNc(){noclip=!noclip;if(noclip)tainted=true;ncBtn.setAttribute('aria-pressed',noclip?'true':'false');if(lv)lv.noclip=noclip;}

  /* ---------- Canvas ---------- */
  var scale=1;
  function resize(){
    var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
    cv.width=Math.max(2,Math.round(r.width*dpr));cv.height=Math.max(2,Math.round(r.height*dpr));
    scale=cv.width/W;
  }
  window.addEventListener('resize',resize);resize();

  /* ---------- Jeu : flux ---------- */
  function pctNow(){return lv?Math.min(100,Math.max(0,Math.floor(s.px/(lv.end*T)*100))):0;}
  function hud(){
    var p=pctNow();
    elPct.textContent=p+' %';elFill.style.width=p+'%';elAtt.textContent=attempts;elBest.textContent=testing?'—':best+' %';
  }
  function respawn(){
    tainted=noclip||practice;
    s=startState(lv,testing?(E.data&&E.data.start|0):0);
    pPx=s.px;pPy=s.py;rot=0;sq=1;parts=[];rings=[];trail=[];wtrail=[];shake=0;deadT=0;lastBeat=Math.floor(s.px/(T*2.2))-1;R=createRunner(lv,s);
    lastAuto=0;
    if(practice&&cps.length){var cp=cps[cps.length-1];restoreRunner(R,cp);lastBeat=cp.beat;pPx=s.px;pPy=s.py;lastAuto=R.simT;}
  }
  function beginPlay(data,label,id,isTest){
    cur=data;lv=mkLevel(data);lv.noclip=noclip;testing=!!isTest;practice=false;prBtn.setAttribute('aria-pressed','false');cps=[];lastAuto=0;
    best=id?bestOf(id):0;attempts=1;if(!isTest)STATS.attempts++;cur.bid=id;
    elName.textContent=label;
    hideEditor();respawn();ov.hidden=true;mode='play';
    menuBtn.textContent=isTest?'Éditeur':'Niveaux';
    hud();ctxA();
  }
  function playBuiltin(i){
    var d=LEVELS[i],data=genLevel(d);
    beginPlay(data,d.name+' · '+d.diff,d.id,false);cur.srcKind='b';cur.srcIdx=i;
  }
  function dailyInfo(){
    var d=new Date(),key=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
    var day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
    var seed=DAILY_SEEDS[day%DAILY_SEEDS.length];
    return {id:'daily-'+key,key:key,def:dailyDef(seed)};
  }
  function playDaily(){
    var di=dailyInfo(),data=genLevel(di.def);
    beginPlay(data,'Défi du jour · '+di.key,di.id,false);cur.srcKind='d';cur.srcIdx=0;
  }
  function playMy(i){
    var m=my[i];if(!m)return;
    var data=myToData(m);
    beginPlay(data,m.name,m.id,false);cur.srcKind='m';cur.srcIdx=i;
  }
  function playOff(i){
    var d=allOff()[i];if(!d)return;
    beginPlay(myToData(d),d.name+' · '+d.diff,d.id,false);cur.srcKind='o';cur.srcIdx=i;
  }
  function myToData(m){return {name:m.name,hue:m.hue,span:60,speed:m.speed,mode:m.mode,objs:m.objs,end:m.end,start:0,h:m.h||8,hueIdx:(m.hue/90|0)%4};}
  function leaveToMenu(){
    if(mode==='edit'){autosave();}
    if(mode==='play'&&testing){backToEditor();return;}
    showMenu();
  }

  /* ---------- Menu ---------- */
  function showMenu(){
    mode='menu';testing=false;hideEditor();menuBtn.textContent='Niveaux';elName.textContent='';
    loadMy();
    var h='<h1>Cube <b>Rush</b></h1><p>Joue les niveaux du jeu ou crée les tiens avec l\'éditeur.</p><h2>Niveaux du jeu</h2><div class="cards"><button class="card" type="button" data-act="daily"><span class="dot d2"></span><strong>Défi du jour</strong><em class="t2">'+dailyInfo().key+'</em><small>niveau différent chaque jour · meilleur '+bestOf(dailyInfo().id)+' %</small></button>';
    LEVELS.forEach(function(d,i){
      h+='<button class="card" type="button" data-act="pb" data-i="'+i+'"><span class="dot d'+d.lvl+'"></span><strong>'+(i+1)+'. '+esc(d.name)+'</strong><em class="t'+d.lvl+'">'+d.diff+'</em><small>'+Math.round((d.len||(d.len=genLevel(d).end))/d.speed)+' s · meilleur '+bestOf(d.id)+' %'+(COINS[d.id]?' · ● '+pop(STATS.coins[d.id])+'/3':'')+'</small></button>';
    });
    loadOff();
    allOff().forEach(function(d,i){
      h+='<button class="card" type="button" data-act="po" data-i="'+i+'"><span class="dot d'+d.lvl+'"></span><strong>'+(LEVELS.length+i+1)+'. '+esc(d.name)+'</strong><em class="t'+d.lvl+'">'+esc(d.diff)+'</em><small>'+levelSecs(myToData(d))+' s · meilleur '+bestOf(d.id)+' %</small></button>';
    });
    h+='</div>';
    if(owner&&offi.length){
      h+='<h2>Niveaux du jeu ajoutés par toi</h2><div class="mine">';
      offi.forEach(function(d,i){h+='<div class="mrow"><div class="nm">'+esc(d.name)+'<small>'+esc(d.diff)+'</small></div><button class="sm danger" type="button" data-act="ro" data-i="'+i+'">Retirer</button></div>';});
      h+='</div>';
    }
    h+='<h2>Mes niveaux</h2><div class="mine">';
    if(!my.length)h+='<p>Aucun niveau pour l\'instant. Crée le tien ou colle un code reçu d\'un ami.</p>';
    my.forEach(function(m,i){
      h+='<div class="mrow"><div class="nm">'+esc(m.name)+'<small>'+levelSecs(myToData(m))+' s · meilleur '+bestOf(m.id)+' %</small></div>'+
        '<button class="sm" type="button" data-act="pm" data-i="'+i+'">Jouer</button>'+
        '<button class="sm alt" type="button" data-act="em" data-i="'+i+'">Éditer</button>'+
        '<button class="sm alt" type="button" data-act="xm" data-i="'+i+'">Code</button>'+
        '<button class="sm alt" type="button" data-act="xj" data-i="'+i+'">JSON</button>'+
        (owner?'<button class="sm" type="button" data-act="og" data-i="'+i+'">Ajouter au jeu</button>':'')+
        '<button class="sm '+(delConfirm===i?'danger':'alt')+'" type="button" data-act="dm" data-i="'+i+'">'+(delConfirm===i?'Confirmer':'Suppr.')+'</button></div>';
    });
    h+='</div><div class="row"><button type="button" data-act="new">Créer un niveau</button><button type="button" class="alt" data-act="imp">Importer un code</button><button type="button" class="alt" data-act="opts">Options</button><button type="button" class="alt" data-act="stats">Statistiques</button>'+(owner?'<button type="button" class="alt" data-act="xo">Exporter mes niveaux du jeu</button><button type="button" class="alt" data-act="lock">Verrouiller</button>':'')+'</div>';
    h+='<p style="opacity:.5;font-size:.72rem">Cube Rush v'+VERSION+'</p>';
    ov.innerHTML=h;ov.hidden=false;
  }
  var keyCap=false;
  function showOptions(){
    var h='<h1>Opti<b>ons</b></h1>'+
      '<label class="opt">Musique<input type="range" min="0" max="100" value="'+Math.round(OPT.music*100)+'" data-opt="music"></label>'+
      '<label class="opt">Effets sonores<input type="range" min="0" max="100" value="'+Math.round(OPT.sfx*100)+'" data-opt="sfx"></label>'+
      '<label class="opt">Réduire flashs et tremblements<input type="checkbox" data-opt="reduceFx"'+(OPT.reduceFx?' checked':'')+'></label>'+
      '<label class="opt">Contraste élevé<input type="checkbox" data-opt="contrast"'+(OPT.contrast?' checked':'')+'></label>'+
      '<label class="opt">Limite d\'images par seconde<select data-opt="fps"><option value="0"'+(OPT.fps===0?' selected':'')+'>Aucune</option><option value="60"'+(OPT.fps===60?' selected':'')+'>60</option><option value="30"'+(OPT.fps===30?' selected':'')+'>30</option></select></label>'+
      '<div class="opt">Touche de saut supplémentaire<button type="button" class="sm alt" data-act="keycap">'+(keyCap?'Appuie sur une touche…':(OPT.key||'Aucune'))+'</button></div>'+
      '<div class="opt">Couleurs du héros<span>'+SKINS.map(function(k,i){var ok=skinOk(i);return '<button type="button" class="sw'+(ok?'':' lock')+'" data-act="skin" data-i="'+i+'" aria-label="'+k[0]+(ok?'':' (verrouillée)')+'" title="'+k[0]+(ok?'':' — succès : '+achName(k[3]))+'" aria-pressed="'+(i===OPT.skin)+'" style="background:linear-gradient(135deg,'+k[1]+' 50%,'+k[2]+' 50%)">'+(ok?'':'🔒')+'</button>';}).join(' ')+'</span></div>'+
      Object.keys(FORMS).map(function(m){return '<label class="opt">Forme · '+MODEN[m]+'<select data-form="'+m+'">'+FORMS[m].map(function(n,j){return '<option value="'+j+'"'+((OPT.form[m]|0)===j?' selected':'')+'>'+n+'</option>';}).join('')+'</select></label>';}).join('')+
      '<p style="opacity:.6;font-size:.75rem">Manette : le bouton A (ou B, X, Y) fait sauter.</p>'+
      '<div class="row"><button type="button" data-act="menu">Retour</button></div>';
    ov.innerHTML=h;ov.hidden=false;
  }
  function showStats(){
    var h='<h1>Statistiques</h1><p>Niveaux du jeu terminés : '+LEVELS.filter(function(d){return STATS.done[d.id];}).length+' / '+LEVELS.length+' · Tentatives : '+STATS.attempts+' · Victoires : '+STATS.wins+' · Échecs : '+STATS.deaths+' · Sauts : '+STATS.jumps+' · Pièces secrètes : '+coinTotal()+' / '+COIN_MAX+' · Défis du jour : '+STATS.daily+' · Temps de jeu : '+fmtTime(STATS.playMs)+'</p><h2>Succès</h2><div class="mine">';
    ACH.forEach(function(a){var on=!!STATS.ach[a[0]];h+='<div class="ach'+(on?'':' off')+'"><span>'+(on?'★':'☆')+'</span><span><b>'+esc(a[1])+'</b>'+esc(a[2])+'</span></div>';});
    h+='</div><div class="row"><button type="button" data-act="menu">Retour</button></div>';
    ov.innerHTML=h;ov.hidden=false;
  }
  /* Reprend les records déjà enregistrés (100 % = niveau terminé) pour que statistiques et succès reflètent la progression réelle. */
  function migrateStats(){
    LEVELS.forEach(function(d){if(bestOf(d.id)>=100)STATS.done[d.id]=1;});
    var n=Object.keys(STATS.done).length;if(STATS.wins<n)STATS.wins=n;
    saveStats();checkAch();
  }
  function applyOpts(){stage.classList.toggle('hc',!!OPT.contrast);}
  function showWin(){
    mode='win';
    var next=!testing&&cur&&cur.srcKind==='b'&&cur.srcIdx<LEVELS.length-1;
    ov.innerHTML='<h1>Niveau <b>terminé</b></h1><p>'+esc(elName.textContent)+' réussi en '+attempts+' tentative'+(attempts>1?'s':'')+'.'+(lv&&lv.coins&&lv.coins.length?' Pièces : '+pop(s.cg)+' / '+lv.coins.length+'.':'')+'</p>'+
      '<div class="row"><button type="button" data-act="again">Rejouer</button>'+(next?'<button type="button" data-act="next">Niveau suivant</button>':'')+
      (testing?'<button type="button" class="alt" data-act="ed">Retour à l\'éditeur</button>':'<button type="button" class="alt" data-act="menu">Menu</button>')+'</div>';
    ov.hidden=false;
  }
  function showExport(text,title){
    ov.innerHTML='<h1>'+esc(title)+'</h1><p>Copie ce code et envoie-le : la personne le colle dans « Importer un code ».</p><textarea id="codeBox" readonly></textarea>'+
      '<div class="row"><button type="button" data-act="copy">Copier</button><button type="button" class="alt" data-act="close">Fermer</button></div><p id="codeMsg"></p>';
    ov.hidden=false;
    var ta=document.getElementById('codeBox');ta.value=text;
  }
  function showImport(){
    ov.innerHTML='<h1>Importer</h1><p>Colle un code de niveau Cube Rush (CR1…) ou un niveau au format JSON.</p><textarea id="codeBox"></textarea>'+
      '<div class="row"><button type="button" data-act="doimp">Importer</button><button type="button" class="alt" data-act="close">Annuler</button></div><p id="codeMsg"></p>';
    ov.hidden=false;
  }
  function msg(t){var m=document.getElementById('codeMsg');if(m)m.textContent=t;}

  function levelCode(m){
    return 'CR1.'+toB64(JSON.stringify({n:m.name,h:m.hue,s:m.speed,m:m.mode,e:m.end||0,o:typeof m.objs==='string'?m.objs:serObjs(m.objs),r:m.h||8}));
  }
  function parseCode(code){
    code=String(code||'').trim();
    if(code.indexOf('CR1.')!==0)throw new Error('Code non reconnu.');
    var d=JSON.parse(fromB64(code.slice(4)));
    var objs=String(d.o||'');
    if(objs.length>400000)throw new Error('Niveau trop gros.');
    var arr=parseObjs(objs),ok={B:1,S:1,W:1,G:1,P:1,O:1,T:1};
    if(arr.length>20000)throw new Error('Niveau trop gros.');
    for(var i=0;i<arr.length;i++){if(!ok[arr[i][0]])throw new Error('Objet inconnu dans le code.');}
    var sp=Number(d.s);if(!(sp>=3&&sp<=25))sp=BASE_V;
    var rr=Number(d.r);if(!(rr>=6&&rr<=16))rr=8;
    return {id:'u'+Date.now().toString(36)+Math.floor(Math.random()*999),name:String(d.n||'Niveau importé').slice(0,40),hue:(Number(d.h)||200)%360,speed:nearSpeed(sp),mode:MODES.indexOf(d.m)>=0?d.m:'cube',end:Number(d.e)||0,objs:objs,h:rr};
  }
  function copyText(text){
    var ta=document.getElementById('codeBox');
    function fallback(){try{ta.focus();ta.select();var ok=document.execCommand&&document.execCommand('copy');msg(ok?'Code copié.':'Code sélectionné : copie-le avec Ctrl+C.');}catch(e){msg('Sélectionne le texte et copie-le à la main.');}}
    try{
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){msg('Code copié.');},fallback);}
      else fallback();
    }catch(e){fallback();}
  }

  ov.addEventListener('pointerdown',function(e){e.stopPropagation();});
  ov.addEventListener('input',function(e){
    var el=e.target,k=el&&el.dataset&&el.dataset.opt;
    if(el&&el.dataset&&el.dataset.form){OPT.form[el.dataset.form]=clampN(el.value,0,2,0)|0;saveOpt();return;}
    if(!k)return;
    if(k==='music'||k==='sfx')OPT[k]=clampN(el.value/100,0,1,0.8);
    else if(k==='reduceFx'||k==='contrast')OPT[k]=!!el.checked;
    else if(k==='fps')OPT.fps=(el.value==='30'||el.value==='60')?parseInt(el.value,10):0;
    saveOpt();applyOpts();
  });
  ov.addEventListener('click',function(e){
    var now=Date.now();
    if(mode==='menu'&&e.target.closest&&e.target.closest('h1')&&!owner){tapN=(now-tapT<2500?tapN:0)+1;tapT=now;if(tapN>=5){tapN=0;showOwner();return;}}
    var t=e.target.closest?e.target.closest('button'):null;if(!t)return;
    e.stopPropagation();
    var a=t.dataset.act,i=parseInt(t.dataset.i,10);
    if(a==='pb')playBuiltin(i);
    else if(a==='daily')playDaily();
    else if(a==='po')playOff(i);
    else if(a==='og')showAddOff(i);
    else if(a==='ogok'){
      var mm=my[offAdd];if(!mm)return;
      var nm=(document.getElementById('offName').value||mm.name).slice(0,40),dv=parseInt(document.getElementById('offDiff').value,10)||3;
      var dn=DIFFS.filter(function(d){return d[1]===dv;})[0]||DIFFS[2];
      loadOff();offi.push({id:'o'+Date.now().toString(36),name:nm,hue:mm.hue,speed:mm.speed,mode:mm.mode,end:mm.end,objs:mm.objs,h:mm.h||8,diff:dn[0],lvl:dv});
      if(!saveOff()){msg('Stockage indisponible : impossible d\'enregistrer.');return;}
      showMenu();
    }
    else if(a==='ro'){loadOff();offi.splice(i,1);saveOff();showMenu();}
    else if(a==='xo')showOffExport();
    else if(a==='lock'){owner=false;showMenu();}
    else if(a==='ownok'){
      var pw=document.getElementById('ownPw').value,saved=lsGet('cuberush4-ownerhash'),p2=document.getElementById('ownPw2');
      if(!saved){
        if(pw.length<4){msg('Au moins 4 caractères.');return;}
        if(!p2||p2.value!==pw){msg('Les deux mots de passe ne correspondent pas.');return;}
        if(!lsSet('cuberush4-ownerhash',pwHash(pw))){msg('Stockage indisponible.');return;}
        owner=true;showMenu();
      }else if(pwHash(pw)===saved){owner=true;showMenu();}
      else msg('Mot de passe incorrect.');
    }
    else if(a==='pm')playMy(i);
    else if(a==='em')openEditor(i);
    else if(a==='xm'){showExport(levelCode(my[i]),'Code du niveau');}
    else if(a==='xj'){showExport(levelToJson(my[i]),'Niveau en JSON');}
    else if(a==='dm'){
      if(delConfirm===i){my.splice(i,1);saveMy();delConfirm=-1;}else delConfirm=i;
      showMenu();
    }
    else if(a==='opts')showOptions();
    else if(a==='stats'){checkAch();showStats();}
    else if(a==='keycap'){keyCap=true;showOptions();}
    else if(a==='skin'){if(!skinOk(i)){toast('Verrouillée — succès : '+achName(SKINS[i][3]));return;}OPT.skin=i;P1=SKINS[i][1];P2=SKINS[i][2];saveOpt();showOptions();}
    else if(a==='new')openEditor(-1);
    else if(a==='imp')showImport();
    else if(a==='doimp'){
      try{
        var txt=document.getElementById('codeBox').value.trim();
        var m=txt.charAt(0)==='{'?Object.assign({id:'u'+Date.now().toString(36)+Math.floor(Math.random()*999)},validateLevelJson(txt)):parseCode(txt);
        loadMy();my.push(m);saveMy();showMenu();
      }catch(err){msg(err.message||'Code invalide.');}
    }
    else if(a==='copy')copyText(document.getElementById('codeBox').value);
    else if(a==='close'){if(mode==='edit')ov.hidden=true;else showMenu();}
    else if(a==='again'){if(testing)beginPlay(cur,elName.textContent,null,true);else if(cur.srcKind==='b')playBuiltin(cur.srcIdx);else if(cur.srcKind==='d')playDaily();else if(cur.srcKind==='o')playOff(cur.srcIdx);else playMy(cur.srcIdx);}
    else if(a==='next')playBuiltin(cur.srcIdx+1);
    else if(a==='menu')showMenu();
    else if(a==='ed')backToEditor();
  });

  /* ---------- Effets ---------- */
  function burst(x,y,n,spd,up,sz){
    for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,v=spd*(0.3+Math.random());
      parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v+up,l:0.5+Math.random()*0.4,m:0.9,sz:sz*(0.5+Math.random())});}
  }
  function onDeath(){
    deadT=0.7;shake=OPT.reduceFx?0:0.3;STATS.deaths++;saveStats();checkAch();
    var p=pctNow();if(!testing&&!tainted&&p>best){best=Math.min(99,p);if(cur.bid)saveBest(cur.bid,best);}
    burst(s.px,s.py+hsz(s)/2,36,520,150,11);sfxDie();
  }
  function onWin(){
    if(!testing&&!tainted&&cur.bid){best=100;saveBest(cur.bid,100);}
    if(!testing&&!tainted&&cur.bid){STATS.wins++;STATS.done[cur.bid]=1;STATS.coins[cur.bid]=(STATS.coins[cur.bid]|0)|(s.cg|0);if(cur.srcKind==='d'&&!STATS.dailyDone[cur.bid]){STATS.dailyDone[cur.bid]=1;STATS.daily++;}saveStats();checkAch();}
    sfxWin();burst(s.px,s.py+hsz(s)/2,40,520,200,10);showWin();
  }

  /* ---------- Rendu : primitives (repère monde, y vers le bas, bloc = 60 px) ---------- */
  function hsl(h,sat,l,a){return 'hsla('+(((h%360)+360)%360)+','+sat+'%,'+l+'%,'+(a==null?1:a)+')';}
  function rnd(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);}
  function drawText(t,x,y,size,color){ctx.font='700 '+size+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(t,x,y);}

  function pBlock(X,Y,hue){
    ctx.fillStyle=hsl(hue,55,15);ctx.fillRect(X,Y,T,T);
    ctx.strokeStyle=hsl(hue,90,66);ctx.lineWidth=3;ctx.strokeRect(X+1.5,Y+1.5,T-3,T-3);
    ctx.strokeStyle=hsl(hue,70,55,0.3);ctx.lineWidth=1;ctx.strokeRect(X+10,Y+10,T-20,T-20);
  }
  function pSpike(X,Y,inv){
    ctx.beginPath();
    if(inv){ctx.moveTo(X+4,Y);ctx.lineTo(X+T/2,Y+T-3);ctx.lineTo(X+T-4,Y);}
    else{ctx.moveTo(X+4,Y+T);ctx.lineTo(X+T/2,Y+3);ctx.lineTo(X+T-4,Y+T);}
    ctx.closePath();ctx.fillStyle='#1a0714';ctx.fill();
    ctx.strokeStyle='#ff3d8b';ctx.lineWidth=3;ctx.lineJoin='round';ctx.stroke();
    ctx.beginPath();
    if(inv){ctx.moveTo(X+T/2-6,Y+8);ctx.lineTo(X+T/2,Y+26);ctx.lineTo(X+T/2+6,Y+8);}
    else{ctx.moveTo(X+T/2-6,Y+T-8);ctx.lineTo(X+T/2,Y+T-26);ctx.lineTo(X+T/2+6,Y+T-8);}
    ctx.fillStyle='rgba(255,61,139,.28)';ctx.fill();
  }
  function pSaw(cx,cy,ang){
    ctx.beginPath();
    for(var q=0;q<24;q++){var an=q*Math.PI/12+ang,rd=(q%2)?19:28;ctx.lineTo(cx+Math.cos(an)*rd,cy+Math.sin(an)*rd);}
    ctx.closePath();ctx.fillStyle='#2a1204';ctx.fill();ctx.strokeStyle='#ff7a2f';ctx.lineWidth=3;ctx.lineJoin='round';ctx.stroke();
    ctx.beginPath();ctx.arc(cx,cy,7,0,Math.PI*2);ctx.fillStyle='#ff7a2f';ctx.fill();
  }
  function pPad(X,Y,col,inv){
    var py=inv?Y:Y+T-12;
    ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=12;
    ctx.beginPath();
    if(inv){ctx.moveTo(X+6,py);ctx.lineTo(X+T-6,py);ctx.lineTo(X+T-14,py+12);ctx.lineTo(X+14,py+12);}
    else{ctx.moveTo(X+14,py);ctx.lineTo(X+T-14,py);ctx.lineTo(X+T-6,py+12);ctx.lineTo(X+6,py+12);}
    ctx.closePath();ctx.fill();ctx.shadowBlur=0;
  }
  function pOrb(cx,cy,k,pr,alpha,tt){
    var col=ORBC[k]||'#ffd23f';
    ctx.globalAlpha=alpha;
    ctx.strokeStyle=k==='k'?'#ffffff':col;ctx.lineWidth=3;ctx.shadowColor=col;ctx.shadowBlur=16;
    ctx.beginPath();ctx.arc(cx,cy,26*pr,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
    ctx.globalAlpha=alpha*(k==='k'?1:0.45);ctx.fillStyle=k==='k'?'#0b0b14':col;
    ctx.beginPath();ctx.arc(cx,cy,15,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=alpha;
    if(k==='d'||k==='e'){
      ctx.save();ctx.translate(cx,cy);if(k==='e')ctx.rotate(-Math.PI/4);
      ctx.fillStyle=DK;ctx.beginPath();ctx.moveTo(-7,-7);ctx.lineTo(8,0);ctx.lineTo(-7,7);ctx.closePath();ctx.fill();ctx.restore();
    }else if(k==='g'||k==='b'){
      ctx.fillStyle=k==='b'?'#03101f':'#03180c';ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(7,0);ctx.lineTo(-7,0);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(7,0);ctx.lineTo(-7,0);ctx.closePath();ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function portalLook(k,v){
    if(k==='grav')return {c:v>0?'#3fa9ff':'#ffd23f',l:v>0?'▼':'▲'};
    if(k==='speed')return {c:SPDC[v]||'#3fa9ff',l:SPDL[v]||'×1'};
    if(k==='size')return {c:v?'#ff7ad9':'#4be08a',l:v?'MINI':'NORM'};
    return {c:MODEC[v]||'#fff',l:MODEL[v]||'?'};
  }
  function pPortal(cx,yTop,yBot,k,v){
    var p=portalLook(k,v),ry=(yBot-yTop)/2,cy=(yTop+yBot)/2;
    ctx.strokeStyle=p.c;ctx.lineWidth=4;ctx.shadowColor=p.c;ctx.shadowBlur=14;
    ctx.beginPath();ctx.ellipse(cx,cy,15,ry,0,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
    ctx.globalAlpha=0.16;ctx.fillStyle=p.c;ctx.fill();ctx.globalAlpha=1;
    var ty=cy;if(ry*2>300)ty=yBot-90;
    ctx.fillStyle='rgba(6,7,20,.8)';ctx.fillRect(cx-22,ty-11,44,22);
    drawText(p.l,cx,ty,12,p.c);
  }

  /* ---------- Rendu : modes de jeu ---------- */
  var FORMS={cube:['Classique','Visière','Cible'],ship:['Classique','Fusée','Delta'],ball:['Engrenage','Planète','Œil'],ufo:['Classique','Bulle','Tripode'],wave:['Classique','Chevron','Diamant'],robot:['Classique','Tank','Pixel'],spider:['Classique','Scarabée','Crabe'],swing:['Classique','Hélico','Ballon']};
  function cubeFace(S){
    var h=S/2,lw=Math.max(3,S/10),q=S*0.36;
    ctx.fillStyle=P1;ctx.fillRect(-h,-h,S,S);
    ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(-h,-h,S,S*0.14);ctx.fillRect(-h,-h,S*0.14,S);
    ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(-h,h-S*0.12,S,S*0.12);ctx.fillRect(h-S*0.12,-h,S*0.12,S);
    ctx.fillStyle=P2;ctx.fillRect(-q,-q,q*2,q*2);
    ctx.strokeStyle=DK;ctx.lineWidth=lw;ctx.strokeRect(-h+lw/2,-h+lw/2,S-lw,S-lw);
    ctx.lineWidth=Math.max(2,S/16);ctx.strokeRect(-q,-q,q*2,q*2);
    ctx.fillStyle=DK;ctx.fillRect(-S*0.26,-S*0.18,S*0.17,S*0.22);ctx.fillRect(S*0.09,-S*0.18,S*0.17,S*0.22);
    ctx.fillStyle='#fff';ctx.fillRect(-S*0.23,-S*0.16,S*0.06,S*0.08);ctx.fillRect(S*0.12,-S*0.16,S*0.06,S*0.08);
    ctx.fillStyle=DK;ctx.fillRect(-S*0.22,S*0.13,S*0.44,S*0.08);
  }
  function circ(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
  function drawPlayerShape(m,S,gs,rotA,tt,grounded){
    var hs=S/2,k,lw=Math.max(3,S/11),f=(OPT.form&&OPT.form[m])|0;
    ctx.shadowColor=P1;ctx.shadowBlur=16;ctx.lineJoin='round';ctx.lineCap='round';
    ctx.strokeStyle=DK;ctx.lineWidth=lw;
    if(m==='ship'){
      ctx.rotate(rotA);if(gs<0)ctx.scale(1,-1);
      ctx.shadowBlur=0;
      var fl=S*(0.22+0.1*Math.sin(tt*50));
      ctx.fillStyle='#ffb02e';ctx.beginPath();ctx.moveTo(-S*0.62,S*0.02);ctx.lineTo(-S*0.62-fl,S*0.1);ctx.lineTo(-S*0.62,S*0.18);ctx.closePath();ctx.fill();
      ctx.fillStyle='#fff6c8';ctx.beginPath();ctx.moveTo(-S*0.62,S*0.06);ctx.lineTo(-S*0.62-fl*0.55,S*0.1);ctx.lineTo(-S*0.62,S*0.14);ctx.closePath();ctx.fill();
      if(f===1){
        ctx.shadowColor=P1;ctx.shadowBlur=12;
        ctx.fillStyle=P1;ctx.beginPath();ctx.moveTo(-S*0.62,S*0.1);ctx.lineTo(-S*0.62,-S*0.2);ctx.quadraticCurveTo(S*0.2,-S*0.34,S*0.78,S*0.1);ctx.quadraticCurveTo(S*0.2,S*0.34,-S*0.62,S*0.1);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.stroke();
        ctx.fillStyle=P2;ctx.beginPath();ctx.moveTo(-S*0.4,-S*0.2);ctx.lineTo(-S*0.72,-S*0.46);ctx.lineTo(-S*0.2,-S*0.24);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.beginPath();ctx.moveTo(-S*0.4,S*0.38);ctx.lineTo(-S*0.72,S*0.6);ctx.lineTo(-S*0.2,S*0.3);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle='#bff';circ(S*0.12,S*0.02,S*0.15);ctx.fill();ctx.stroke();
      }else if(f===2){
        ctx.shadowColor=P1;ctx.shadowBlur=12;
        ctx.fillStyle=P1;ctx.beginPath();ctx.moveTo(S*0.72,S*0.1);ctx.lineTo(-S*0.6,-S*0.3);ctx.lineTo(-S*0.36,S*0.1);ctx.lineTo(-S*0.6,S*0.5);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.stroke();
        ctx.fillStyle=P2;ctx.beginPath();ctx.moveTo(S*0.36,S*0.1);ctx.lineTo(-S*0.3,-S*0.12);ctx.lineTo(-S*0.18,S*0.1);ctx.lineTo(-S*0.3,S*0.32);ctx.closePath();ctx.fill();
        ctx.fillStyle=DK;circ(S*0.04,S*0.1,S*0.07);ctx.fill();
      }else{
        ctx.shadowColor=P1;ctx.shadowBlur=14;
        ctx.save();ctx.translate(S*0.04,-S*0.25);cubeFace(S*0.56);ctx.restore();
        ctx.shadowBlur=0;
        ctx.fillStyle=P2;
        ctx.beginPath();ctx.moveTo(-S*0.62,-S*0.06);ctx.quadraticCurveTo(-S*0.1,-S*0.12,S*0.5,-S*0.08);ctx.lineTo(S*0.74,S*0.08);ctx.lineTo(S*0.46,S*0.28);ctx.lineTo(-S*0.44,S*0.28);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle='rgba(255,255,255,.28)';ctx.beginPath();ctx.moveTo(-S*0.5,-S*0.04);ctx.quadraticCurveTo(-S*0.1,-S*0.1,S*0.46,-S*0.06);ctx.lineTo(S*0.5,S*0.02);ctx.lineTo(-S*0.5,S*0.02);ctx.closePath();ctx.fill();
        ctx.fillStyle=P1;
        ctx.beginPath();ctx.moveTo(-S*0.5,-S*0.06);ctx.lineTo(-S*0.78,-S*0.3);ctx.lineTo(-S*0.66,S*0.02);ctx.lineTo(-S*0.4,S*0.06);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle=DK;for(k=0;k<3;k++){circ(-S*0.2+k*S*0.2,S*0.14,S*0.04);ctx.fill();}
      }
    }else if(m==='ball'){
      ctx.rotate(rotA);
      if(f===1){
        ctx.fillStyle=P1;circ(0,0,hs*0.78);ctx.fill();ctx.shadowBlur=0;ctx.stroke();
        ctx.fillStyle='rgba(255,255,255,.3)';circ(-hs*0.25,-hs*0.28,hs*0.28);ctx.fill();
        ctx.strokeStyle=P2;ctx.lineWidth=Math.max(4,S/9);ctx.beginPath();ctx.ellipse(0,0,hs*1.05,hs*0.32,-0.5,0,Math.PI*2);ctx.stroke();
        ctx.strokeStyle=DK;ctx.lineWidth=Math.max(1.5,S/28);ctx.beginPath();ctx.ellipse(0,0,hs*1.05,hs*0.32,-0.5,0,Math.PI*2);ctx.stroke();
      }else if(f===2){
        ctx.fillStyle='#f4f8ff';circ(0,0,hs);ctx.fill();ctx.shadowBlur=0;ctx.stroke();
        ctx.fillStyle=P1;circ(hs*0.18,0,hs*0.6);ctx.fill();ctx.stroke();
        ctx.fillStyle=P2;circ(hs*0.18,0,hs*0.36);ctx.fill();
        ctx.fillStyle=DK;circ(hs*0.18,0,hs*0.2);ctx.fill();
        ctx.fillStyle='#fff';circ(hs*0.06,-hs*0.12,hs*0.08);ctx.fill();
      }else{
        ctx.fillStyle=P1;circ(0,0,hs);ctx.fill();ctx.shadowBlur=0;ctx.stroke();
        ctx.fillStyle=P2;
        for(k=0;k<8;k++){ctx.save();ctx.rotate(k*Math.PI/4);ctx.fillRect(hs*0.7,-S*0.06,hs*0.28,S*0.12);ctx.restore();}
        circ(0,0,hs*0.66);ctx.fill();ctx.stroke();
        ctx.lineWidth=Math.max(2,S/20);
        for(k=0;k<3;k++){ctx.save();ctx.rotate(k*Math.PI/3);ctx.beginPath();ctx.moveTo(-hs*0.66,0);ctx.lineTo(hs*0.66,0);ctx.stroke();ctx.restore();}
        ctx.lineWidth=lw;
        ctx.fillStyle=P1;circ(0,0,hs*0.26);ctx.fill();ctx.stroke();
        ctx.fillStyle=DK;circ(0,0,hs*0.1);ctx.fill();
      }
    }else if(m==='ufo'){
      if(gs<0)ctx.scale(1,-1);
      ctx.shadowBlur=0;
      var gl=ctx.createLinearGradient(0,S*0.3,0,S*0.7);gl.addColorStop(0,'rgba(255,255,255,.22)');gl.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=gl;ctx.beginPath();ctx.moveTo(-S*0.22,S*0.3);ctx.lineTo(S*0.22,S*0.3);ctx.lineTo(S*0.42,S*0.7);ctx.lineTo(-S*0.42,S*0.7);ctx.closePath();ctx.fill();
      if(f===1){
        ctx.shadowColor=P1;ctx.shadowBlur=14;
        ctx.fillStyle=P1;circ(0,0,S*0.46);ctx.fill();ctx.shadowBlur=0;ctx.stroke();
        ctx.fillStyle=P2;ctx.fillRect(-S*0.46,-S*0.06,S*0.92,S*0.14);
        ctx.strokeRect(-S*0.46,-S*0.06,S*0.92,S*0.14);
        ctx.fillStyle=DK;circ(-S*0.16,-S*0.22,S*0.07);ctx.fill();circ(S*0.16,-S*0.22,S*0.07);ctx.fill();
        ctx.fillStyle='#fff';circ(-S*0.14,-S*0.24,S*0.025);ctx.fill();circ(S*0.18,-S*0.24,S*0.025);ctx.fill();
      }else if(f===2){
        ctx.strokeStyle=P2;ctx.lineWidth=Math.max(3,S/12);ctx.beginPath();
        ctx.moveTo(-S*0.3,S*0.2);ctx.lineTo(-S*0.5,S*0.46);ctx.moveTo(S*0.3,S*0.2);ctx.lineTo(S*0.5,S*0.46);ctx.moveTo(0,S*0.24);ctx.lineTo(0,S*0.46);ctx.stroke();
        ctx.strokeStyle=DK;ctx.lineWidth=lw;
        ctx.shadowColor=P1;ctx.shadowBlur=12;
        ctx.fillStyle=P1;ctx.beginPath();ctx.moveTo(-S*0.56,S*0.2);ctx.lineTo(-S*0.3,-S*0.04);ctx.lineTo(S*0.3,-S*0.04);ctx.lineTo(S*0.56,S*0.2);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.stroke();
        ctx.fillStyle=P2;ctx.beginPath();ctx.moveTo(-S*0.26,-S*0.04);ctx.lineTo(-S*0.16,-S*0.4);ctx.lineTo(S*0.16,-S*0.4);ctx.lineTo(S*0.26,-S*0.04);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle=DK;ctx.fillRect(-S*0.1,-S*0.3,S*0.2,S*0.1);
      }else{
        ctx.shadowColor=P1;ctx.shadowBlur=14;
        ctx.save();ctx.translate(0,-S*0.2);cubeFace(S*0.5);ctx.restore();
        ctx.shadowBlur=0;
        ctx.fillStyle='rgba(180,255,255,.24)';ctx.beginPath();ctx.arc(0,-S*0.02,S*0.42,Math.PI,0);ctx.closePath();ctx.fill();
        ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-S*0.02,S*0.42,Math.PI,0);ctx.stroke();
        ctx.strokeStyle=DK;ctx.lineWidth=lw;
        ctx.fillStyle=P2;ctx.beginPath();ctx.ellipse(0,S*0.14,S*0.58,S*0.22,0,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.fillStyle=P1;ctx.beginPath();ctx.ellipse(0,S*0.08,S*0.42,S*0.09,0,0,Math.PI*2);ctx.fill();
        for(k=-2;k<=2;k++){ctx.fillStyle=((Math.floor(tt*6)+k)&1)?'#fff6a8':'#ffd23f';circ(k*S*0.2,S*0.2,S*0.04);ctx.fill();}
      }
    }else if(m==='wave'){
      ctx.rotate(rotA);
      if(f===1){
        ctx.fillStyle=P1;ctx.beginPath();ctx.moveTo(S*0.64,0);ctx.lineTo(S*0.04,-S*0.5);ctx.lineTo(-S*0.2,-S*0.5);ctx.lineTo(S*0.28,0);ctx.lineTo(-S*0.2,S*0.5);ctx.lineTo(S*0.04,S*0.5);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.stroke();
        ctx.fillStyle=P2;ctx.beginPath();ctx.moveTo(-S*0.3,-S*0.5);ctx.lineTo(-S*0.54,-S*0.5);ctx.lineTo(-S*0.06,0);ctx.lineTo(-S*0.54,S*0.5);ctx.lineTo(-S*0.3,S*0.5);ctx.lineTo(-S*0.78+S*0.4,0);ctx.closePath();ctx.fill();ctx.stroke();
      }else if(f===2){
        ctx.fillStyle=P1;ctx.beginPath();ctx.moveTo(S*0.6,0);ctx.lineTo(0,-S*0.46);ctx.lineTo(-S*0.5,0);ctx.lineTo(0,S*0.46);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.stroke();
        ctx.fillStyle=P2;ctx.beginPath();ctx.moveTo(S*0.3,0);ctx.lineTo(0,-S*0.22);ctx.lineTo(-S*0.24,0);ctx.lineTo(0,S*0.22);ctx.closePath();ctx.fill();
        ctx.fillStyle=DK;circ(0,0,S*0.07);ctx.fill();
      }else{
        ctx.fillStyle=P1;ctx.beginPath();ctx.moveTo(S*0.66,0);ctx.lineTo(-S*0.5,-S*0.48);ctx.lineTo(-S*0.22,0);ctx.lineTo(-S*0.5,S*0.48);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.stroke();
        ctx.fillStyle=P2;ctx.beginPath();ctx.moveTo(S*0.34,0);ctx.lineTo(-S*0.26,-S*0.24);ctx.lineTo(-S*0.1,0);ctx.lineTo(-S*0.26,S*0.24);ctx.closePath();ctx.fill();
        ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(S*0.66,0);ctx.lineTo(-S*0.5,-S*0.48);ctx.lineTo(-S*0.22,0);ctx.closePath();ctx.fill();
        ctx.fillStyle=DK;circ(S*0.08,0,S*0.07);ctx.fill();
        ctx.fillStyle='#fff';circ(S*0.1,-S*0.02,S*0.025);ctx.fill();
      }
    }else if(m==='robot'){
      if(gs<0)ctx.scale(1,-1);
      var ph=grounded?Math.sin(tt*16)*S*0.07:0;
      ctx.shadowBlur=0;
      if(f===1){
        ctx.fillStyle=DK;ctx.fillRect(-hs,S*0.22,S,S*0.28);
        ctx.fillStyle=P2;for(k=0;k<4;k++){circ(-S*0.36+k*S*0.24,S*0.36,S*0.09);ctx.fill();}
        ctx.shadowColor=P1;ctx.shadowBlur=12;
        ctx.fillStyle=P1;ctx.fillRect(-hs*0.86,-hs*0.5,S*0.86,S*0.56);ctx.shadowBlur=0;ctx.strokeRect(-hs*0.86,-hs*0.5,S*0.86,S*0.56);
        ctx.fillStyle=P2;ctx.fillRect(-S*0.2,-S*0.62,S*0.4,S*0.16);ctx.strokeRect(-S*0.2,-S*0.62,S*0.4,S*0.16);
        ctx.fillStyle=P2;ctx.fillRect(hs*0.1,-S*0.24,S*0.52,S*0.12);ctx.strokeRect(hs*0.1,-S*0.24,S*0.52,S*0.12);
        ctx.fillStyle='#7df9ff';ctx.fillRect(-S*0.3,-S*0.3,S*0.2,S*0.14);
      }else if(f===2){
        ctx.fillStyle=P2;ctx.fillRect(-S*0.26,S*0.3,S*0.14,S*0.2+ph);ctx.fillRect(S*0.12,S*0.3,S*0.14,S*0.2-ph);
        ctx.shadowColor=P1;ctx.shadowBlur=12;
        ctx.save();ctx.translate(0,-S*0.06);cubeFace(S*0.76);ctx.restore();ctx.shadowBlur=0;
        ctx.fillStyle=P2;ctx.fillRect(-S*0.52,-S*0.12,S*0.1,S*0.26);ctx.fillRect(S*0.42,-S*0.12,S*0.1,S*0.26);
      }else{
        ctx.fillStyle=P2;
        ctx.fillRect(-S*0.3,S*0.12,S*0.2,S*0.28+ph);ctx.strokeRect(-S*0.3,S*0.12,S*0.2,S*0.28+ph);
        ctx.fillRect(S*0.08,S*0.12,S*0.2,S*0.28-ph);ctx.strokeRect(S*0.08,S*0.12,S*0.2,S*0.28-ph);
        ctx.fillStyle=P1;ctx.fillRect(-S*0.38,S*0.36+ph,S*0.32,S*0.12);ctx.fillRect(S*0.04,S*0.36-ph,S*0.32,S*0.12);
        ctx.strokeStyle=P2;ctx.lineWidth=Math.max(2,S/20);ctx.beginPath();ctx.moveTo(0,-hs*0.95);ctx.lineTo(0,-hs*1.12);ctx.stroke();
        ctx.fillStyle=(Math.floor(tt*4)&1)?'#ff5d5d':'#ffd0d0';circ(0,-hs*1.14,S*0.05);ctx.fill();
        ctx.strokeStyle=DK;ctx.lineWidth=lw;
        ctx.shadowColor=P1;ctx.shadowBlur=14;
        ctx.fillStyle=P1;ctx.fillRect(-hs*0.92,-hs*0.95,S*0.92,S*0.72);ctx.shadowBlur=0;ctx.strokeRect(-hs*0.92,-hs*0.95,S*0.92,S*0.72);
        ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(-hs*0.92,-hs*0.95,S*0.92,S*0.1);
        ctx.fillStyle=DK;ctx.fillRect(-S*0.1,-S*0.34,S*0.5,S*0.24);
        ctx.fillStyle='#7df9ff';ctx.fillRect(S*0.02,-S*0.3,S*0.12,S*0.16);ctx.fillRect(S*0.22,-S*0.3,S*0.12,S*0.16);
        ctx.fillStyle=P2;ctx.fillRect(-hs*0.92,-hs*0.95,S*0.14,S*0.72);
      }
    }else if(m==='spider'){
      if(gs<0)ctx.scale(1,-1);
      ctx.shadowBlur=0;
      var sw=grounded?Math.sin(tt*18)*S*0.07:Math.sin(tt*10)*S*0.03,sg,leg;
      /* pattes : trait sombre épais puis trait clair par-dessus */
      leg=function(w,col){
        ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();
        for(sg=-1;sg<=1;sg+=2){
          ctx.moveTo(sg*S*0.2,S*0.0);ctx.lineTo(sg*S*0.52,-S*0.2+sw*sg);ctx.lineTo(sg*S*0.7,S*0.5);
          ctx.moveTo(sg*S*0.2,S*0.2);ctx.lineTo(sg*S*0.5,S*0.18-sw*sg);ctx.lineTo(sg*S*0.46,S*0.5);
        }
        ctx.stroke();
      };
      if(f===1){
        leg(Math.max(5,S/6),DK);leg(Math.max(3,S/10),P2);
        ctx.shadowColor=P1;ctx.shadowBlur=14;
        ctx.fillStyle=P1;ctx.beginPath();ctx.moveTo(-S*0.46,S*0.22);ctx.quadraticCurveTo(-S*0.46,-S*0.5,0,-S*0.5);ctx.quadraticCurveTo(S*0.46,-S*0.5,S*0.46,S*0.22);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=DK;ctx.lineWidth=lw;ctx.stroke();
        ctx.fillStyle=P2;ctx.fillRect(-S*0.05,-S*0.5,S*0.1,S*0.72);
        ctx.fillStyle=DK;circ(-S*0.22,-S*0.04,S*0.07);ctx.fill();circ(S*0.22,-S*0.04,S*0.07);ctx.fill();
        ctx.fillStyle='#fff';circ(-S*0.2,-S*0.06,S*0.025);ctx.fill();circ(S*0.24,-S*0.06,S*0.025);ctx.fill();
      }else if(f===2){
        leg(Math.max(5,S/6),DK);leg(Math.max(3,S/10),P2);
        ctx.shadowColor=P1;ctx.shadowBlur=14;
        ctx.fillStyle=P1;ctx.beginPath();ctx.moveTo(-S*0.44,S*0.2);ctx.lineTo(-S*0.5,-S*0.2);ctx.lineTo(-S*0.2,-S*0.4);ctx.lineTo(S*0.2,-S*0.4);ctx.lineTo(S*0.5,-S*0.2);ctx.lineTo(S*0.44,S*0.2);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=DK;ctx.lineWidth=lw;ctx.stroke();
        ctx.fillStyle=DK;ctx.fillRect(-S*0.3,-S*0.2,S*0.6,S*0.18);
        ctx.fillStyle='#ff5d5d';ctx.fillRect(-S*0.24,-S*0.16,S*0.14,S*0.1);ctx.fillRect(S*0.1,-S*0.16,S*0.14,S*0.1);
      }else{
        /* corps cube, longues pattes anguleuses, crocs */
        leg(Math.max(5,S/6),DK);leg(Math.max(3,S/10),P2);
        ctx.shadowColor=P1;ctx.shadowBlur=14;
        ctx.save();ctx.translate(0,-S*0.02);cubeFace(S*0.7);ctx.restore();ctx.shadowBlur=0;
        ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-S*0.14,S*0.26);ctx.lineTo(-S*0.06,S*0.26);ctx.lineTo(-S*0.1,S*0.38);ctx.closePath();ctx.moveTo(S*0.14,S*0.26);ctx.lineTo(S*0.06,S*0.26);ctx.lineTo(S*0.1,S*0.38);ctx.closePath();ctx.fill();
      }
    }else if(m==='swing'){
      ctx.rotate(rotA*0.5);if(gs<0)ctx.scale(1,-1);
      ctx.shadowBlur=0;
      var fw=Math.sin(tt*30)*S*0.1;
      if(f===1){
        ctx.fillStyle=P2;ctx.fillRect(-S*0.7,-S*0.12,S*0.34,S*0.1);
        ctx.strokeStyle=P2;ctx.lineWidth=Math.max(3,S/12);var rb=Math.abs(Math.cos(tt*38))*S*0.8+S*0.1;
        ctx.beginPath();ctx.moveTo(-rb,-S*0.52);ctx.lineTo(rb,-S*0.52);ctx.moveTo(0,-S*0.5);ctx.lineTo(0,-S*0.3);ctx.stroke();
        ctx.shadowColor=P1;ctx.shadowBlur=14;
        ctx.save();ctx.translate(0,S*0.04);cubeFace(S*0.7);ctx.restore();ctx.shadowBlur=0;
        ctx.strokeStyle=DK;ctx.lineWidth=lw;
      }else if(f===2){
        ctx.shadowColor=P1;ctx.shadowBlur=14;
        ctx.fillStyle=P1;circ(0,-S*0.1,S*0.44);ctx.fill();ctx.shadowBlur=0;ctx.stroke();
        ctx.fillStyle='rgba(255,255,255,.3)';circ(-S*0.16,-S*0.26,S*0.14);ctx.fill();
        ctx.fillStyle=DK;circ(-S*0.14,-S*0.12,S*0.07);ctx.fill();circ(S*0.14,-S*0.12,S*0.07);ctx.fill();
        ctx.fillRect(-S*0.12,S*0.04,S*0.24,S*0.05);
        ctx.fillStyle=P2;ctx.fillRect(-S*0.1,S*0.32,S*0.2,S*0.12);ctx.strokeRect(-S*0.1,S*0.32,S*0.2,S*0.12);
        ctx.fillStyle=P2;ctx.beginPath();ctx.moveTo(-S*0.1,S*0.44);ctx.lineTo(-S*0.5,S*0.56+fw);ctx.lineTo(-S*0.1,S*0.52);ctx.closePath();ctx.moveTo(S*0.1,S*0.44);ctx.lineTo(S*0.5,S*0.56+fw);ctx.lineTo(S*0.1,S*0.52);ctx.closePath();ctx.fill();
      }else{
        /* cube + deux ailes à réaction qui battent */
        ctx.fillStyle=P2;
        ctx.beginPath();ctx.moveTo(-S*0.34,-S*0.1);ctx.lineTo(-S*0.82,-S*0.46-fw*2);ctx.lineTo(-S*0.78,-S*0.1);ctx.lineTo(-S*0.34,S*0.1);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.beginPath();ctx.moveTo(S*0.34,-S*0.1);ctx.lineTo(S*0.82,-S*0.46-fw*2);ctx.lineTo(S*0.78,-S*0.1);ctx.lineTo(S*0.34,S*0.1);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.shadowColor=P1;ctx.shadowBlur=14;
        ctx.save();ctx.translate(0,S*0.02);cubeFace(S*0.66);ctx.restore();ctx.shadowBlur=0;
        ctx.fillStyle='#ffb02e';ctx.beginPath();ctx.moveTo(-S*0.2,S*0.36);ctx.lineTo(-S*0.1,S*0.36+S*0.2+fw);ctx.lineTo(0,S*0.36);ctx.closePath();ctx.moveTo(S*0.2,S*0.36);ctx.lineTo(S*0.1,S*0.36+S*0.2-fw);ctx.lineTo(0,S*0.36);ctx.closePath();ctx.fill();
      }
    }else{
      ctx.rotate(rotA);
      if(f===1){
        ctx.fillStyle=P1;ctx.fillRect(-hs,-hs,S,S);ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(-hs,-hs,S,S*0.14);
        ctx.strokeRect(-hs+lw/2,-hs+lw/2,S-lw,S-lw);
        ctx.fillStyle=DK;ctx.fillRect(-hs*0.78,-S*0.22,S*0.78,S*0.3);
        ctx.fillStyle=P2;ctx.fillRect(-S*0.3,-S*0.14,S*0.2,S*0.14);ctx.fillRect(S*0.1,-S*0.14,S*0.2,S*0.14);
        ctx.fillStyle=DK;ctx.fillRect(-S*0.24,S*0.2,S*0.48,S*0.07);
      }else if(f===2){
        ctx.fillStyle=P1;ctx.fillRect(-hs,-hs,S,S);
        ctx.fillStyle=P2;ctx.fillRect(-S*0.34,-S*0.34,S*0.68,S*0.68);
        ctx.fillStyle=P1;ctx.fillRect(-S*0.18,-S*0.18,S*0.36,S*0.36);
        ctx.fillStyle=DK;ctx.fillRect(-S*0.07,-S*0.07,S*0.14,S*0.14);
        ctx.strokeRect(-hs+lw/2,-hs+lw/2,S-lw,S-lw);ctx.lineWidth=Math.max(2,S/18);ctx.strokeRect(-S*0.34,-S*0.34,S*0.68,S*0.68);ctx.strokeRect(-S*0.18,-S*0.18,S*0.36,S*0.36);
      }else cubeFace(S);
    }
    ctx.shadowBlur=0;
  }

  function drawWorld(L,hue,c0,c1,used,tt,ca){
    var i,j,cc,X,Y,gcol=hsl(hue,95,62),run=-1;
    for(i=c0;i<=c1+1;i++){
      cc=L.cols[i];
      var solid=i<=c1&&!(cc&&cc.g);
      if(solid&&run<0)run=i;
      if(!solid&&run>=0){
        var a=run*T,w=(i-run)*T;
        ctx.fillStyle=hsl(hue,55,13);ctx.fillRect(a,0,w,600);
        ctx.fillStyle=gcol;ctx.shadowColor=gcol;ctx.shadowBlur=12;ctx.fillRect(a,-2,w,4);ctx.shadowBlur=0;
        ctx.strokeStyle=hsl(hue,60,40,0.25);ctx.lineWidth=1;
        for(j=run;j<i;j++){ctx.beginPath();ctx.moveTo(j*T,0);ctx.lineTo(j*T,80);ctx.stroke();}
        run=-1;
      }
    }
    ctx.fillStyle=hsl(hue,55,11,0.9);ctx.fillRect(c0*T,-L.cpx-400,(c1-c0+1)*T,400);
    ctx.globalAlpha=ca;ctx.fillStyle=gcol;ctx.fillRect(c0*T,-L.cpx-2,(c1-c0+1)*T,4);ctx.globalAlpha=1;

    for(i=c0;i<=c1;i++){
      cc=L.cols[i];if(!cc)continue;
      for(j=0;j<cc.b.length;j++){var b=cc.b[j];pBlock(b.x*T,-(b.y+1)*T,hue);}
      for(j=0;j<cc.s.length;j++){var sp=cc.s[j];pSpike(sp.x*T,-(sp.y+1)*T,sp.r);}
      for(j=0;j<cc.w.length;j++){var sw=cc.w[j];pSaw((sw.x+0.5)*T,-(sw.y+0.5)*T,tt*6);}
      for(j=0;j<cc.p.length;j++){var pd=cc.p[j];pPad(pd.x*T,-(pd.y+1)*T,ORBC[pd.k]||'#ffd23f',pd.r);}
    }
    for(i=0;i<L.orbs.length;i++){
      var o=L.orbs[i];if(o.x<c0-1||o.x>c1+1)continue;
      var us=used&&used.indexOf(o.id)>=0;
      pOrb((o.x+0.5)*T,-(o.y+0.5)*T,o.k,1+Math.sin(tt*5+o.x)*0.08,us?0.3:1,tt);
    }
    if(L.coins&&used){
      for(i=0;i<L.coins.length;i++){
        var cn=L.coins[i];if(cn.x<c0*T-T||cn.x>(c1+2)*T)continue;
        if(s.cg&(1<<i))continue;
        var own=cur&&cur.bid&&((STATS.coins[cur.bid]|0)&(1<<i)),sx=Math.abs(Math.cos(tt*3+i))*0.7+0.3,cyy=-cn.y+Math.sin(tt*4+i)*4;
        ctx.save();ctx.translate(cn.x,cyy);ctx.scale(sx,1);ctx.globalAlpha=own?0.4:1;
        ctx.shadowColor='#ffd23f';ctx.shadowBlur=14;ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(0,0,19,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
        ctx.strokeStyle='#8a5a00';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.restore();
      }
    }
    for(i=0;i<L.portals.length;i++){
      var p=L.portals[i];if(p.x<c0-1||p.x>c1+1)continue;
      pPortal((p.x+0.5)*T,-(p.y+p.hh)*T,-p.y*T,p.k,p.v);
    }
  }

  var s_bsz=18;
  function drawHitboxes(L,c0,c1,sx,sy,h,tt){
    var i,j,cc;
    ctx.lineWidth=2;
    for(i=c0;i<=c1;i++){
      cc=L.cols[i];if(!cc)continue;
      ctx.strokeStyle='#ff4d4d';
      for(j=0;j<cc.s.length;j++){
        var sp=cc.s[j],cx=(sp.x+0.5)*T;
        if(sp.r)ctx.strokeRect(cx-6,-(sp.y+1)*T,12,24);else ctx.strokeRect(cx-6,-sp.y*T-24,12,24);
      }
      for(j=0;j<cc.w.length;j++){var sw=cc.w[j];ctx.beginPath();ctx.arc((sw.x+0.5)*T,-(sw.y+0.5)*T,25,0,Math.PI*2);ctx.stroke();}
      ctx.strokeStyle='#4aa8ff';
      for(j=0;j<cc.b.length;j++){var b=cc.b[j];ctx.strokeRect(b.x*T,-(b.y+1)*T,T,T);}
      ctx.strokeStyle='#ffd23f';
      for(j=0;j<cc.p.length;j++){var pd=cc.p[j];ctx.strokeRect(pd.x*T+6,pd.r?-(pd.y+1)*T:-pd.y*T-24,T-12,24);}
    }
    ctx.strokeStyle='#4be08a';
    for(i=0;i<L.orbs.length;i++){var o=L.orbs[i];if(o.x<c0-1||o.x>c1+1)continue;ctx.strokeRect((o.x+0.5)*T-30,-(o.y+0.5)*T-30,60,60);}
    for(i=0;i<L.portals.length;i++){var p=L.portals[i];if(p.x<c0-1||p.x>c1+1)continue;ctx.strokeRect(p.x*T+6,-(p.y+p.hh)*T,T-12,p.hh*T);}
    if(sx!=null){
      var bw=Math.min(h,s_bsz);
      ctx.strokeStyle='#ff4d4d';ctx.strokeRect(sx-h/2,-(sy+h),h,h);
      ctx.strokeStyle='#4aa8ff';ctx.strokeRect(sx-bw/2,-(sy+h/2+bw/2),bw,bw);
    }
  }

  function drawBackdrop(hue,cam,pls){
    var g=ctx.createLinearGradient(0,0,0,H),i,k;
    g.addColorStop(0,hsl(hue+20,55,9+pls*3));g.addColorStop(1,hsl(hue-10,60,17+pls*4));
    ctx.fillStyle=g;ctx.fillRect(-30,-30,W+60,H+60);
    for(i=0;i<46;i++){
      var sx=((rnd(i)*1500-cam*0.08*(0.4+rnd(i+9)))%1500+1500)%1500-200;
      ctx.fillStyle='rgba(255,255,255,'+(0.2+rnd(i+3)*0.5)+')';
      ctx.fillRect(sx,rnd(i+50)*320,2,2);
    }
    for(k=0;k<2;k++){
      var par=k?0.42:0.2,wd=k?90:140,cnt=k?14:9,span=cnt*wd*1.7;
      for(i=0;i<cnt;i++){
        var bx=((i*wd*1.7-cam*par)%span+span)%span-wd;
        var bh=70+rnd(i+k*20)*(k?150:230);
        ctx.fillStyle=hsl(hue+k*15,50,k?20:15,k?0.55:0.5);
        ctx.fillRect(bx,GY-bh,wd,bh);
        ctx.fillStyle=hsl(hue,80,60,0.12);ctx.fillRect(bx,GY-bh,wd,3);
      }
    }
  }

  function drawPlay(){
    var d=cur||{hue:190,span:60};
    var ipx=pPx+(s.px-pPx)*alpha,ipy=pPy+(s.py-pPy)*alpha;
    if(s.dead){ipx=s.px;ipy=s.py;}
    var prog=Math.min(1,ipx/(lv.end*T)),hue=(d.hue||190)+prog*(d.span||60),tt=performance.now()/1000;
    var ZS=Math.min(0.85,450/lv.cpx);
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.save();
    if(shake>0)ctx.translate((Math.random()-.5)*shake*34,(Math.random()-.5)*shake*34);
    drawBackdrop(hue,ipx-PXS,pulse);
    ctx.save();ctx.translate(PXS,GY);ctx.scale(ZS,ZS);ctx.translate(-ipx,0);
    var c0=Math.floor((ipx-PXS/ZS)/T)-1,c1=Math.floor((ipx+(W-PXS)/ZS)/T)+1;
    drawWorld(lv,hue,c0,c1,s.used,tt,ceilA);
    if(practice){
      for(var ci=0;ci<cps.length;ci++){
        var cx=cps[ci].s.px,cy=-(cps[ci].s.py+30),lastCp=ci===cps.length-1;
        ctx.save();ctx.globalAlpha=lastCp?1:0.4;ctx.strokeStyle='#5eead4';ctx.fillStyle='#5eead4';ctx.lineWidth=3;ctx.setLineDash([12,10]);
        ctx.beginPath();ctx.moveTo(cx,0);ctx.lineTo(cx,-lv.cpx);ctx.stroke();ctx.setLineDash([]);
        ctx.beginPath();ctx.moveTo(cx,cy-24);ctx.lineTo(cx+18,cy);ctx.lineTo(cx,cy+24);ctx.lineTo(cx-18,cy);ctx.closePath();ctx.fill();
        ctx.fillStyle='#04121a';ctx.beginPath();ctx.moveTo(cx,cy-10);ctx.lineTo(cx+8,cy);ctx.lineTo(cx,cy+10);ctx.lineTo(cx-8,cy);ctx.closePath();ctx.fill();
        ctx.restore();
      }
    }
    var fx=lv.end*T;
    ctx.fillStyle=hsl(hue,95,72,0.95);ctx.shadowColor=hsl(hue,95,62);ctx.shadowBlur=26;ctx.fillRect(fx,-lv.cpx,7,lv.cpx);ctx.shadowBlur=0;
    var i;
    for(i=0;i<rings.length;i++){
      var rg=rings[i];ctx.strokeStyle='rgba(255,255,255,'+Math.max(0,rg.l*2)+')';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(rg.x,-rg.y,rg.r,0,Math.PI*2);ctx.stroke();
    }
    var h=hsz(s);
    if(s.mode==='wave'&&wtrail.length>1){
      ctx.strokeStyle=P1;ctx.lineWidth=s.mini?7:11;ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowColor=P1;ctx.shadowBlur=14;
      ctx.beginPath();for(i=0;i<wtrail.length;i++){var w=wtrail[i];if(i===0)ctx.moveTo(w.x,-w.y);else ctx.lineTo(w.x,-w.y);}
      ctx.lineTo(ipx,-(ipy+h/2));ctx.stroke();ctx.shadowBlur=0;
    }else{
      for(i=0;i<trail.length;i++){
        var tr=trail[i];ctx.fillStyle='rgba(107,255,58,'+(tr.a*0.35)+')';
        var q=tr.h*(0.08+tr.a*0.3);ctx.fillRect(tr.x-q/2,-tr.y-tr.h/2-q/2,q,q);
      }
    }
    for(i=0;i<parts.length;i++){
      var pr2=parts[i];ctx.fillStyle='rgba(107,255,58,'+Math.max(0,pr2.l/pr2.m)+')';
      ctx.fillRect(pr2.x-pr2.sz/2,-pr2.y-pr2.sz/2,pr2.sz,pr2.sz);
    }
    if(!s.dead){
      var vs=s.mode==='wave'?(s.mini?30:46):h;
      ctx.save();ctx.translate(ipx,-(ipy+h/2)+(1-sq)*h*0.5);
      ctx.scale(1+(1-sq)*0.7,sq);
      drawPlayerShape(s.mode,vs,s.gs,rot,tt,s.grounded);
      ctx.restore();
    }
    s_bsz=bsz(s);if(showHb)drawHitboxes(lv,c0,c1,s.dead?null:ipx,ipy,h,tt);
    ctx.restore();
    ctx.restore();
    if(practice){ctx.fillStyle='rgba(6,7,20,.72)';ctx.fillRect(W/2-86,noclip?34:8,172,22);drawText('ENTRAÎNEMENT · '+cps.length+' pt'+(cps.length>1?'s':''),W/2,noclip?45:19,12,'#5eead4');}
    if(noclip){ctx.fillStyle='rgba(6,7,20,.72)';ctx.fillRect(W/2-52,8,104,22);drawText('NOCLIP',W/2,19,12,'#ff4d4d');}
  }

  /* ---------- Éditeur : outils et icônes ---------- */
  var TOOLS=[],TABS=[['deco','Décor'],['orb','Anneaux'],['pad','Ressorts'],['portal','Portails'],['mode','Modes'],['mark','Repères']];
  (function(){
    function add(id,tab,sec,l,c,mk){TOOLS.push({id:id,tab:tab,sec:sec,l:l,c:c,mk:mk});}
    add('B','deco','Objets','Bloc','#6aa8ff',function(x,y){return ['B',x,y];});
    add('S','deco','Objets','Pique','#ff3d8b',function(x,y,inv){return ['S',x,y,inv?1:0];});
    add('W','deco','Objets','Scie','#ff7a2f',function(x,y){return ['W',x,y];});
    add('G','deco','Objets','Trou','#8a8fb8',function(x){return ['G',x,0];});
    ORBS.forEach(function(o){add('O-'+o[0],'orb','Anneaux','Anneau '+o[1].toLowerCase(),o[2],function(x,y){return ['O',x,y,o[0]];});});
    PADS.forEach(function(o){add('P-'+o[0],'pad','Ressorts','Ressort '+o[1].toLowerCase(),o[2],function(x,y,inv){return ['P',x,y,o[0],inv?1:0];});});
    add('T-grav-1','portal','Gravité','Normale','#3fa9ff',function(x,y,inv,tall){return ['T',x,y,'grav',1,tall?1:0];});
    add('T-grav--1','portal','Gravité','Inversée','#ffd23f',function(x,y,inv,tall){return ['T',x,y,'grav',-1,tall?1:0];});
    SPDL.forEach(function(l,i){add('T-speed-'+i,'portal','Vitesse',l,SPDC[i],function(x,y,inv,tall){return ['T',x,y,'speed',i,tall?1:0];});});
    add('T-size-0','portal','Taille','Normale','#4be08a',function(x,y,inv,tall){return ['T',x,y,'size',0,tall?1:0];});
    add('T-size-1','portal','Taille','Mini','#ff7ad9',function(x,y,inv,tall){return ['T',x,y,'size',1,tall?1:0];});
    MODES.forEach(function(m){add('T-mode-'+m,'mode','Modes de jeu',MODEN[m],MODEC[m],function(x,y,inv,tall){return ['T',x,y,'mode',m,tall?1:0];});});
    add('start','mark','Repères','Départ','#4be08a',null);
    add('end','mark','Repères','Arrivée','#ffd23f',null);
  })();
  function toolById(id){for(var i=0;i<TOOLS.length;i++){if(TOOLS[i].id===id)return TOOLS[i];}return null;}

  var iconCache={};
  function makeIcon(t){
    if(iconCache[t.id])return iconCache[t.id];
    var c2=document.createElement('canvas');c2.width=c2.height=92;
    var c=c2.getContext('2d'),sv=ctx;ctx=c;
    ctx.translate(46,46);ctx.scale(0.66,0.66);
    var id=t.id;
    if(id==='B')pBlock(-30,-30,200);
    else if(id==='S')pSpike(-30,-30,false);
    else if(id==='W')pSaw(0,0,0.3);
    else if(id==='G'){
      ctx.fillStyle='#6f77b0';ctx.fillRect(-46,8,34,10);ctx.fillRect(12,8,34,10);
      ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(-12,8,24,40);
      ctx.strokeStyle='#27e6ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-12,8);ctx.lineTo(-12,48);ctx.moveTo(12,8);ctx.lineTo(12,48);ctx.stroke();
    }
    else if(id.indexOf('O-')===0)pOrb(0,0,id.slice(2),1,1,0);
    else if(id.indexOf('P-')===0)pPad(-30,-30,ORBC[id.slice(2)],false);
    else if(id.indexOf('T-mode-')===0){
      ctx.scale(0.95,0.95);drawPlayerShape(id.slice(7),id==='T-mode-wave'?66:60,1,id==='T-mode-wave'?-0.3:0,0,true);
    }
    else if(id.indexOf('T-')===0){
      var pr=id.split('-');
      var kind=pr[1],val=pr[1]==='grav'&&pr[2]===''?-1:Number(pr[pr.length-1]);
      if(kind==='grav')val=id==='T-grav--1'?-1:1;
      pPortal(0,-46,46,kind,val);
    }
    else if(id==='start'||id==='end'){
      var col=id==='start'?'#4be08a':'#ffd23f';
      ctx.strokeStyle=col;ctx.lineWidth=5;ctx.shadowColor=col;ctx.shadowBlur=10;
      ctx.beginPath();ctx.moveTo(-14,44);ctx.lineTo(-14,-44);ctx.stroke();
      ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-14,-44);ctx.lineTo(30,-30);ctx.lineTo(-14,-16);ctx.closePath();ctx.fill();
    }
    ctx=sv;iconCache[id]=c2;return c2;
  }

  function buildPanel(){
    var h='<div class="toolbar">'+
      '<button type="button" class="play" data-p="test">▶ Jouer</button>'+
      '<button type="button" class="alt" data-p="undo" title="Ctrl+Z">Annuler</button>'+
      '<button type="button" class="alt" data-p="redo" title="Ctrl+Y">Rétablir</button>'+
      '<span class="sep"></span>'+
      '<button type="button" class="alt tb" data-tool="select" aria-pressed="false" title="Glisse pour sélectionner">Sélection</button>'+
      '<button type="button" class="alt tb" data-tool="erase" aria-pressed="false" title="Gomme">Gomme</button>'+
      '<button type="button" class="alt tb" data-tool="hand" aria-pressed="false" title="Déplacer la vue">Main</button>'+
      '<span class="sep"></span>'+
      '<button type="button" class="alt" data-p="copy" title="Ctrl+C">Copier</button>'+
      '<button type="button" class="alt" data-p="paste" title="Ctrl+V">Coller</button>'+
      '<button type="button" class="alt" data-p="del" title="Suppr">Supprimer</button>'+
      '<button type="button" class="alt" data-p="dup" title="Ctrl+D">Dupliquer</button>'+
      '<button type="button" class="alt" data-p="mirh" title="Touche M">Miroir ↔</button>'+
      '<button type="button" class="alt" data-p="mirv" title="Touche F">Miroir ↕</button>'+
      '<button type="button" class="alt" data-p="all" title="Ctrl+A">Tout sélectionner</button>'+
      '<button type="button" class="alt tb" data-p="inv" id="invBtn" aria-pressed="false" title="Touche R">Retourné</button>'+
      '<span class="grow"></span>'+
      '<button type="button" class="alt" data-p="save">Enregistrer</button>'+
      '<button type="button" class="alt" data-p="zout" title="Touche -">Zoom −</button>'+
      '<button type="button" class="alt" data-p="zin" title="Touche +">Zoom +</button>'+
      '<button type="button" class="alt tb" data-p="beat" aria-pressed="false" title="Repères de rythme">Rythme</button>'+
      '<button type="button" class="alt" data-p="export">Code</button>'+
      '<button type="button" class="alt" data-p="xjson">JSON</button>'+
      '<button type="button" class="alt" data-p="clear" id="clearBtn">Tout effacer</button>'+
      '<button type="button" class="alt" data-p="menu">Menu</button></div>'+
      '<details class="settings"><summary>Réglages du niveau</summary><div class="fields">'+
      '<label>Nom<input type="text" id="lvname" maxlength="40"></label>'+
      '<label>Couleur<input type="range" id="lvhue" min="0" max="359"></label>'+
      '<label>Vitesse de départ<select id="lvspeed">'+SPEEDS.map(function(v,i){return '<option value="'+v+'">'+SPDL[i]+' · '+v.toFixed(1)+' blocs/s</option>';}).join('')+'</select></label>'+
      '<label>Mode de départ<select id="lvmode">'+MODES.map(function(m){return '<option value="'+m+'">'+MODEN[m]+'</option>';}).join('')+'</select></label>'+
      '<label>Hauteur<select id="lvh">'+[6,8,10,12,14].map(function(n){return '<option value="'+n+'">'+n+' blocs</option>';}).join('')+'</select></label>'+
      '<label class="chk"><input type="checkbox" id="tall" checked> Portails pleine hauteur</label></div></details>'+
      '<div class="tabs" role="tablist">'+TABS.map(function(t){return '<button type="button" role="tab" data-tab="'+t[0]+'" aria-selected="'+(t[0]===E.tab?'true':'false')+'">'+t[1]+'</button>';}).join('')+'</div>'+
      '<div class="tiles" id="tiles"></div><p class="msg" id="emsg"></p>';
    panel.innerHTML=h;
    buildTiles();
  }
  function buildTiles(){
    var box=document.getElementById('tiles'),html='',cs='',i,t;
    for(i=0;i<TOOLS.length;i++){
      t=TOOLS[i];if(t.tab!==E.tab)continue;
      if(t.sec!==cs){if(cs)html+='</div>';html+='<div class="sec"><h3>'+t.sec+'</h3>';cs=t.sec;}
      html+='<button type="button" class="tile" data-tool="'+t.id+'" aria-pressed="'+(t.id===E.tool?'true':'false')+'"><canvas width="92" height="92" data-ic="'+t.id+'"></canvas><span>'+t.l+'</span></button>';
    }
    if(cs)html+='</div>';
    box.innerHTML=html;
    var cvs=box.querySelectorAll('canvas[data-ic]');
    for(i=0;i<cvs.length;i++){
      var tl=toolById(cvs[i].dataset.ic);if(!tl)continue;
      cvs[i].getContext('2d').drawImage(makeIcon(tl),0,0);
    }
    var tabs=panel.querySelectorAll('[data-tab]');
    for(i=0;i<tabs.length;i++)tabs[i].setAttribute('aria-selected',tabs[i].dataset.tab===E.tab?'true':'false');
  }
  function emsg(t){var m=document.getElementById('emsg');if(m)m.textContent=t;}
  function selectTool(id){
    E.tool=id;
    var t=toolById(id);if(t&&t.tab!==E.tab){E.tab=t.tab;}
    var bs=panel.querySelectorAll('[data-tool]');
    for(var i=0;i<bs.length;i++)bs[i].setAttribute('aria-pressed',bs[i].dataset.tool===id?'true':'false');
    if(id!=='select'){E.sel={};E.sb=null;}
  }
  function syncPanel(){
    document.getElementById('lvname').value=E.data.name;
    document.getElementById('lvhue').value=E.data.hue;
    document.getElementById('lvspeed').value=String(nearSpeed(E.data.speed));
    document.getElementById('lvmode').value=E.data.mode;
    document.getElementById('lvh').value=String(E.data.h);
    document.getElementById('tall').checked=E.tall;
    document.getElementById('invBtn').setAttribute('aria-pressed',E.inv?'true':'false');
  }
  function hideEditor(){panel.hidden=true;hint.hidden=false;}

  /* ---------- Éditeur : données ---------- */
  function mapToObjs(){return Object.keys(E.map).map(function(k){return E.map[k];});}
  function keyOf(o){return o[0]==='G'?'G'+o[1]:o[0]+o[1]+','+o[2];}
  function isTall(o){return o[0]==='T'&&o[5];}
  function covers(o,x,y){
    if(o[0]==='G')return o[1]===x&&y===0;
    if(o[0]==='T'){return o[1]===x&&(o[5]||(y>=o[2]&&y<o[2]+3));}
    return o[1]===x&&o[2]===y;
  }
  function snap(){return serObjs(mapToObjs())+'|'+(E.data.end||0)+'|'+(E.data.start||0);}
  function restore(str){
    var t=str.split('|');E.map={};
    parseObjs(t[0]).forEach(function(o){E.map[keyOf(o)]=o;});
    E.data.end=Number(t[1])||0;E.data.start=Number(t[2])||0;E.sel={};E.dirty=true;
  }
  function pushUndo(){E.undo.push(snap());if(E.undo.length>80)E.undo.shift();E.redo=[];}
  function doUndo(){
    if(!E.undo.length){emsg('Rien à annuler.');return;}
    E.redo.push(snap());restore(E.undo.pop());
  }
  function doRedo(){
    if(!E.redo.length){emsg('Rien à rétablir.');return;}
    E.undo.push(snap());restore(E.redo.pop());
  }
  function eraseAt(x,y){
    var ks=Object.keys(E.map),ch=false;
    for(var i=0;i<ks.length;i++){if(covers(E.map[ks[i]],x,y)){delete E.map[ks[i]];ch=true;}}
    if(ch)E.dirty=true;
  }
  function rowsMax(){return E.data.h||8;}
  function paintAt(x,y){
    if(x<0||x>3000||y<0||y>=rowsMax())return;
    var t=toolById(E.tool),key=x+','+y+':'+E.tool;
    if(key===E.lastCell)return;E.lastCell=key;
    if(E.tool==='erase'){eraseAt(x,y);return;}
    if(!t)return;
    if(t.id==='start'){E.data.start=x;E.dirty=true;return;}
    if(t.id==='end'){E.data.end=x;E.dirty=true;return;}
    if(!t.mk)return;
    var o=t.mk(x,y,E.inv,E.tall),ks,i,q;
    if(o[0]==='T'){
      ks=Object.keys(E.map);
      for(i=0;i<ks.length;i++){q=E.map[ks[i]];if(q[0]==='T'&&q[1]===x&&(o[5]||q[5]||Math.abs(q[2]-o[2])<3))delete E.map[ks[i]];}
      if(!o[5])o[2]=Math.max(0,Math.min(rowsMax()-3,y-1));
    }else if(o[0]==='G'){eraseAt(x,0);}
    else{
      ks=Object.keys(E.map);
      for(i=0;i<ks.length;i++){q=E.map[ks[i]];if(q[0]!=='T'&&q[0]!=='G'&&q[1]===x&&q[2]===y)delete E.map[ks[i]];}
    }
    E.map[keyOf(o)]=o;E.dirty=true;
  }
  function selObjs(){return Object.keys(E.sel).filter(function(k){return E.map[k];}).map(function(k){return E.map[k];});}
  function selectBox(b){
    var c0=Math.min(b.c0,b.c1),c1=Math.max(b.c0,b.c1),r0=Math.min(b.r0,b.r1),r1=Math.max(b.r0,b.r1),n=0;
    E.sel={};
    Object.keys(E.map).forEach(function(k){
      var o=E.map[k],x=o[1],y=o[0]==='G'||isTall(o)?r0:o[2];
      var inRows=(o[0]==='G'||isTall(o))?true:(y>=r0&&y<=r1);
      if(x>=c0&&x<=c1&&inRows){E.sel[k]=1;n++;}
    });
    return n;
  }
  function nudge(dx,dy){
    var os=selObjs();if(!os.length)return false;
    pushUndo();
    os.forEach(function(o){delete E.map[keyOf(o)];});
    var ns={};
    os.forEach(function(o){
      var n=o.slice();n[1]=Math.max(0,o[1]+dx);
      if(o[0]!=='G'&&!isTall(o))n[2]=Math.max(0,Math.min(rowsMax()-1,o[2]+dy));
      E.map[keyOf(n)]=n;ns[keyOf(n)]=1;
    });
    E.sel=ns;E.dirty=true;return true;
  }
  function copySel(){
    var os=selObjs();if(!os.length){emsg('Sélectionne d\'abord des objets avec l\'outil Sélection.');return;}
    var mx=1e9,my2=1e9;os.forEach(function(o){if(o[1]<mx)mx=o[1];if(o[0]!=='G'&&!isTall(o)&&o[2]<my2)my2=o[2];});
    if(my2===1e9)my2=0;
    E.clip=os.map(function(o){var n=o.slice();n[1]=o[1]-mx;if(o[0]!=='G'&&!isTall(o))n[2]=o[2]-my2;return n;});
    emsg(os.length+' objet'+(os.length>1?'s':'')+' copié'+(os.length>1?'s':'')+'.');
  }
  function pasteAt(col,row){
    if(!E.clip.length){emsg('Rien à coller. Copie d\'abord une sélection.');return;}
    pushUndo();E.sel={};
    E.clip.forEach(function(o){
      var n=o.slice();n[1]=Math.max(0,col+o[1]);
      if(o[0]!=='G'&&!isTall(o))n[2]=Math.max(0,Math.min(rowsMax()-1,row+o[2]));
      E.map[keyOf(n)]=n;E.sel[keyOf(n)]=1;
    });
    E.dirty=true;selectTool('select');emsg('Collé. Flèches pour ajuster la position.');
  }
  function zoomBy(f){E.zoom=Math.max(0.5,Math.min(2.2,(E.zoom||1)*f));E.dirty=true;rebuild();clampCam();emsg('Zoom '+Math.round(E.zoom*100)+' %.');}
  function selAll(){E.sel={};Object.keys(E.map).forEach(function(k){E.sel[k]=1;});selectTool('select');emsg(Object.keys(E.sel).length+' objets sélectionnés.');}
  function dupSel(){
    var os=selObjs();if(!os.length){emsg('Sélectionne d\'abord des objets.');return;}
    var x0=1e9,x1=-1;os.forEach(function(o){if(o[1]<x0)x0=o[1];if(o[1]>x1)x1=o[1];});
    var d=x1-x0+1;pushUndo();var ns={};
    os.forEach(function(o){var n=o.slice();n[1]=o[1]+d;E.map[keyOf(n)]=n;ns[keyOf(n)]=1;});
    E.sel=ns;E.dirty=true;emsg('Dupliqué à droite.');
  }
  function mirror(v){
    var os=selObjs();if(!os.length){emsg('Sélectionne d\'abord des objets.');return;}
    var a=1e9,b=-1e9;os.forEach(function(o){var u=v?(o[0]==='G'||isTall(o)?null:o[2]):o[1];if(u===null)return;if(u<a)a=u;if(u>b)b=u;});
    if(a>b)return;
    pushUndo();os.forEach(function(o){delete E.map[keyOf(o)];});var ns={};
    os.forEach(function(o){
      var n=o.slice();
      if(v){if(o[0]!=='G'&&!isTall(o))n[2]=a+b-o[2];if(o[0]==='S')n[3]=o[3]?0:1;else if(o[0]==='P')n[4]=o[4]?0:1;}
      else n[1]=Math.max(0,a+b-o[1]);
      E.map[keyOf(n)]=n;ns[keyOf(n)]=1;
    });
    E.sel=ns;E.dirty=true;emsg(v?'Miroir vertical.':'Miroir horizontal.');
  }
  function delSel(){
    var os=selObjs();if(!os.length)return;
    pushUndo();os.forEach(function(o){delete E.map[keyOf(o)];});E.sel={};E.dirty=true;
  }
  function edLevel(){
    return {name:E.data.name,hue:E.data.hue,span:60,speed:E.data.speed,mode:E.data.mode,objs:mapToObjs(),end:E.data.end,start:E.data.start,h:E.data.h,hueIdx:(E.data.hue/90|0)%4};
  }
  function rebuild(){
    E.lv=mkLevel(edLevel());E.dirty=false;
    E.cell=Math.max(14,Math.min(90,Math.floor(Math.max(26,Math.min(58,Math.floor((GYE-26)/E.lv.ceilR)))*(E.zoom||1))));
  }
  function levelLen(){return Math.max(E.lv?E.lv.end:40,40)+8;}
  function openEditor(i){
    loadMy();
    E.undo=[];E.redo=[];E.lastCell='';E.cam=0;E.hover=null;E.drag=null;E.sel={};E.sb=null;E.clearArm=false;
    if(i>=0&&my[i]){
      var m=my[i];
      E.data={id:m.id,name:m.name,hue:m.hue,speed:nearSpeed(m.speed),mode:m.mode,end:m.end||0,start:0,h:m.h||8};
      E.map={};parseObjs(m.objs).forEach(function(o){E.map[keyOf(o)]=o;});E.idx=i;
    }else{
      E.data={id:null,name:'Mon niveau',hue:200,speed:BASE_V,mode:'cube',end:0,start:0,h:8};
      E.map={};E.idx=-1;
    }
    if(!toolById(E.tool)&&E.tool!=='select'&&E.tool!=='erase'&&E.tool!=='hand')E.tool='B';
    buildPanel();syncPanel();selectTool(E.tool);
    panel.hidden=false;hint.hidden=true;ov.hidden=true;mode='edit';testing=false;
    elName.textContent='Éditeur';menuBtn.textContent='Niveaux';
    E.dirty=true;rebuild();hudEditor();
    emsg('Choisis un objet dans la palette puis clique ou glisse sur la grille. Molette ou barre du bas pour défiler.');
  }
  function hudEditor(){elPct.textContent='';elAtt.textContent='-';elBest.textContent='-';elFill.style.width='0%';}
  function autosave(){
    if(!E.data)return false;
    var o={id:E.data.id||('u'+Date.now().toString(36)),name:(E.data.name||'Sans titre').slice(0,40),hue:E.data.hue,speed:E.data.speed,mode:E.data.mode,end:E.data.end||0,objs:serObjs(mapToObjs()),h:E.data.h||8};
    loadMy();
    if(E.idx>=0&&my[E.idx]&&my[E.idx].id===o.id)my[E.idx]=o;
    else if(!mapToObjs().length&&!E.data.id)return true;
    else{my.push(o);E.idx=my.length-1;}
    E.data.id=o.id;
    return saveMy();
  }
  function startTest(){
    if(!mapToObjs().length){emsg('Place au moins un objet avant de tester.');return;}
    autosave();
    beginPlay(edLevel(),(E.data.name||'Test')+' (test)',null,true);
    panel.hidden=true;hint.hidden=false;
  }
  function backToEditor(){
    mode='edit';testing=false;ov.hidden=true;
    panel.hidden=false;hint.hidden=true;menuBtn.textContent='Niveaux';elName.textContent='Éditeur';
    E.dirty=true;rebuild();hudEditor();
  }

  panel.addEventListener('click',function(e){
    var t=e.target.closest?e.target.closest('button'):null;if(!t)return;
    if(t.dataset.tab){E.tab=t.dataset.tab;buildTiles();return;}
    if(t.dataset.tool){selectTool(t.dataset.tool);return;}
    var a=t.dataset.p;
    if(a==='test')startTest();
    else if(a==='undo')doUndo();
    else if(a==='redo')doRedo();
    else if(a==='copy')copySel();
    else if(a==='paste')pasteAt(Math.floor(E.cam)+3,1);
    else if(a==='del')delSel();
    else if(a==='zin')zoomBy(1.25);
    else if(a==='zout')zoomBy(0.8);
    else if(a==='beat'){E.beat=!E.beat;t.setAttribute('aria-pressed',E.beat?'true':'false');}
    else if(a==='xjson'){autosave();showExport(levelToJson({name:E.data.name,hue:E.data.hue,speed:E.data.speed,mode:E.data.mode,end:E.data.end||0,objs:mapToObjs(),h:E.data.h}),'Niveau en JSON');}
    else if(a==='dup')dupSel();
    else if(a==='mirh')mirror(0);
    else if(a==='mirv')mirror(1);
    else if(a==='all')selAll();
    else if(a==='inv'){E.inv=!E.inv;t.setAttribute('aria-pressed',E.inv?'true':'false');}
    else if(a==='save'){emsg(autosave()?'Niveau enregistré dans « Mes niveaux ».':'Impossible d\'enregistrer (stockage indisponible). Utilise « Code » pour le sauvegarder.');}
    else if(a==='export'){autosave();showExport(levelCode({name:E.data.name,hue:E.data.hue,speed:E.data.speed,mode:E.data.mode,end:E.data.end||0,objs:mapToObjs(),h:E.data.h}),'Code du niveau');}
    else if(a==='clear'){
      if(E.clearArm){pushUndo();E.map={};E.sel={};E.dirty=true;E.clearArm=false;t.textContent='Tout effacer';}
      else{E.clearArm=true;t.textContent='Confirmer ?';}
    }
    else if(a==='menu'){autosave();showMenu();}
  });
  panel.addEventListener('input',function(e){
    var id=e.target.id;
    if(id==='lvname')E.data.name=e.target.value;
    else if(id==='lvhue'){E.data.hue=parseInt(e.target.value,10)||0;E.dirty=true;}
    else if(id==='tall')E.tall=!!e.target.checked;
  });
  panel.addEventListener('change',function(e){
    var id=e.target.id;
    if(id==='lvspeed')E.data.speed=parseFloat(e.target.value)||BASE_V;
    else if(id==='lvmode')E.data.mode=e.target.value;
    else if(id==='lvh')E.data.h=parseInt(e.target.value,10)||8;
    else if(id==='tall')E.tall=!!e.target.checked;
    E.dirty=true;
  });

  function cellFromEvent(e){
    var r=cv.getBoundingClientRect(),lx=(e.clientX-r.left)*W/r.width,ly=(e.clientY-r.top)*H/r.height;
    return {col:Math.floor(lx/E.cell+E.cam),row:Math.floor((GYE-ly)/E.cell),lx:lx,ly:ly};
  }
  function clampCam(){E.cam=Math.max(0,Math.min(levelLen()-8,E.cam));}
  function mmJump(lx){
    var len=levelLen();E.cam=(lx-10)/940*len-(W/E.cell)/2;clampCam();
  }
  function edDown(e){
    var c=cellFromEvent(e);
    if(c.ly>=MMY){E.drag='mm';mmJump(c.lx);return;}
    if(e.button===1||e.button===2||E.tool==='hand'){E.drag='pan';E.px=c.lx;return;}
    if(E.tool==='select'){
      E.drag='sel';E.sb={c0:c.col,r0:c.row,c1:c.col,r1:c.row};return;
    }
    E.drag='paint';E.lastCell='';pushUndo();paintAt(c.col,c.row);
  }
  function edMove(e){
    var c=cellFromEvent(e);E.hover=c;
    if(E.drag==='pan'){E.cam-=(c.lx-E.px)/E.cell;E.px=c.lx;clampCam();return;}
    if(E.drag==='mm'){mmJump(c.lx);return;}
    if(E.drag==='sel'&&E.sb){E.sb.c1=c.col;E.sb.r1=c.row;return;}
    if(E.drag==='paint')paintAt(c.col,c.row);
  }
  function edUp(){
    if(E.drag==='paint'&&E.undo.length&&E.undo[E.undo.length-1]===snap())E.undo.pop();
    if(E.drag==='sel'&&E.sb){
      var n=selectBox(E.sb);E.sb=null;
      emsg(n?n+' objet'+(n>1?'s':'')+' sélectionné'+(n>1?'s':'')+'. Flèches pour déplacer, Ctrl+C / Ctrl+V pour copier, Suppr pour effacer.':'Rien dans cette zone.');
    }
    E.drag=null;E.lastCell='';
  }

  function drawEdit(){
    var hue=E.data.hue,tt=performance.now()/1000;
    ctx.setTransform(scale,0,0,scale,0,0);
    if(E.dirty)rebuild();
    var cs=E.cell,rows=E.lv.ceilR;
    drawBackdrop(hue,E.cam*T,0);
    var sc=cs/T,c0=Math.floor(E.cam)-1,c1=Math.floor(E.cam+W/cs)+1,x,y;
    ctx.save();
    ctx.strokeStyle='rgba(255,255,255,0.07)';ctx.lineWidth=1;
    for(x=c0;x<=c1;x++){var gx=(x-E.cam)*cs;ctx.beginPath();ctx.moveTo(gx,GYE-rows*cs);ctx.lineTo(gx,GYE);ctx.stroke();}
    for(y=0;y<=rows;y++){ctx.beginPath();ctx.moveTo(0,GYE-y*cs);ctx.lineTo(W,GYE-y*cs);ctx.stroke();}
    if(E.beat){
      var bw=2.2,b0=Math.max(0,Math.floor((E.cam-1)/bw)),b1=Math.ceil((E.cam+W/cs+1)/bw);
      for(var bi=b0;bi<=b1;bi++){var bx=(bi*bw-E.cam)*cs;ctx.strokeStyle=bi%2===0?'rgba(94,234,212,.55)':'rgba(94,234,212,.22)';ctx.lineWidth=bi%4===0?2:1;ctx.beginPath();ctx.moveTo(bx,GYE-rows*cs);ctx.lineTo(bx,GYE);ctx.stroke();}
      ctx.lineWidth=1;
    }
    ctx.save();ctx.translate(-E.cam*cs,GYE);ctx.scale(sc,sc);
    drawWorld(E.lv,hue,c0,c1,null,tt,0.9);
    var sx=(E.data.start|0)*T,ex=E.lv.end*T;
    ctx.fillStyle='#4be08a';ctx.fillRect(sx,-E.lv.cpx,6,E.lv.cpx);
    ctx.beginPath();ctx.moveTo(sx,-E.lv.cpx);ctx.lineTo(sx+40,-E.lv.cpx+14);ctx.lineTo(sx,-E.lv.cpx+28);ctx.fill();
    ctx.fillStyle='#ffd23f';ctx.fillRect(ex,-E.lv.cpx,6,E.lv.cpx);
    ctx.beginPath();ctx.moveTo(ex,-E.lv.cpx);ctx.lineTo(ex+40,-E.lv.cpx+14);ctx.lineTo(ex,-E.lv.cpx+28);ctx.fill();
    if(showHb)drawHitboxes(E.lv,c0,c1,null,0,0,tt);
    ctx.restore();
    /* sélection */
    ctx.strokeStyle='#27e6ff';ctx.lineWidth=2;ctx.fillStyle='rgba(39,230,255,.18)';
    Object.keys(E.sel).forEach(function(k){
      var o=E.map[k];if(!o)return;
      var gx2=(o[1]-E.cam)*cs,gy2;
      if(isTall(o)||o[0]==='G'){gy2=GYE-(o[0]==='G'?cs*0.25:rows*cs);ctx.strokeRect(gx2+1,gy2,cs-2,o[0]==='G'?cs*0.25:rows*cs);}
      else{gy2=GYE-(o[2]+1)*cs;ctx.fillRect(gx2,gy2,cs,cs);ctx.strokeRect(gx2+1,gy2+1,cs-2,cs-2);}
    });
    if(E.sb){
      var bx0=Math.min(E.sb.c0,E.sb.c1),bx1=Math.max(E.sb.c0,E.sb.c1)+1,by0=Math.min(E.sb.r0,E.sb.r1),by1=Math.max(E.sb.r0,E.sb.r1)+1;
      ctx.fillStyle='rgba(39,230,255,.12)';ctx.setLineDash([6,4]);
      ctx.fillRect((bx0-E.cam)*cs,GYE-by1*cs,(bx1-bx0)*cs,(by1-by0)*cs);
      ctx.strokeRect((bx0-E.cam)*cs,GYE-by1*cs,(bx1-bx0)*cs,(by1-by0)*cs);ctx.setLineDash([]);
    }
    /* aperçu sous le curseur */
    var hv=E.hover;
    if(hv&&hv.ly<MMY&&hv.row>=0&&hv.row<rows&&E.tool!=='hand'&&E.tool!=='select'){
      var t=toolById(E.tool),hx=(hv.col-E.cam)*cs,hy=GYE-(hv.row+1)*cs;
      if(E.tool==='erase'){
        ctx.fillStyle='rgba(255,77,77,.35)';ctx.fillRect(hx,hy,cs,cs);
      }else if(t){
        ctx.globalAlpha=0.7;
        if(t.id.indexOf('T-')===0&&t.id.indexOf('T-mode-')!==0&&E.tall||t.id.indexOf('T-mode-')===0&&E.tall){
          ctx.fillStyle=t.c;ctx.globalAlpha=0.3;ctx.fillRect(hx+cs*0.25,GYE-rows*cs,cs*0.5,rows*cs);
        }else if(t.id==='start'||t.id==='end'){
          ctx.fillStyle=t.c;ctx.globalAlpha=0.5;ctx.fillRect(hx+cs*0.4,GYE-rows*cs,cs*0.2,rows*cs);
        }else{
          if(t.id==='G'){ctx.fillStyle=t.c;ctx.fillRect(hx,GYE-4,cs,8);}
          else if(t.id.indexOf('T-')===0){ctx.fillStyle=t.c;ctx.globalAlpha=0.35;ctx.fillRect(hx+cs*0.25,hy-cs,cs*0.5,cs*3);}
          else{
            ctx.save();ctx.translate(hx+cs/2,hy+cs/2);
            if(E.inv&&(t.id==='S'||t.id.indexOf('P-')===0))ctx.scale(1,-1);
            ctx.drawImage(makeIcon(t),-cs/2,-cs/2,cs,cs);ctx.restore();
          }
        }
        ctx.globalAlpha=1;
      }
      ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(hx+0.5,hy+0.5,cs,cs);
    }
    ctx.restore();
    /* barre d'infos */
    ctx.fillStyle='rgba(6,7,20,.72)';ctx.fillRect(330,8,300,24);
    var hc=hv?Math.max(0,hv.col):0,hr=hv?hv.row:0;
    drawText('Colonne '+hc+(hv&&hv.row>=0&&hv.row<rows?' · ligne '+hr:'')+' · '+mapToObjs().length+' objets · '+Math.round(E.lv.end/E.lv.speed)+' s',480,20,12,'#e9edff');
    /* minimap */
    var len=levelLen();
    ctx.fillStyle='rgba(6,7,20,.88)';ctx.fillRect(10,MMY,940,44);
    ctx.strokeStyle='#2a2f63';ctx.lineWidth=1;ctx.strokeRect(10.5,MMY+0.5,939,43);
    var mx=940/len,rowsH=36/rows;
    mapToObjs().forEach(function(o){
      var px=10+o[1]*mx,t=o[0];
      if(t==='T'){ctx.fillStyle=portalLook(o[3],o[4]).c;ctx.fillRect(px,MMY+3,2,38);return;}
      if(t==='G'){ctx.fillStyle='#8a8fb8';ctx.fillRect(px,MMY+39,Math.max(1,mx),3);return;}
      ctx.fillStyle=t==='B'?'#6aa8ff':t==='S'?'#ff3d8b':t==='W'?'#ff7a2f':(t==='O'||t==='P')?(ORBC[o[3]]||'#ffd23f'):'#fff';
      ctx.fillRect(px,MMY+40-(o[2]+1)*rowsH,Math.max(1.5,mx),Math.max(2,rowsH-0.5));
    });
    ctx.fillStyle='#4be08a';ctx.fillRect(10+(E.data.start|0)*mx,MMY+2,2,40);
    ctx.fillStyle='#ffd23f';ctx.fillRect(10+E.lv.end*mx,MMY+2,2,40);
    ctx.strokeStyle='#27e6ff';ctx.lineWidth=2;ctx.strokeRect(10+E.cam*mx,MMY+2,W/cs*mx,40);
    ctx.textAlign='left';
  }

  /* ---------- Boucle ---------- */
  function frame(t){
    if(OPT.fps&&last&&t-last<1000/OPT.fps-3){requestAnimationFrame(frame);return;}
    var dt=Math.min(0.05,(t-last)/1000||0);last=t;runT+=dt;
    if(mode==='play'){STATS.playMs+=dt*1000;if(STATS.playMs%60000<dt*1000){saveStats();checkAch();}}
    pollPad(t);
    if(mode==='play'&&lv){
      if(!s.dead){
        var rs=runnerAdvance(R,dt),evAll=rs.ev;
        if(rs.steps){pPx=R.pPx;pPy=R.pPy;}
        alpha=Math.min(1,R.acc/DT);
        if(practice&&!s.dead&&!s.win&&s.grounded&&R.simT-lastAuto>=3){lastAuto=R.simT;addCheckpoint();}
        if(evAll&1){STATS.jumps++;if(STATS.jumps%25===0){saveStats();checkAch();}sfxJump();if(s.mode==='cube'||s.mode==='robot'){sq=1.2;burst(s.px-10,0,4,120,60,6);}}
        if(evAll&2){sfxPad();rings.push({x:s.px,y:s.py+hsz(s)/2,r:10,l:0.5});}
        if(evAll&256){sfxCoin();rings.push({x:s.px,y:s.py+hsz(s)/2,r:10,l:0.6});}
        if(evAll&4){sfxOrb();rings.push({x:s.px,y:s.py+hsz(s)/2,r:10,l:0.5});}
        if(evAll&8){sq=1-0.24*Math.min(1,s.imp/1500);burst(s.px-10,s.gs>0?0:lv.cpx,6,160,40*s.gs,7);}
        if(evAll&(16|32|64|128)){sfxPortal();rings.push({x:s.px,y:s.py+hsz(s)/2,r:14,l:0.55});if(evAll&128)wtrail=[];}
        if(s.dead){onDeath();}
        else if(s.win){onWin();}
        else{
          music();
          var h=hsz(s);
          trailT+=dt;
          if(trailT>0.016){
            trailT=0;
            if(s.mode==='wave'){wtrail.push({x:s.px,y:s.py+h/2});if(wtrail.length>70)wtrail.shift();}
            else{trail.push({x:s.px-h/2,y:s.py+h/2,a:1,h:h});if(trail.length>40)trail.shift();}
          }
          var m=s.mode;
          if(m==='cube'){
            if(!s.grounded)rot+=Math.PI*(440/180)*dt*s.gs;
            else{var tg=Math.round(rot/(Math.PI/2))*(Math.PI/2);rot+=(tg-rot)*Math.min(1,dt*30);}
          }else if(m==='ball'){rot+=s.gs*s.spd*T/(h/2)*dt;}
          else if(m==='ship'||m==='swing'||m==='wave'){rot+=(-Math.atan2(s.vy,s.spd*T)-rot)*Math.min(1,dt*18);}
          else rot=0;
        }
        var wantC=(s.mode!=='cube'||s.gs<0)?1:0.25;ceilA+=(wantC-ceilA)*Math.min(1,dt*6);
        hud();
      }else{
        deadT-=dt;
        if(deadT<=0){attempts++;if(!noclip)STATS.attempts++;respawn();hud();}
      }
    }
    sq+=(1-sq)*Math.min(1,dt*14);
    if(shake>0)shake=Math.max(0,shake-dt);
    if(pulse>0)pulse=Math.max(0,pulse-dt*4);
    for(var j=trail.length-1;j>=0;j--){trail[j].a-=dt*3.4;if(trail[j].a<=0)trail.splice(j,1);}
    for(var q=rings.length-1;q>=0;q--){var rg=rings[q];rg.l-=dt;rg.r+=dt*180;if(rg.l<=0)rings.splice(q,1);}
    for(var p=parts.length-1;p>=0;p--){
      var pt=parts[p];pt.l-=dt;if(pt.l<=0){parts.splice(p,1);continue;}
      pt.vy-=1800*dt;pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;if(pt.y<0){pt.y=0;pt.vy*=-0.3;}
    }
    if(mode==='edit'&&E.data)drawEdit();
    else if((mode==='play'||mode==='win')&&lv&&s)drawPlay();
    else{
      ctx.setTransform(scale,0,0,scale,0,0);drawBackdrop(200,t*0.05,pulse);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Entrées ---------- */
  var padDown=false;
  function pollPad(t){
    var gps=navigator.getGamepads?navigator.getGamepads():[],down=false,i,j;
    for(i=0;i<gps.length;i++){var g=gps[i];if(!g||!g.connected)continue;for(j=0;j<g.buttons.length&&j<4;j++){if(g.buttons[j]&&g.buttons[j].pressed)down=true;}}
    if(down&&!padDown){if(mode==='play')press({timeStamp:t});else if(mode==='win'||mode==='menu'){}}
    else if(!down&&padDown){release({timeStamp:t});}
    padDown=down;
  }
  function inputT(e){var ts=(e&&e.timeStamp)||last;return Math.max(R.simT,R.wall+(ts-last)/1000);}
  function press(e){
    if(mode!=='play'||!R)return;
    runnerInput(R,inputT(e),true);ctxA();
  }
  function release(e){if(mode==='play'&&R)runnerInput(R,inputT(e),false);}
  cv.addEventListener('pointerdown',function(e){
    e.preventDefault();
    if(mode==='play')press(e);
    else if(mode==='edit'){try{cv.setPointerCapture(e.pointerId);}catch(err){}edDown(e);}
  });
  cv.addEventListener('pointermove',function(e){if(mode==='edit')edMove(e);});
  cv.addEventListener('pointerup',function(e){if(mode==='edit')edUp(e);});
  cv.addEventListener('pointerleave',function(){if(mode==='edit'){E.hover=null;}});
  cv.addEventListener('contextmenu',function(e){e.preventDefault();});
  cv.addEventListener('wheel',function(e){
    if(mode!=='edit')return;
    e.preventDefault();if(e.ctrlKey){zoomBy(e.deltaY<0?1.1:0.9);return;}E.cam+=((e.deltaX||0)+(e.deltaY||0))/E.cell;clampCam();
  },{passive:false});
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  window.addEventListener('blur',release);
  window.addEventListener('keydown',function(e){
    var tg=e.target&&e.target.tagName;
    if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return;
    if(keyCap){e.preventDefault();keyCap=false;if(e.code!=='Escape'){OPT.key=e.code;saveOpt();}showOptions();return;}
    var jumpKey=e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW'||(OPT.key&&e.code===OPT.key);
    if(mode==='play'&&jumpKey){e.preventDefault();if(!e.repeat)press(e);return;}
    if(e.code==='KeyH'&&!e.ctrlKey&&!e.metaKey){toggleHb();return;}
    if(e.code==='KeyN'&&!e.ctrlKey&&!e.metaKey){toggleNc();return;}
    if(e.code==='KeyP'&&!e.ctrlKey&&!e.metaKey&&mode==='play'){togglePractice();return;}
    if(e.code==='KeyC'&&!e.ctrlKey&&!e.metaKey&&mode==='play'){addCheckpoint();return;}
    if(e.code==='KeyZ'&&!e.ctrlKey&&!e.metaKey&&mode==='play'&&practice){cps.pop();return;}
    if(e.code==='Escape'){leaveToMenu();return;}
    if(mode==='edit'){
      var ctrl=e.ctrlKey||e.metaKey,hasSel=Object.keys(E.sel).length>0;
      if(ctrl&&e.code==='KeyZ'){e.preventDefault();if(e.shiftKey)doRedo();else doUndo();}
      else if(ctrl&&e.code==='KeyY'){e.preventDefault();doRedo();}
      else if(ctrl&&e.code==='KeyC'){e.preventDefault();copySel();}
      else if(ctrl&&e.code==='KeyA'){e.preventDefault();selAll();}
      else if(ctrl&&e.code==='KeyD'){e.preventDefault();dupSel();}
      else if((e.key==='+'||e.key==='=')&&!ctrl){zoomBy(1.25);}
      else if((e.key==='-'||e.key==='_')&&!ctrl){zoomBy(0.8);}
      else if(e.code==='KeyM'&&!ctrl){mirror(0);}
      else if(e.code==='KeyF'&&!ctrl){mirror(1);}
      else if(ctrl&&e.code==='KeyV'){e.preventDefault();var hv=E.hover;pasteAt(hv?hv.col:Math.floor(E.cam)+3,hv&&hv.row>=0?hv.row:1);}
      else if(e.code==='Delete'||e.code==='Backspace'){e.preventDefault();delSel();}
      else if(e.code==='KeyR'){E.inv=!E.inv;var ib=document.getElementById('invBtn');if(ib)ib.setAttribute('aria-pressed',E.inv?'true':'false');}
      else if(e.code==='ArrowRight'||e.code==='ArrowLeft'||e.code==='ArrowUp'||e.code==='ArrowDown'){
        e.preventDefault();
        var dx=e.code==='ArrowRight'?1:e.code==='ArrowLeft'?-1:0,dy=e.code==='ArrowUp'?1:e.code==='ArrowDown'?-1:0;
        if(hasSel)nudge(dx,dy);else if(dx){E.cam+=dx*2;clampCam();}
      }
      else if(e.code==='KeyD'){E.cam+=2;clampCam();}
      else if(e.code==='KeyA'){E.cam-=2;clampCam();}
      return;
    }
    if(mode==='menu'){
      var n=parseInt(e.key,10);
      if(n>=1&&n<=LEVELS.length)playBuiltin(n-1);
    }else if(mode==='win'&&e.code==='Enter'){
      if(testing)beginPlay(cur,elName.textContent,null,true);
      else if(cur.srcKind==='b')playBuiltin(cur.srcIdx);else if(cur.srcKind==='d')playDaily();else if(cur.srcKind==='o')playOff(cur.srcIdx);else playMy(cur.srcIdx);
    }
  });
  window.addEventListener('keyup',function(e){
    if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW'||(OPT.key&&e.code===OPT.key))release(e);
  });

  applyOpts();
  loadMy();
  migrateStats();
  showMenu();
  requestAnimationFrame(frame);
})();
/* Installation en application et jeu hors ligne (uniquement quand la page est servie en http/https, p. ex. GitHub Pages). */
try{if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!/claude\.(ai|site)/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(function(){});}catch(e){}
