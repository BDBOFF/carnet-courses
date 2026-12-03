(function(){
'use strict';
var KEY='carnet_courses_v2';
var DB=load();
function load(){try{var d=JSON.parse(localStorage.getItem(KEY));if(d&&d.rides)return d}catch(e){}return{rides:[],suivi:{}}}
function save(){localStorage.setItem(KEY,JSON.stringify(DB))}
var $=function(s){return document.querySelector(s)};
var MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
var MC=['J','F','M','A','M','J','J','A','S','O','N','D'];
var JOURS=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
var JL=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
var eur=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
var tab='jour',cur=new Date(),search='',cm=new Date();
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function pd(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function mk(d){return iso(d).slice(0,7)}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function monday(d){var x=new Date(d);var w=(x.getDay()+6)%7;x.setDate(x.getDate()-w);x.setHours(0,0,0,0);return x}
function sorted(list){return list.slice().sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:a.ts-b.ts})}
function monthRides(k){return sorted(DB.rides.filter(function(r){return r.date.slice(0,7)===k}))}
function numMap(k){var m={};monthRides(k).forEach(function(r,i){m[r.id]=i+1});return m}
function fdate(d,o){return d.toLocaleDateString('fr-FR',o)}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}

var ICON={jour:'<path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',mois:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',bilan:'<path d="M6 20V10M12 20V4M18 20v-7"/>',suivi:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',reglages:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6"/>'};
var TABS=[['jour','Jour'],['mois','Mois'],['bilan','Bilan'],['suivi','Suivi'],['reglages','Réglages']];
function drawTabs(){$('#tabs').innerHTML=TABS.map(function(t){return '<button data-t="'+t[0]+'" class="'+(tab===t[0]?'on':'')+'"><svg viewBox="0 0 24 24">'+ICON[t[0]]+'</svg>'+t[1]+'</button>'}).join('');
 document.querySelectorAll('#tabs button').forEach(function(b){b.onclick=function(){tab=b.dataset.t;render()}});
 $('#fab').style.display=(tab==='jour'||tab==='mois')?'block':'none'}

function header(){return '<header class="top"><img src="icon.png" alt=""><h1>Carnet de courses</h1></header>'}

function render(){drawTabs();var h=header();
 if(tab==='jour')h+=vJour();else if(tab==='mois')h+=vMois();else if(tab==='bilan')h+=vBilan();else if(tab==='suivi')h+=vSuivi();else h+=vReg();
 $('#app').innerHTML=h;bind();window.scrollTo(0,0)}

function rowHTML(r,nm){var todo=r.status==='todo';return '<div class="row'+(todo?' todo':'')+'" data-id="'+r.id+'"><div class="n">'+(nm[r.id]||'')+'</div><div class="m"><b>'+esc(r.from)+' → '+esc(r.to)+'</b><small>'+esc(r.client)+(r.note?' · '+esc(r.note):'')+(r.price?' · '+eur.format(r.price):'')+'</small></div><span class="badge'+(todo?' todo':'')+'">'+(todo?'À valider':'✓ Faite')+'</span></div>'}

function vJour(){var d=iso(cur),today=iso(new Date());var k=d.slice(0,7);var nm=numMap(k);
 var day=sorted(DB.rides.filter(function(r){return r.date===d}));
 var mon=monday(cur),sun=new Date(mon);sun.setDate(sun.getDate()+6);
 var wk=DB.rides.filter(function(r){return r.date>=iso(mon)&&r.date<=iso(sun)}).length;
 var mo=monthRides(k).length;
 var h='<div class="nav"><button id="prev">‹</button><div class="t">'+cap(fdate(cur,{weekday:'long',day:'numeric',month:'long'}))+' ▾<small style="display:block;font:400 14px Barlow;color:var(--mut)">'+(d===today?"Aujourd'hui":cur.getFullYear())+'</small><input type="date" id="pick" value="'+d+'"></div><button id="next">›</button></div>';
 h+='<div class="counters"><div class="counter main"><div class="big">'+day.length+'</div><small>Ce jour</small></div><div class="counter"><div class="big">'+wk+'</div><small>Semaine</small></div><div class="counter"><div class="big">'+mo+'</div><small>'+cap(MOIS[cur.getMonth()])+'</small></div></div>';
 var q=quickList();
 h+='<div class="card"><h2>Ajout rapide · un appui = une course</h2>'+(q.length?'<div class="quick">'+q.map(function(x,i){return '<button data-q="'+i+'">'+esc(x.from)+' → '+esc(x.to)+'<small>'+esc(x.client)+(x.price?' · '+eur.format(x.price):'')+'</small></button>'}).join('')+'</div>':'<p class="sub">Les trajets que tu fais souvent apparaîtront ici après tes premières courses.</p>')+'</div>';
 h+='<div class="card" style="padding:4px 0"><h2 style="padding:10px 14px 0">Courses du jour</h2>'+(day.length?day.map(function(r){return rowHTML(r,nm)}).join(''):'<p class="sub" style="padding:0 14px 12px">Aucune course ce jour.</p>')+'</div>';
 h+='<p class="sub">Touche une course pour la modifier ou la supprimer.</p>';return h}

function quickList(){var m={};DB.rides.forEach(function(r){var k=r.from+'|'+r.to+'|'+r.client;if(!m[k])m[k]={from:r.from,to:r.to,client:r.client,price:r.price,n:0,ts:0};m[k].n++;if(r.ts>=m[k].ts){m[k].ts=r.ts;m[k].price=r.price}});
 return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.n-a.n}).slice(0,8)}

