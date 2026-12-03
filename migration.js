(function(){
'use strict';
try{
 var NEW='carnet_courses_v2',OLD='carnetCoursesV1';
 var raw=localStorage.getItem(OLD);
 if(!raw)return;
 var old=JSON.parse(raw);
 var list=Array.isArray(old)?old:(old&&Array.isArray(old.courses)?old.courses:[]);
 if(!list.length)return;
 var db;
 try{db=JSON.parse(localStorage.getItem(NEW))}catch(e){db=null}
 if(!db||!Array.isArray(db.rides))db={rides:[],suivi:{}};
 if(!db.suivi)db.suivi={};
 var ids={},sig={};
 db.rides.forEach(function(r){ids[r.id]=1;sig[r.date+'|'+r.from+'|'+r.to+'|'+r.client+'|'+r.ts]=1});
 var n=0;
 list.forEach(function(c,i){
  if(!c||!c.date)return;
  var ts=+c.t||+c.ts||(Date.parse(c.date)||0)+i;
  var r={
   id:String(c.id!=null?'v1_'+c.id:'v1_'+i+'_'+ts),
   ts:ts,
   date:String(c.date).slice(0,10),
   from:c.dep||c.from||'',
   to:c.arr||c.to||'',
   client:c.cli||c.client||'',
   price:parseFloat(c.prix!=null?c.prix:c.price)||0,
   note:c.note||'',
   status:(c.statut==='À faire'||c.statut==='todo')?'todo':'done'
  };
  var s=r.date+'|'+r.from+'|'+r.to+'|'+r.client+'|'+r.ts;
  if(ids[r.id]||sig[s])return;
  ids[r.id]=1;sig[s]=1;db.rides.push(r);n++;
 });
 if(n){localStorage.setItem(NEW,JSON.stringify(db))}
}catch(e){}
})();