function vMois(){var k=mk(cm),list=monthRides(k),nm=numMap(k);
 var q=search.trim().toLowerCase();
 var shown=q?list.filter(function(r){return (r.client+' '+r.from+' '+r.to+' '+(r.note||'')).toLowerCase().indexOf(q)>-1}):list;
 var days={};list.forEach(function(r){days[r.date]=1});var nd=Object.keys(days).length;
 var todo=list.filter(function(r){return r.status==='todo'}).length;
 var h='<div class="nav"><button id="mprev">‹</button><div class="t">'+cap(MOIS[cm.getMonth()])+' '+cm.getFullYear()+'</div><button id="mnext">›</button></div>';
 h+='<div class="months" style="margin-bottom:12px">'+MOIS.map(function(m,i){var kk=cm.getFullYear()+'-'+String(i+1).padStart(2,'0');return '<button data-m="'+i+'" class="'+(i===cm.getMonth()?'on':'')+'"><b>'+monthRides(kk).length+'</b>'+m.slice(0,4)+'.</button>'}).join('')+'</div>';
 h+='<div class="counters"><div class="counter main"><div class="big">'+list.length+'</div><small>courses</small></div><div class="counter"><div class="big">'+nd+'</div><small>jours travaillés</small></div><div class="counter"><div class="big">'+(nd?(list.length/nd).toFixed(1).replace('.',','):'0')+'</div><small>par jour</small></div></div>';
 if(todo)h+='<p><span class="pill">'+todo+' à valider</span></p>';
 h+='<input id="search" placeholder="Chercher un client ou une ville" value="'+esc(search)+'">';
 var wks={};shown.forEach(function(r){var w=iso(monday(pd(r.date)));(wks[w]=wks[w]||[]).push(r)});
 Object.keys(wks).sort().forEach(function(w){var ws=pd(w),we=new Date(ws);we.setDate(we.getDate()+6);var items=wks[w];
  h+='<div class="week"><span>Semaine du '+fdate(ws,{day:'numeric',month:'short'})+' au '+fdate(we,{day:'numeric',month:'short'})+'</span><span class="pill">'+items.length+' courses</span></div><div class="card" style="padding:0;overflow:hidden">';
  var byd={};items.forEach(function(r){(byd[r.date]=byd[r.date]||[]).push(r)});
  Object.keys(byd).sort().forEach(function(dd){var D=pd(dd);h+='<div class="grp"><span>'+cap(JOURS[D.getDay()])+' '+D.getDate()+' '+fdate(D,{month:'short'})+'</span><span>'+byd[dd].length+'</span></div>'+byd[dd].map(function(r){return rowHTML(r,nm)}).join('')});
  h+='</div>'});
 if(!shown.length)h+='<p class="sub">Aucune course.</p>';
 h+='<div class="card"><h2>Récapitulatif</h2><p class="sub">Le détail du mois, prêt à envoyer.</p><div class="grid2"><button class="btn" id="recap">Copier le récap</button><button class="btn ghost" id="csvm">Excel (CSV)</button></div></div>';
 return h}

function count(list,f){var m={};list.forEach(function(r){var k=f(r);m[k]=(m[k]||0)+1});return Object.keys(m).map(function(k){return[k,m[k]]}).sort(function(a,b){return b[1]-a[1]})}
function bars(arr,max){max=max||(arr[0]?arr[0][1]:1);return arr.map(function(x){return '<div class="bar"><span class="l">'+esc(x[0])+'</span><span class="b"><i style="width:'+Math.max(4,x[1]/max*100)+'%"></i></span><span class="v">'+x[1]+'</span></div>'}).join('')}
function vBilan(){var k=mk(cm),list=monthRides(k),y=cm.getFullYear();
 var h='<div class="nav"><button id="mprev">‹</button><div class="t">'+cap(MOIS[cm.getMonth()])+' '+y+'</div><button id="mnext">›</button></div>';
 h+='<div class="cols"><div>';
 h+='<div class="card"><h2>Par client</h2>'+(list.length?bars(count(list,function(r){return r.client||'Sans client'}).slice(0,10)):'<p class="sub">Pas de données.</p>')+'</div>';
 h+='<div class="card"><h2>Par trajet</h2>'+(list.length?bars(count(list,function(r){return r.from+' → '+r.to}).slice(0,10)):'<p class="sub">Pas de données.</p>')+'</div></div><div>';
 var wk=count(list,function(r){return iso(monday(pd(r.date)))}).sort(function(a,b){return a[0]<b[0]?-1:1}).map(function(x){var s=pd(x[0]),e=new Date(s);e.setDate(e.getDate()+6);return[fdate(s,{day:'numeric',month:'short'})+' → '+fdate(e,{day:'numeric',month:'short'}),x[1]]});
 h+='<div class="card"><h2>Par semaine</h2>'+(wk.length?bars(wk):'<p class="sub">Pas de données.</p>')+'</div>';
 var cnt=[],tot=0,mx=1;for(var i=0;i<12;i++){var n=monthRides(y+'-'+String(i+1).padStart(2,'0')).length;cnt.push(n);tot+=n;if(n>mx)mx=n}
 h+='<div class="card"><h2>Année '+y+' · '+tot+' courses</h2><div class="chart">'+cnt.map(function(n,i){return '<div class="'+(i===cm.getMonth()?'cur':'')+'"><i style="height:'+Math.max(3,n/mx*100)+'px"></i>'+(n||'')+'<br>'+MC[i]+'</div>'}).join('')+'</div></div></div></div>';
 return h}

function sv(k){return DB.suivi[k]||(DB.suivi[k]={dir:'',fact:'',urssaf:'',statut:'À faire',notes:''})}
function gapHTML(mine,dir){if(dir===''||dir==null)return '<span class="sub">Entre le nombre de la direction pour comparer.</span>';var g=mine-(+dir);if(g===0)return '<span class="gap-ok">✓ Identique ('+mine+')</span>';var a=Math.abs(g);return '<span class="'+(a<=2?'gap-w':'gap-r')+'">Écart : '+(g>0?'+':'')+g+' course'+(a>1?'s':'')+' (moi '+mine+' / direction '+dir+')</span>'}
function vSuivi(){var y=cm.getFullYear();var h='<div class="nav"><button id="yprev">‹</button><div class="t">Suivi '+y+'</div><button id="ynext">›</button></div>';
 var tF=0,tU=0,tM=0,tD=0;
 var body='';
 for(var i=0;i<12;i++){var k=y+'-'+String(i+1).padStart(2,'0');var mine=monthRides(k).length;var s=DB.suivi[k]||{};var f=parseFloat(s.fact)||0,u=parseFloat(s.urssaf)||0;tF+=f;tU+=u;tM+=mine;tD+=(+s.dir||0);
  body+='<div class="fm" data-k="'+k+'"><div class="h"><span>'+cap(MOIS[i])+'</span><span class="st '+(s.statut||'À faire')+'">'+(s.statut||'À faire')+'</span></div><div class="grid2" style="margin-top:8px"><div><div class="sub">Mes courses</div><b class="num" style="font-size:26px">'+mine+'</b></div><div><div class="sub">Direction</div><b class="num" style="font-size:26px">'+(s.dir===undefined||s.dir===''?'—':s.dir)+'</b></div><div><div class="sub">Facture</div><b class="num" style="font-size:22px">'+(f?eur.format(f):'—')+'</b></div><div><div class="sub">Net</div><b class="num" style="font-size:22px">'+(f?eur.format(f-u):'—')+'</b></div></div><div style="margin-top:6px">'+gapHTML(mine,s.dir)+'</div></div>'}
 h+='<div class="counters"><div class="counter main"><div class="big">'+tM+'</div><small>courses</small></div><div class="counter"><div class="big" style="font-size:30px">'+eur.format(tF)+'</div><small>facturé</small></div><div class="counter"><div class="big" style="font-size:30px">'+eur.format(tF-tU)+'</div><small>net encaissé</small></div></div>';
 h+='<p class="sub">URSSAF total : '+eur.format(tU)+'. Touche un mois pour saisir ses chiffres.</p>'+body;return h}

function vReg(){var n=DB.rides.length;
 return '<div class="cols"><div><div class="card"><h2>Sauvegarde</h2><p class="sub">Tes courses sont gardées sur cet appareil. '+n+' course'+(n>1?'s':'')+' enregistrée'+(n>1?'s':'')+'.</p></div>'+
 '<div class="card"><h2>Transférer mes courses</h2><p class="sub">Crée un code, puis colle-le sur l\'autre appareil. Pas de doublons.</p><div class="seg" id="per"><button data-p="7">7 jours</button><button data-p="m" class="on">Ce mois</button><button data-p="all">Tout</button></div><button class="btn" id="mkcode">Créer mon code</button><textarea id="code" rows="3" placeholder="Code à copier ou à coller ici" style="margin-top:10px"></textarea><button class="btn ghost" id="ldcode">Charger le code</button></div>'+
 '<div class="card"><h2>Renommer un client</h2><label>Ancien nom</label><input id="rn1" list="cl"><label>Nouveau nom</label><input id="rn2"><button class="btn" id="rnb">Renommer partout</button><datalist id="cl">'+clients().map(function(c){return '<option value="'+esc(c)+'">'}).join('')+'</datalist></div></div><div>'+
 '<div class="card"><h2>Tout exporter</h2><button class="btn ghost" id="csva">Fichier Excel (CSV)</button></div>'+
 '<div class="card"><h2>Sur l\'écran d\'accueil</h2><p class="sub">1. Ouvre cette page dans <b>Safari</b>.<br>2. Touche <b>Partager</b> (carré avec flèche).<br>3. Choisis <b>Sur l\'écran d\'accueil</b>.<br>4. Touche <b>Ajouter</b>.<br>Attention : l\'icône garde ses propres données, séparées de Safari. Utilise le code de transfert pour passer de l\'un à l\'autre.</p></div>'+
 '<div class="card"><h2>Effacer</h2><button class="btn ghost" id="wipe" style="color:var(--acc)">Effacer toutes les courses de cet appareil</button></div></div></div>'}

function clients(){var m={};DB.rides.forEach(function(r){if(r.client)m[r.client]=(m[r.client]||0)+1});return Object.keys(m).sort(function(a,b){return m[b]-m[a]})}
function cities(){var m={};DB.rides.forEach(function(r){[r.from,r.to].forEach(function(c){if(c)m[c]=(m[c]||0)+1})});return m}

function toast(msg,undo){$('#tmsg').textContent=msg;var t=$('#toast');t.classList.add('on');$('#tundo').onclick=function(){t.classList.remove('on');if(undo)undo();render()};clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on')},5000)}

function addRide(o){var r={id:uid(),ts:Date.now(),date:o.date,from:o.from,to:o.to,client:o.client||'',price:o.price||0,note:o.note||'',status:o.status||'done'};DB.rides.push(r);save();return r}

function bind(){var g=function(id){return document.getElementById(id)};
 if(g('prev'))g('prev').onclick=function(){cur.setDate(cur.getDate()-1);render()};
 if(g('next'))g('next').onclick=function(){cur.setDate(cur.getDate()+1);render()};
 if(g('pick'))g('pick').onchange=function(e){if(e.target.value){cur=pd(e.target.value);render()}};
 if(g('mprev'))g('mprev').onclick=function(){cm=new Date(cm.getFullYear(),cm.getMonth()-1,1);render()};
 if(g('mnext'))g('mnext').onclick=function(){cm=new Date(cm.getFullYear(),cm.getMonth()+1,1);render()};
 if(g('yprev'))g('yprev').onclick=function(){cm=new Date(cm.getFullYear()-1,cm.getMonth(),1);render()};
 if(g('ynext'))g('ynext').onclick=function(){cm=new Date(cm.getFullYear()+1,cm.getMonth(),1);render()};
 document.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){cm=new Date(cm.getFullYear(),+b.dataset.m,1);render()}});
 document.querySelectorAll('.row').forEach(function(r){r.onclick=function(){openSheet(r.dataset.id)}});
 var ql=quickList();
 document.querySelectorAll('[data-q]').forEach(function(b){b.onclick=function(){var x=ql[+b.dataset.q];var r=addRide({date:iso(cur),from:x.from,to:x.to,client:x.client,price:x.price});render();toast('Course ajoutée',function(){DB.rides=DB.rides.filter(function(z){return z.id!==r.id});save()})}});
 if(g('search'))g('search').oninput=function(e){search=e.target.value;var p=e.target.selectionStart;render();var s=g('search');s.focus();s.setSelectionRange(p,p)};
 if(g('recap'))g('recap').onclick=function(){copy(recap())};
 if(g('csvm'))g('csvm').onclick=function(){csv(monthRides(mk(cm)),'courses-'+mk(cm)+'.csv')};
 if(g('csva'))g('csva').onclick=function(){csv(sorted(DB.rides),'courses-toutes.csv')};
 document.querySelectorAll('.fm').forEach(function(f){f.onclick=function(){openSuivi(f.dataset.k)}});
 var per='m';document.querySelectorAll('#per button').forEach(function(b){b.onclick=function(){per=b.dataset.p;document.querySelectorAll('#per button').forEach(function(x){x.classList.remove('on')});b.classList.add('on')}});
 if(g('mkcode'))g('mkcode').onclick=function(){var l=DB.rides;var now=new Date();if(per==='7'){var lim=new Date();lim.setDate(lim.getDate()-7);l=l.filter(function(r){return r.date>=iso(lim)})}else if(per==='m'){l=l.filter(function(r){return r.date.slice(0,7)===mk(now)})}
  g('code').value='CRS1:'+btoa(unescape(encodeURIComponent(JSON.stringify(l))));toast(l.length+' courses dans le code',null)};
 if(g('ldcode'))g('ldcode').onclick=function(){var v=g('code').value.trim();if(v.indexOf('CRS1:')!==0){alert('Code non reconnu.');return}
  try{var l=JSON.parse(decodeURIComponent(escape(atob(v.slice(5)))));var ids={};DB.rides.forEach(function(r){ids[r.id]=1});var n=0;l.forEach(function(r){if(!ids[r.id]){DB.rides.push(r);n++}});save();render();toast(n+' course(s) ajoutée(s)',null)}catch(e){alert('Code illisible.')}};
 if(g('rnb'))g('rnb').onclick=function(){var a=g('rn1').value.trim(),b=g('rn2').value.trim();if(!a||!b)return;var n=0;DB.rides.forEach(function(r){if(r.client===a){r.client=b;n++}});save();render();toast(n+' course(s) renommée(s)',null)};
 if(g('wipe'))g('wipe').onclick=function(){if(confirm('Effacer toutes les courses de cet appareil ?')&&confirm('Vraiment tout effacer ? Action définitive.')){DB.rides=[];save();render()}}}

function recap(){var k=mk(cm),l=monthRides(k);var t='Récap '+MOIS[cm.getMonth()]+' '+cm.getFullYear()+' : '+l.length+' courses\n';var d='';l.forEach(function(r,i){if(r.date!==d){d=r.date;var D=pd(d);t+='\n'+D.getDate()+'/'+(D.getMonth()+1)+'\n'}t+=(i+1)+'- '+r.from+' '+r.to+' '+r.client+'\n'});return t}
function copy(t){if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Récap copié',null)},function(){prompt('Copie ce texte :',t)});else prompt('Copie ce texte :',t)}
function csv(l,name){var rows=[['Date','Départ','Arrivée','Client','Prix','Note','Statut']].concat(l.map(function(r){return[r.date,r.from,r.to,r.client,String(r.price||'').replace('.',','),r.note,r.status==='todo'?'À valider':'Faite']}));
 var s='\ufeff'+rows.map(function(r){return r.map(function(c){return '"'+String(c==null?'':c).replace(/"/g,'""')+'"'}).join(';')}).join('\n');
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/csv'}));a.download=name;a.click()}

function openSheetHTML(h){$('#sheet').innerHTML=h;$('#sheet').classList.add('on');$('#bg').classList.add('on')}
function closeSheet(){$('#sheet').classList.remove('on');$('#bg').classList.remove('on')}
$('#bg').onclick=closeSheet;

function suggest(inp,box,kind){var upd=function(){var v=inp.value.trim().toLowerCase();var out=[];
  if(kind==='city'){var u=cities();var seen={};Object.keys(u).sort(function(a,b){return u[b]-u[a]}).forEach(function(c){if(!v||c.toLowerCase().indexOf(v)>-1){out.push([c,'']);seen[c]=1}});
   COMMUNES.slice().sort(function(a,b){return b[2]-a[2]}).forEach(function(c){if(seen[c[0]])return;if(!v)return;if(c[0].toLowerCase().indexOf(v)>-1||c[1].indexOf(v)===0)out.push([c[0],c[1]])})}
  else{clients().forEach(function(c){if(!v||c.toLowerCase().indexOf(v)>-1)out.push([c,''])})}
  out=out.slice(0,8);box.innerHTML=out.map(function(o,i){return '<button type="button" data-i="'+i+'">'+esc(o[0])+(o[1]?' <small style="color:var(--mut)">'+o[1]+'</small>':'')+'</button>'}).join('');
  box.querySelectorAll('button').forEach(function(b){b.onclick=function(){inp.value=out[+b.dataset.i][0];box.innerHTML=''}})};
 inp.oninput=upd;inp.onfocus=upd}

function openSheet(id){var r=id?DB.rides.filter(function(x){return x.id===id})[0]:null;
 var o=r||{date:iso(tab==='mois'?(mk(cm)===mk(new Date())?new Date():new Date(cm.getFullYear(),cm.getMonth(),1)):cur),from:'',to:'',client:'',price:'',note:'',status:'done'};
 var st=o.status;
 openSheetHTML('<h2>'+(r?'Modifier la course':'Nouvelle course')+'</h2><label>Date</label><input type="date" id="f_d" value="'+o.date+'"><label>Départ</label><input id="f_a" value="'+esc(o.from)+'" autocomplete="off"><div class="sug" id="s_a"></div><div style="text-align:center"><button class="btn ghost" id="swap" style="width:auto;display:inline-block;padding:8px 18px">⇅ Inverser</button></div><label>Arrivée</label><input id="f_b" value="'+esc(o.to)+'" autocomplete="off"><div class="sug" id="s_b"></div><label>Client</label><input id="f_c" value="'+esc(o.client)+'" autocomplete="off"><div class="sug" id="s_c"></div><div class="grid2"><div><label>Prix (€)</label><input id="f_p" inputmode="decimal" value="'+(o.price||'')+'" placeholder="facultatif"></div><div><label>Statut</label><div class="seg" id="f_s"><button data-s="todo" class="'+(st==='todo'?'on':'')+'">À valider</button><button data-s="done" class="'+(st==='done'?'on':'')+'">Faite</button></div></div></div><label>Note</label><input id="f_n" value="'+esc(o.note)+'" placeholder="attente, colis…"><button class="btn red" id="f_ok">Enregistrer</button>'+(r?'<button class="btn ghost" id="f_del" style="color:var(--acc)">Supprimer</button>':'')+'<button class="btn ghost" id="f_x">Fermer</button>');
 var g=function(i){return document.getElementById(i)};
 suggest(g('f_a'),g('s_a'),'city');suggest(g('f_b'),g('s_b'),'city');suggest(g('f_c'),g('s_c'),'client');
 g('swap').onclick=function(){var t=g('f_a').value;g('f_a').value=g('f_b').value;g('f_b').value=t};
 document.querySelectorAll('#f_s button').forEach(function(b){b.onclick=function(){st=b.dataset.s;document.querySelectorAll('#f_s button').forEach(function(x){x.classList.remove('on')});b.classList.add('on')}});
 g('f_x').onclick=closeSheet;
 g('f_ok').onclick=function(){var a=g('f_a').value.trim(),b=g('f_b').value.trim();if(!a||!b){alert('Départ et arrivée obligatoires.');return}
  var data={date:g('f_d').value||o.date,from:a,to:b,client:g('f_c').value.trim(),price:parseFloat(String(g('f_p').value).replace(',','.'))||0,note:g('f_n').value.trim(),status:st};
  if(r){var old=JSON.parse(JSON.stringify(r));Object.assign(r,data);save();closeSheet();render();toast('Course modifiée',function(){Object.assign(r,old);save()})}
  else{var n=addRide(data);closeSheet();render();toast('Course ajoutée',function(){DB.rides=DB.rides.filter(function(z){return z.id!==n.id});save()})}};
 if(r)g('f_del').onclick=function(){var copyR=JSON.parse(JSON.stringify(r));DB.rides=DB.rides.filter(function(z){return z.id!==r.id});save();closeSheet();render();toast('Course supprimée',function(){DB.rides.push(copyR);save()})}}

function openSuivi(k){var s=sv(k);var mine=monthRides(k).length;var p=k.split('-');
 openSheetHTML('<h2>'+cap(MOIS[+p[1]-1])+' '+p[0]+'</h2><p id="gp">'+gapHTML(mine,s.dir)+'</p><div class="grid2"><div><label>Mes courses</label><input value="'+mine+'" disabled></div><div><label>Selon la direction</label><input id="s_d" inputmode="numeric" value="'+esc(s.dir)+'"></div><div><label>Facture (€)</label><input id="s_f" inputmode="decimal" value="'+esc(s.fact)+'"></div><div><label>URSSAF (€)</label><input id="s_u" inputmode="decimal" value="'+esc(s.urssaf)+'"></div></div><p>Net encaissé : <b id="net"></b></p><label>Statut de la facture</label><div class="seg" id="s_s">'+['À faire','Envoyée','Payée'].map(function(x){return '<button data-s="'+x+'" class="'+(s.statut===x?'on':'')+'">'+x+'</button>'}).join('')+'</div><label>Notes</label><textarea id="s_n" rows="3">'+esc(s.notes)+'</textarea><button class="btn red" id="s_ok">Enregistrer</button><button class="btn ghost" id="s_x">Fermer</button>');
 var g=function(i){return document.getElementById(i)};var stt=s.statut||'À faire';
 var net=function(){var n=(parseFloat(String(g('s_f').value).replace(',','.'))||0)-(parseFloat(String(g('s_u').value).replace(',','.'))||0);g('net').textContent=eur.format(n);g('gp').innerHTML=gapHTML(mine,g('s_d').value.trim())};net();
 ['s_d','s_f','s_u'].forEach(function(i){g(i).oninput=net});
 document.querySelectorAll('#s_s button').forEach(function(b){b.onclick=function(){stt=b.dataset.s;document.querySelectorAll('#s_s button').forEach(function(x){x.classList.remove('on')});b.classList.add('on')}});
 g('s_x').onclick=closeSheet;
 g('s_ok').onclick=function(){DB.suivi[k]={dir:g('s_d').value.trim(),fact:String(g('s_f').value).replace(',','.'),urssaf:String(g('s_u').value).replace(',','.'),statut:stt,notes:g('s_n').value};save();closeSheet();render();toast('Suivi enregistré',null)}}

$('#fab').onclick=function(){openSheet(null)};
render();
})();
