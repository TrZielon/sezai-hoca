{
'use strict';
const KEY='sezai-hoca-panel-v2',$=id=>document.getElementById(id);
const ic=n=>'<svg class="i" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>iso(new Date()),shift=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d);},parse=s=>new Date(s+'T12:00:00');
const MON=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const fmt=s=>{const d=parse(s);return isNaN(d)?'Tarih yok':d.getDate()+' '+MON[d.getMonth()];};
const daysUntil=s=>Math.round((parse(s)-parse(today()))/864e5);
const rel=s=>{const n=daysUntil(s);return n===0?'Bugün son':n===1?'Yarın son':n<0?-n+' gün gecikti':n+' gün var';};
const clamp=v=>Math.max(0,Math.min(100,Math.round(Number(v))));
const okPct=v=>v!==''&&v!=null&&!isNaN(Number(v))&&Number(v)>=0&&Number(v)<=100;
const initials=n=>n.split(/\s+/).map(w=>w[0]).join('').slice(0,2).toLocaleUpperCase('tr');
const TYPE={R:'Reading',L:'Listening',W:'Writing'},TI={R:'book',L:'head',W:'pen'};
const ico=t=>'<span class="ic '+t+'">'+ic(TI[t])+'</span>';

/* YADYOK, Sınav İçeriği ve Notlandırma (29.12.2026): S sınırı R ve L %60, W 56; tümden geçme R+L toplamı %60 ve W 56; ağırlık L30 R40 W30 */
const G={r:60,l:60,w:56},KL={r:'R',l:'L',w:'W'},DATES=['2027-05-11','2027-08-17'];
const grade=(k,v)=>v>=G[k]?'S':v>=55?'F1':k==='w'?(v>=50?'F2':v>=40?'F3':'F4'):v>=45?'F2':v>=30?'F3':'F4';
const lastOf=(n,k,o)=>{const a=(S.results[n]||[]).filter(r=>r[k]!=null);return a.length>(o||0)?a[a.length-1-(o||0)][k]:null;};
const cur=n=>({r:lastOf(n,'r'),l:lastOf(n,'l'),w:lastOf(n,'w')});
const needOf=n=>(S.need&&S.need[n])||'';
/* geçme koşulları: tümden girişte R+L birlikte, parçalıda her bölüm ayrı */
function checks(c,need){const o=[],one=k=>c[k]!=null&&o.push({id:k,l:TYPE[KL[k]],v:c[k],g:G[k],c:KL[k],p:k==='w'?'':'%'});
 if(need)[...need].forEach(one);else{if(c.r!=null&&c.l!=null)o.push({id:'rl',l:'Reading + Listening',v:Math.round((c.l*30+c.r*40)/70*100)/100,g:60,c:'RL',p:'%'});one('w');}
 o.forEach(x=>x.gap=Math.max(0,Math.ceil(x.g-x.v)));return o;}
const missing=(c,need)=>(need?[...need]:['r','l','w']).filter(k=>c[k]==null);
const pinsOf=(c,need)=>checks(c,need).map(x=>({id:x.id,t:x.l+' '+x.p+Math.floor(x.v),v:x.v,g:x.g,c:x.c}));
function verdict(c,need){const ch=checks(c,need),mi=missing(c,need);if(!ch.length)return'İlk denemeni gir, köprüdeki yerin belli olsun.';
 const bad=ch.filter(x=>x.gap>0);if(bad.length)return bad.map(x=>x.l+' için '+x.gap+' puan').join(', ')+' kaldı.';
 if(mi.length)return'Buraya kadar tamam. '+mi.map(k=>TYPE[KL[k]]).join(' ve ')+' puanını da gir.';
 if(need)return'Girdiğin bölümlerde sınırı geçiyorsun.';const t=c.l*.3+c.r*.4+c.w*.3;return'Bu sonuçla geçiyorsun, toplam notun '+(t>=85?'A':t>=70?'B':t>=65?'C+':'C')+'.';}
const passed=n=>{const c=cur(n),k=needOf(n);return!missing(c,k).length&&checks(c,k).every(x=>!x.gap);};
const examDay=()=>[S.examDate,...DATES].find(d=>d&&daysUntil(d)>=0);
const days=()=>{const d=examDay();return d?'<div class="days"><b class="n">'+daysUntil(d)+'</b><span>gün sonra BUEPT<br><span class="sm">'+fmt(d)+' '+d.slice(0,4)+'</span></span></div>':'';};

function seed(){return{v:4,need:{},user:null,examDate:DATES[0],students:['Ayşe K.','Mert D.','Can Ö.'],
 results:{'Ayşe K.':[{d:shift(-40),l:46,r:38,w:48},{d:shift(-26),l:53,r:45,w:50},{d:shift(-12),l:61,r:52,w:57}],'Mert D.':[{d:shift(-20),l:58,r:62,w:null},{d:shift(-6),l:66,r:64,w:60}],'Can Ö.':[{d:shift(-9),l:41,r:35,w:null}]},
 tasks:[{id:1,title:'Deneme 7, Reading I',type:'R',due:shift(-2),desc:'45 dakika süre tut. Önce soruyu boşluk doldurmaya çevir, sonra keyword ile paragrafı bul.'},{id:2,title:'Essay, Technology and education',type:'W',due:shift(4),desc:'40 dakika süre tut, yaklaşık bir A4 sayfası yaz. Fotoğraf ya da PDF olarak yükle.'},{id:3,title:'Deneme 8, Careful Listening',type:'L',due:shift(1),desc:'Metni bir kez dinle, not al. Sonra 15 dakikada soruları notlarından cevapla.'}],
 subs:{'Ayşe K.|1':{file:'deneme7-ayse.pdf',at:shift(-3),status:'graded',score:74,fb:'How sorularında öbeği eksik alıyorsun. “-erek, -arak” anlamına dikkat.'},'Mert D.|1':{file:'mert-d7.jpg',at:shift(-2),status:'submitted'},'Ayşe K.|2':{file:'essay-ayse.pdf',at:shift(-1),status:'submitted'}},view:''};}
let S=(()=>{try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.results&&x.tasks&&x.students)return x;}catch(e){}return seed();})();
if(S.v!==4){const f=seed();S.v=4;S.need=S.need||{};S.examDate=DATES[0];S.tasks=S.tasks.map(t=>f.tasks.find(x=>x.id===t.id)?Object.assign({},t,{title:f.tasks.find(x=>x.id===t.id).title,desc:f.tasks.find(x=>x.id===t.id).desc}):t);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
let tT,undoFn=null;
function toast(m,undo){$('toastMsg').textContent=m;undoFn=undo||null;$('toastAct').hidden=!undo;$('toast').hidden=false;clearTimeout(tT);tT=setTimeout(()=>{$('toast').hidden=true;undoFn=null;},undo?6000:3200);}
$('toastAct').onclick=()=>{const f=undoFn;undoFn=null;$('toast').hidden=true;if(f)f();};

/* ---------- köprü ---------- */
const SPAN=40; /* köprünün başı sınıra 40 puan uzakta, karşı yaka geçme sınırı */
function tree(x,y,s){const c=[[0,-34,17,'#C2266B'],[-15,-26,13,'#D9488A'],[15,-27,14,'#D9488A'],[-5,-46,12,'#EE86B4'],[9,-42,9,'#F6B0CD']];
 return'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-3 0 -1-26h3L4 0z" fill="var(--s-govde)"/>'+c.map(a=>'<circle cx="'+a[0]+'" cy="'+a[1]+'" r="'+a[2]+'" fill="'+a[3]+'"/>').join('')+'</g>';}
function draw(el,o){
 const W=el.clientWidth,H=el.clientHeight;if(!W)return;
 const sm=W<620,x0=W*(sm?.17:.18),x1=W*(sm?.8:.82),dy=H*(o.ticks?.66:.62),wy=dy+(H-dy)*.42,sp=x1-x0,k=Math.min(1.25,Math.max(.62,H/330));
 const t1=x0+sp*.2,t2=x0+sp*.8,th=dy*(o.ticks?.62:.72),ty=dy-th,cable=x=>{const u=(x-t1)/(t2-t1);return ty+4+(dy-14-ty)*4*u*(1-u);};
 const gx=W*.66,gy=ty+H*.12;let s='<circle cx="'+gx+'" cy="'+gy+'" r="'+34*k+'" fill="var(--s-gok)"/><g class="nt"><circle cx="'+(gx+15*k)+'" cy="'+(gy-9*k)+'" r="'+29*k+'" fill="var(--su)"/>';
 for(let i=0;i<W/42;i++){const f=v=>v-Math.floor(v),x=f(i*.618034+.13)*W,y=8+f(Math.sin(i*12.9898)*43758.5453)*Math.max(20,wy-120*k);if(Math.hypot(x-gx,y-gy)>52*k)s+='<circle cx="'+x+'" cy="'+y+'" r="'+(i%3?1.2:2)+'" fill="#CFE0EE"/>';}
 s+='</g>';
 s+='<path d="M0 '+(wy-70*k)+'C'+W*.2+' '+(wy-110*k)+' '+W*.3+' '+(wy-20*k)+' '+W*.5+' '+(wy-26*k)+'S'+W*.78+' '+(wy-105*k)+' '+W+' '+(wy-78*k)+'V'+wy+'H0z" fill="var(--s-tepe)"/>';
 s+='<rect y="'+wy+'" width="'+W+'" height="'+(H-wy)+'" fill="var(--s-deniz)"/>';
 for(let i=0;i<W/90;i++){const x=(i*137)%W,y=wy+12+((i*53)%Math.max(8,H-wy-18));s+='<path d="M'+x+' '+y+'q7-5 14 0t14 0" stroke="var(--s-dalga)" stroke-width="2.5" fill="none" stroke-linecap="round"/>';}
 const hang=[];for(let x=t1+18*k;x<t2-8;x+=(sm?17:24))hang.push('M'+x+' '+cable(x)+'V'+dy);
 for(let x=t1-18*k;x>x0+10;x-=(sm?17:24))hang.push('M'+x+' '+(ty+4+(dy-ty-4)*(t1-x)/(t1-x0))+'V'+dy);
 for(let x=t2+18*k;x<x1-10;x+=(sm?17:24))hang.push('M'+x+' '+(ty+4+(dy-ty-4)*(x-t2)/(x1-t2))+'V'+dy);
 s+='<path d="'+hang.join('')+'" stroke="var(--s-aski)" stroke-width="1.6"/>';
 let cb='M'+x0+' '+dy+'L'+t1+' '+(ty+4);for(let i=1;i<=30;i++){const x=t1+(t2-t1)*i/30;cb+='L'+x.toFixed(1)+' '+cable(x).toFixed(1);}
 s+='<path d="'+cb+'L'+x1+' '+dy+'" fill="none" stroke="var(--s-kopru)" stroke-width="'+(sm?3.5:4.5)+'" stroke-linejoin="round"/>';
 [t1,t2].forEach(x=>{const w=sm?9:13;s+='<path d="M'+(x-w)+' '+(wy+16*k)+'V'+ty+'h'+w*.62+'V'+(wy+16*k)+'zM'+(x+w)+' '+(wy+16*k)+'V'+ty+'h'+-w*.62+'V'+(wy+16*k)+'z" fill="var(--s-kopru)"/><path d="M'+(x-w)+' '+(ty+th*.3)+'h'+2*w+'M'+(x-w)+' '+(ty+5)+'h'+2*w+'" stroke="var(--s-kopru)" stroke-width="5"/>';});
 s+='<rect x="'+(x0-6)+'" y="'+(dy-2)+'" width="'+(sp+12)+'" height="'+(sm?8:10)+'" fill="var(--s-kopru)"/>';
 s+='<g class="nt" fill="#FFC531">';for(let i=0;i<=30;i+=sm?5:3){const x=t1+(t2-t1)*i/30;s+='<circle cx="'+x+'" cy="'+cable(x)+'" r="'+(sm?2.2:3)+'"/>';}s+='</g>';
 const shore=(a,b,d)=>'<path d="M'+a+' '+(dy-2)+'H'+b+'q'+d*4+' '+(H-dy)*.3+' '+d*sp*.05+' '+(H-dy+4)+'H'+a+'z" fill="var(--s-yaka)"/>';
 s+=shore(0,x0,1)+shore(W,x1,-1);
 /* hazırlık binası ve bölüm binası */
 const bL=x0*.42,bR=x1+(W-x1)*.56,q=k*(sm?.62:1);
 s+='<g transform="translate('+bL+' '+(dy-2)+') scale('+q+')"><path d="M-30 0V-42H30V0z" fill="var(--s-duvar)"/><path d="M-36-42 0-64 36-42z" fill="#0B7D84"/><path d="M-18-30h9v12h-9zM9-30h9v12H9zM-6 0v-16H6V0z" fill="var(--s-cam)"/></g>';
 s+='<g transform="translate('+bR+' '+(dy-2)+') scale('+q+')"><path d="M-44 0V-50H44V0z" fill="var(--s-duvar)"/><path d="M-50-50 0-84 50-50z" fill="#3F55D9"/><circle cy="-63" r="7" fill="#FFC531"/><path d="M-34-38h8v26h-8zM-19-38h8v26h-8zM11-38h8v26h-8zM26-38h8v26h-8zM-6 0v-24H6V0z" fill="var(--s-cam)"/></g>';
 if(!sm)s+=tree(bL+58*k,dy-1,k)+tree(bL-58*k,dy-1,k*.8)+tree(bR-74*k,dy-1,k*1.05)+tree(bR+74*k,dy-1,k*.9);else s+=tree(x0*.88,dy-1,k*.75)+tree(x1+(W-x1)*.12,dy-1,k*.75);
 if(o.ferry&&!sm)s+='<g transform="translate('+W*.44+' '+(wy+(H-wy)*.5)+') scale('+k*1.1+')"><path d="M-52 0H52l-9 16h-84z" fill="#fff"/><path d="M-34 0v-13H32V0z" fill="#FFC531"/><path d="M-22-13v-10H18v10z" fill="#fff"/><path d="M-6-23v-13H4v13z" fill="#C2266B"/><path d="M-46 6H46" stroke="#C2266B" stroke-width="3"/></g>';
 const fs=sm?13:16;
 s+='<g font-family="Gabarito Variable,sans-serif" font-weight="800" fill="#fff" text-anchor="middle" font-size="'+fs+'"><text x="'+(sm?x0*.5:bL)+'" y="'+(dy+24)+'">Hazırlık</text><text x="'+(sm?x1+(W-x1)*.54:bR)+'" y="'+(dy+24)+'">Bölüm</text></g>';
 if(o.ticks)[[40,0],[30,.25],[20,.5],[10,.75],[0,1]].forEach(a=>{if(a[0]!==20)return;s+='<text x="'+(x0+sp*a[1])+'" y="'+(dy+26)+'" text-anchor="middle" font-family="Figtree Variable,sans-serif" font-weight="800" font-size="13" fill="var(--s-yazi)">'+a[0]+' puan kaldı'+'</text>';});
 let svg=el.querySelector('svg');if(!svg){el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true"></svg>');svg=el.querySelector('svg');}svg.innerHTML=s;
 /* iğneler: üst üste binenler yukarı kayar */
 const placed=[],shoreX=x1+(W-x1)*(sm?.3:.2);
 (o.pins||[]).map(p=>({p,x:p.v>=(p.g||60)?shoreX:x0+sp*Math.max(0,1-((p.g||60)-p.v)/SPAN)})).forEach(a=>{
  let e=el.querySelector('[data-pin="'+CSS.escape(a.p.id)+'"]');
  if(!e){e=document.createElement(a.p.act?'button':'div');e.className='pin '+(a.p.c||'');e.dataset.pin=a.p.id;if(a.p.act){e.dataset.act='student';e.dataset.n=a.p.act;}e.style.left=x0+'px';if(a.p.dark)e.style.setProperty('--pc','var(--on)');e.innerHTML='<b></b><i></i>';el.appendChild(e);void e.offsetWidth;}
  e.firstChild.textContent=a.p.t;const w=e.offsetWidth/2+4,x=Math.max(w,Math.min(W-w,a.x));let lvl=0;
  while(placed.some(q=>q.l===lvl&&Math.abs(q.x-x)<q.w+w))lvl++;placed.push({x,w,l:lvl});
  e.style.left=x+'px';e.style.bottom=(H-dy+3+lvl*38)+'px';});
}
const live=new Map();
const sceneRO=new ResizeObserver(es=>es.forEach(e=>{const o=live.get(e.target);if(o)draw(e.target,o);}));
function scene(el,o){if(!live.has(el))sceneRO.observe(el);live.set(el,o);draw(el,o);}
scene($('heroScene'),{ferry:true,pins:[{id:'sen',t:'Sen',v:43,dark:true}]});
const example=pinsOf({r:52,l:55,w:60},'');
scene($('mockScene'),{ticks:true,pins:example});

/* ---------- yöntem kartı ---------- */
const P=a=>'“Users who express opinions that contradict the mainstream values of society are quite likely to face '+(a?'<span class="ans">social isolation</span>':'social isolation')+'. Therefore, most users prefer <span class="kw">nicknames</span> rather than their real names to minimize this risk.”';
const DEMO=[['What do people try to avoid by using nicknames on social media?','Soru “what” ile başlıyor, demek ki bir isim öbeği arıyorsun.',0],['People try to avoid <span class="blank"><span class="sr">boşluk</span></span> by using nicknames on social media.','Soru kelimesini at, düz cümle kur. Eksik parça senin cevabın.',0],['People try to avoid <span class="ans">social isolation</span> by using nicknames on social media.','“Nicknames” seni doğru yere götürdü. Boşluğa koyunca cümle anlamlı, cevap doğru.',1]];
let dk=0;function demo(k){dk=k;const d=DEMO[k];$('dq').innerHTML=d[0];$('dn').textContent=d[1];$('dp').innerHTML=P(d[2]);$('dnext').textContent=k<2?'Sonraki adım':'Baştan izle';document.querySelectorAll('[data-demo]').forEach((b,i)=>b.setAttribute('aria-pressed',i===k));}
document.querySelectorAll('[data-demo]').forEach((b,i)=>b.onclick=()=>demo(i));$('dnext').onclick=()=>demo((dk+1)%3);demo(0);

/* ---------- gece modu ---------- */
const DE=document.documentElement,TK='sezai-hoca-tema',mq=matchMedia('(prefers-color-scheme:dark)');
const kayit=()=>{try{return localStorage.getItem(TK);}catch(e){return null;}};
function tema(t){DE.dataset.theme=t;document.querySelector('meta[name=theme-color]').content=t==='dark'?'#12283F':'#CBECE7';document.querySelectorAll('.tema').forEach(temaEt);}
function temaEt(b){const g=DE.dataset.theme==='dark',y=g?'Gündüz modu':'Gece modu',s=b.querySelector('span');if(s)s.textContent=y;else b.setAttribute('aria-label',y+'na geç');b.title=y;}
const temaBtn=y=>'<button type="button" class="tema">'+ic('moon').replace('"i"','"i g0"')+ic('sun').replace('"i"','"i g1"')+(y?'<span></span>':'')+'</button>';
$('temaTop').outerHTML=temaBtn();tema(DE.dataset.theme||'light');
document.addEventListener('click',e=>{if(!e.target.closest('.tema'))return;const t=DE.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem(TK,t);}catch(x){}tema(t);});
mq.addEventListener('change',e=>{if(!kayit())tema(e.matches?'dark':'light');});

/* ---------- yönlendirme ---------- */
const LOGO='<svg viewBox="5 5 54 54" aria-hidden="true"><use href="#logo"/></svg>';
function route(){const h=location.hash,on=h==='#giris'||h==='#panel';$('site').hidden=on;$('app').hidden=!on;
 if(!on){document.title='Sezai Hoca, online BUEPT hazırlık';return;}
 if(!S.user){if(h!=='#giris'){location.replace('#giris');return;}login();}else{if(h==='#giris'){location.replace('#panel');return;}render();}window.scrollTo(0,0);}
window.addEventListener('hashchange',route);
let role='ogrenci';
function login(){document.title='Giriş, Sezai Hoca';const T=role==='hoca';
 $('app').innerHTML='<div class="login"><div class="art"><a class="brand" href="#top">'+LOGO+'Sezai Hoca</a><h2>Karşıya kaç puan kaldı?</h2><div class="scene" id="ls"></div></div><div class="fs">'+temaBtn()+'<form id="loginForm" novalidate><div><h1 style="font-size:36px">Panele gir</h1><p class="mut" style="margin-top:6px">Bu bir deneme sürümü, şifre yok. Bilgiler yalnızca bu cihazda saklanır.</p></div>'+
 '<div class="role" role="group" aria-label="Kim olarak giriyorsun?"><button type="button" class="R" data-role="ogrenci" aria-pressed="'+!T+'"><span class="ic">'+ic('book')+'</span><b>Öğrenciyim</b></button><button type="button" class="W" data-role="hoca" aria-pressed="'+T+'"><span class="ic">'+ic('users')+'</span><b>Hocayım</b></button></div>'+
 '<label class="field">'+(T?'Görünecek adın':'Adın ve soyadının ilk harfi')+'<input id="nm" list="stl" autocomplete="name" maxlength="40" placeholder="Örneğin Elif Y." value="'+(T?'Sezai Hoca':'')+'"><datalist id="stl">'+(T?'':S.students.map(n=>'<option value="'+esc(n)+'">').join(''))+'</datalist></label><p class="err" id="lerr" role="alert"></p>'+
 '<button class="btn" type="submit">Panele gir</button><a class="btn g s" href="#top">Siteye dön</a></form></div></div>';
 document.querySelectorAll('#app .tema').forEach(temaEt);scene($('ls'),{pins:[{id:'sen',t:'Sen',v:46,dark:true}]});
 document.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{role=b.dataset.role;login();document.querySelector('[data-role='+role+']').focus();});
 $('loginForm').onsubmit=e=>{e.preventDefault();const i=$('nm');let n=i.value.trim().replace(/[\s|]+/g,' ');if(T&&!n)n='Sezai Hoca';
  if(!n){i.setAttribute('aria-invalid','true');$('lerr').textContent='Adını yaz, hoca seni böyle görecek.';i.focus();return;}
  if(!T&&!S.students.includes(n)){S.students.push(n);S.results[n]=S.results[n]||[];}S.user={role,name:n};S.view=T?'t-home':'s-home';save();location.hash='#panel';};}

/* ---------- ortak ---------- */
const sub=(n,id)=>S.subs[n+'|'+id];
function state(n,t){const s=sub(n,t.id);return s?s.status:daysUntil(t.due)<0?'overdue':'open';}
function tag(n,t){const st=state(n,t),s=sub(n,t.id);return st==='graded'?'<span class="tag t-ok">'+ic('check')+s.score+' puan</span>':st==='submitted'?'<span class="tag t-W">'+ic('inbox')+'Hocada</span>':'<span class="tag '+(st==='overdue'?'t-bad':daysUntil(t.due)<2?'t-gun':'t-gray')+'">'+ic(st==='overdue'?'alert':'clock')+rel(t.due)+'</span>';}
const queue=()=>Object.keys(S.subs).filter(k=>S.subs[k].status==='submitted').sort((a,b)=>S.subs[a].at>S.subs[b].at?1:-1);
const byDue=(a,b)=>a.due>b.due?1:-1,hasRes=n=>checks(cur(n),needOf(n)).length>0;
const bar=(v,k)=>'<div class="bar" style="--g:'+(k?G[k]:60)+'%"><i style="width:'+v+'%"></i></div>';
function nav(){if(S.user.role==='hoca')return[['t-home','Sınıf','home'],['t-queue','Değerlendir','inbox',queue().length],['t-students','Öğrenciler','users'],['t-tasks','Ödevler','clip'],['t-settings','Ayarlar','gear']];
 const n=S.user.name;return[['s-home','Köprüm','home',S.tasks.filter(t=>{const s=sub(n,t.id);return s&&s.status==='graded'&&!s.seen;}).length],['s-tasks','Ödevler','clip',S.tasks.filter(t=>!sub(n,t.id)).length],['s-add','Sonuç gir','plusc'],['s-results','Denemeler','chart']];}
const V={};
function render(){const it=nav();if(!it.some(i=>i[0]===S.view)&&S.view!=='s-task')S.view=it[0][0];const cur=S.view==='s-task'?'s-tasks':S.view;
 const b=(i,c)=>'<button class="'+c+'" data-go="'+i[0]+'"'+(cur===i[0]?' aria-current="page"':'')+'>'+ic(i[2])+'<span>'+i[1]+'</span>'+(i[3]?'<span class="cnt"><span class="sr">bekleyen </span>'+i[3]+'</span>':'')+'</button>';
 live.forEach((o,el)=>{if($('app').contains(el)){sceneRO.unobserve(el);live.delete(el);}});
 $('app').innerHTML='<div class="shell"><aside class="side"><a class="brand" href="#top">'+LOGO+'Sezai Hoca</a><nav aria-label="Panel" style="display:grid;gap:5px">'+it.map(i=>b(i,'navi')).join('')+'</nav>'+temaBtn(1)+'<div class="me"><span class="av">'+esc(initials(S.user.name))+'</span><div><b>'+esc(S.user.name)+'</b><span>'+(S.user.role==='hoca'?'Hoca':'Öğrenci')+'</span></div><button data-act="logout" aria-label="Çıkış yap">'+ic('out')+'</button></div></aside><div><header class="mtop"><a class="brand" href="#top">'+LOGO+'Sezai Hoca</a>'+temaBtn()+'<button data-act="logout">'+ic('out')+'Çıkış</button></header><main class="main" id="main" tabindex="-1"></main></div><nav class="mbar" aria-label="Panel">'+it.map(i=>b(i,'')).join('')+'</nav></div>';
 document.title=(it.find(i=>i[0]===cur)||it[0])[1]+', Sezai Hoca paneli';document.querySelectorAll('#app .tema').forEach(temaEt);V[S.view]($('main'));}
function go(v,x){S.view=v;Object.assign(S,x||{});save();render();window.scrollTo(0,0);const m=$('main');if(m)m.focus({preventScroll:true});}
const redo=()=>{save();if(S.user)render();};
$('app').addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){go(g.dataset.go,g.dataset.task?{task:+g.dataset.task}:null);return;}
 const a=e.target.closest('[data-act]');if(!a)return;const k=a.dataset.act;
 if(k==='logout'){$('toast').hidden=true;S.user=null;save();location.hash='#giris';}
 else if(k==='need'){const n=S.user.name,x=a.dataset.k,o=needOf(n);S.need=S.need||{};let v=!x?'':['r','l','w'].filter(c=>c===x?!o.includes(c):o.includes(c)).join('');S.need[n]=v;redo();const b=document.querySelector('[data-act=need][data-k="'+x+'"]');if(b)b.focus();}
 else if(k==='unsubmit'){const q=S.user.name+'|'+S.task,o=S.subs[q];delete S.subs[q];redo();toast('Teslimi geri çektin',()=>{S.subs[q]=o;redo();});}
 else if(k==='delres'){const r=S.results[S.user.name],i=+a.dataset.i,o=r[i];r.splice(i,1);redo();toast('Deneme silindi',()=>{r.splice(i,0,o);redo();});}
 else if(k==='deltask'){const id=+a.dataset.id,i=S.tasks.findIndex(t=>t.id===id),t=S.tasks[i],kept={};Object.keys(S.subs).forEach(q=>{if(q.endsWith('|'+id)){kept[q]=S.subs[q];delete S.subs[q];}});S.tasks.splice(i,1);redo();toast('Ödev kaldırıldı',()=>{S.tasks.splice(i,0,t);Object.assign(S.subs,kept);redo();});}
 else if(k==='student')openStu(a.dataset.n);else if(k==='close')closeStu();
 else if(k==='q'){S.qi=(S.qi||0)+ +a.dataset.d;redo();}
 else if(k==='reset'){const o=JSON.stringify(S),u=S.user;S=seed();S.user=u;S.view='t-settings';redo();toast('Örnek verilere dönüldü',()=>{S=JSON.parse(o);redo();});}});

/* ---------- grafik ---------- */
function chart(fig,rows){const f=()=>{const W=fig.clientWidth,H=fig.clientHeight;if(!W)return;const sm=W<520,L=36,R=sm?52:92,T=12,B=30,n=rows.length,x=i=>L+(n<2?(W-L-R)/2:i*(W-L-R)/(n-1)),y=v=>T+(H-T-B)*(1-v/100);
 let s='<rect x="'+L+'" y="'+T+'" width="'+(W-L-R)+'" height="'+(y(60)-T)+'" fill="var(--serit)"/>';
 [0,20,40,60,80,100].forEach(v=>{s+='<path d="M'+L+' '+y(v)+'H'+(W-R)+'" stroke="'+(v===60?'var(--gund)':'var(--line)')+'" stroke-width="'+(v===60?3:1.5)+'"/><text x="'+(L-8)+'" y="'+(y(v)+4)+'" text-anchor="end" font-size="13" font-weight="'+(v===60?800:500)+'" fill="var(--mut)">'+v+'</text>';});
 const se=[['l','var(--Lt)','Listening'],['r','var(--Rt)','Reading'],['w','var(--Wt)','Writing']].map(c=>({k:c[0],c:c[1],t:c[2],p:rows.map((r,i)=>[i,r[c[0]],r.d]).filter(a=>a[1]!=null)})).filter(a=>a.p.length);
 if(se.some(a=>a.k==='w'))s+='<path d="M'+L+' '+y(56)+'H'+(W-R)+'" stroke="var(--Wt)" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/>';
 const lab=se.map(a=>({a,y:y(a.p[a.p.length-1][1])})).sort((p,q)=>p.y-q.y);for(let i=1;i<lab.length;i++)if(lab[i].y-lab[i-1].y<17)lab[i].y=lab[i-1].y+17;
 lab.forEach(({a,y:ly})=>{const e=a.p[a.p.length-1];if(a.p.length>1)s+='<path d="'+a.p.map((q,i)=>(i?'L':'M')+x(q[0])+' '+y(q[1])).join('')+'" fill="none" stroke="'+a.c+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>';
  a.p.forEach(q=>{s+='<circle cx="'+x(q[0])+'" cy="'+y(q[1])+'" r="6.5" fill="'+a.c+'" stroke="var(--card)" stroke-width="3"><title>'+a.t+' '+q[1]+', '+fmt(q[2])+'</title></circle>';});
  s+='<text x="'+(x(e[0])+13)+'" y="'+(ly+5)+'" font-size="14" font-weight="800" fill="'+a.c+'">'+(sm?e[1]:a.t)+'</text>';});
 const ev=Math.max(1,Math.ceil(n/(sm?3:7)));rows.forEach((r,i)=>{if((n-1-i)%ev===0)s+='<text x="'+x(i)+'" y="'+(H-7)+'" text-anchor="middle" font-size="13" fill="var(--mut)">'+fmt(r.d).replace(/ (...).*/,' $1')+'</text>';});
 fig.innerHTML='<svg aria-hidden="true">'+s+'</svg>';};const ro=new ResizeObserver(f);ro.observe(fig);}
const pc=(k,v)=>v==null?'–':(k==='w'?'':'%')+v;
const chartBox=rows=>rows.length?'<div class="leg" style="margin-bottom:8px"><span class="R"><i></i>Reading</span><span class="L"><i></i>Listening</span><span class="W"><i></i>Writing</span></div><div class="fig" role="img" aria-label="'+esc(rows.map(r=>fmt(r.d)+': Reading '+pc('r',r.r)+', Listening '+pc('l',r.l)+', Writing '+pc('w',r.w)).join('; '))+'"></div><p class="sm mut" style="margin-top:8px">Sarı alan Reading ve Listening için %60 sınırı, noktalı mavi çizgi Writing için 56 sınırı.</p>':'<div class="empty"><b>Henüz deneme yok</b>İlk sonuç girilince grafik burada oluşur.</div>';

/* ---------- öğrenci ---------- */
const tile=(k,v,d,sub)=>'<div class="tile '+KL[k]+'"><div class="r"><span>'+(sub||TYPE[KL[k]])+'</span>'+(d==null?'':'<span class="d n">'+(d>0?'+':'')+d+'</span>')+'</div><div class="v n">'+pc(k,v)+(v==null?'':'<span class="gr">'+grade(k,v)+'</span>')+'</div>'+bar(v||0,k)+'</div>';
const pick=n=>{const q=needOf(n);return'<div class="pick" role="group" aria-label="Hangi bölümlere gireceksin?"><span>Gireceğim:</span><button data-act="need" data-k="" style="--c:var(--bogaz)" aria-pressed="'+!q+'">Sınavın tümü</button>'+['r','l','w'].map(k=>'<button class="'+KL[k]+'" data-act="need" data-k="'+k+'" aria-pressed="'+q.includes(k)+'">'+TYPE[KL[k]]+'</button>').join('')+'</div>';};
V['s-home']=m=>{const n=S.user.name,c=cur(n),q=needOf(n),any=c.r!=null||c.l!=null||c.w!=null,pend=S.tasks.filter(t=>!sub(n,t.id)).sort(byDue),gr=S.tasks.filter(t=>state(n,t)==='graded').sort((a,b)=>(sub(n,b.id).gradedAt||'')>(sub(n,a.id).gradedAt||'')?1:-1);
 m.innerHTML='<div class="head"><h1>Merhaba '+esc(n.split(' ')[0])+'</h1>'+days()+'</div>'+
 '<section class="bridge"><div class="cap"><div><h2 aria-live="polite">'+verdict(c,q)+'</h2>'+pick(n)+'</div>'+(any?'':'<button class="btn s" data-go="s-add">Sonuç gir</button>')+'</div><div class="scene" id="br"></div></section>'+
 '<p class="sm mut" style="margin-top:10px">'+(q?'Parçalı geçişte her bölüm ayrı sayılır: Reading ve Listening %60, Writing 56.':'Tümüne girerken Reading ve Listening toplamı %60, Writing ortalaması 56 olmalı.')+'</p>'+
 '<div class="tiles">'+['r','l','w'].map(k=>{const p=lastOf(n,k,1);return tile(k,c[k],p==null?null:c[k]-p);}).join('')+'</div>'+
 '<div class="two"><section class="card"><div class="ch" style="margin-bottom:4px"><h2>Sıradaki ödevler</h2></div>'+(pend.length?pend.slice(0,4).map(t=>'<button class="task '+t.type+'" data-go="s-task" data-task="'+t.id+'"><span class="ic">'+ic(TI[t.type])+'</span><span class="t"><b>'+esc(t.title)+'</b><span>Son gün '+fmt(t.due)+'</span></span>'+tag(n,t)+'</button>').join(''):'<div class="empty"><b>Hepsi teslim</b>Yeni ödev gelince burada görürsün.</div>')+'</section>'+
 '<section class="card"><div class="ch"><h2>Hocanın notları</h2></div>'+(gr.length?gr.slice(0,3).map(t=>{const s=sub(n,t.id);return'<button class="fb" data-go="s-task" data-task="'+t.id+'"><span class="r"><b>'+esc(t.title)+'</b>'+(s.seen?'':'<span class="tag t-gun">Yeni</span>')+'<span class="score n">'+s.score+'</span></span><p>'+(s.fb?esc(s.fb):'Hoca not eklemedi.')+'</p></button>';}).join(''):'<div class="empty"><b>Henüz not yok</b>Teslim ettiğin ödevlere hoca burada yazar.</div>')+'</section></div>';
 scene($('br'),{ticks:true,pins:any?pinsOf(c,q):[{id:'sen',t:'Sen',v:20,dark:true}]});gr.forEach(t=>sub(n,t.id).seen=true);save();};
V['s-tasks']=m=>{const n=S.user.name,L=S.tasks.slice().sort(byDue),col=(h,f,e)=>{const x=L.filter(t=>f(state(n,t)));return'<section class="col"><h2>'+h+'<span class="n">'+x.length+'</span></h2>'+(x.map(t=>'<button class="tk '+t.type+'" data-go="s-task" data-task="'+t.id+'"><span class="hd"><span>'+TYPE[t.type]+'</span>'+ic(TI[t.type])+'</span><span class="bd"><b>'+esc(t.title)+'</b><span class="ft"><span class="sm mut">Son gün '+fmt(t.due)+'</span>'+tag(n,t)+'</span></span></button>').join('')||'<p class="mut" style="margin-top:12px">'+e+'</p>')+'</section>';};
 m.innerHTML='<div class="head"><h1>Ödevler</h1></div><div class="board">'+col('Yapılacak',s=>s==='open'||s==='overdue','Bekleyen ödevin yok.')+col('Hocada',s=>s==='submitted','Teslim ettiklerin değerlendirilene kadar burada durur.')+col('Değerlendirildi',s=>s==='graded','Puan alan ödevlerin burada birikir.')+'</div>';};
const FT='accept=".pdf,.jpg,.jpeg,.png,.heic,.doc,.docx"';
V['s-task']=m=>{const n=S.user.name,t=S.tasks.find(x=>x.id===S.task);if(!t){go('s-tasks');return;}const s=sub(n,t.id);
 m.innerHTML='<button class="btn g s" data-go="s-tasks" style="margin:-8px 0 10px -12px">'+ic('left')+'Ödevler</button><article class="det '+t.type+'"><div class="hd"><div><span class="b">'+TYPE[t.type]+', son gün '+fmt(t.due)+'</span><h1>'+esc(t.title)+'</h1></div>'+tag(n,t)+'</div><div class="bd"><div><h2>Ne yapacaksın?</h2><p style="white-space:pre-line">'+(t.desc?esc(t.desc):'Hoca açıklama eklemedi.')+'</p></div><div><h2>Teslimin</h2>'+
 (s?'<div class="file">'+ic('file')+'<span>'+esc(s.file)+'</span></div>'+(s.status==='graded'?'<div class="res"><span class="score n">'+s.score+'</span><p style="margin-top:10px">'+(s.fb?esc(s.fb):'Hoca not eklemedi.')+'</p></div>':'<p class="sm" style="margin-top:12px">'+fmt(s.at)+' tarihinde teslim ettin. Hoca henüz bakmadı.</p><div class="acts"><label class="btn o s fbtn">Dosyayı değiştir<input type="file" id="fi" '+FT+'></label><button class="btn g s" data-act="unsubmit">Geri çek</button></div>')
 :'<div class="drop" id="drop"><span class="ic" style="margin:0 auto 12px">'+ic('upload')+'</span><b>Dosyanı seç ya da buraya bırak</b><p class="sm mut">PDF, fotoğraf veya Word, en fazla 20 MB</p><input type="file" id="fi" aria-label="Teslim dosyası seç" '+FT+'></div><p class="sm mut" style="margin-top:10px">Deneme sürümünde dosyanın yalnızca adı kaydedilir.</p>')+'</div></div></article>';
 const fi=$('fi');if(fi)fi.onchange=()=>{const f=fi.files[0];if(!f)return;if(f.size>20971520){toast('Dosya 20 MB\'tan büyük olamaz');return;}const k=n+'|'+t.id,o=S.subs[k];S.subs[k]={file:f.name,at:today(),status:'submitted'};redo();toast('Teslim edildi',()=>{if(o)S.subs[k]=o;else delete S.subs[k];redo();});};
 const d=$('drop');if(d){['dragenter','dragover'].forEach(v=>d.addEventListener(v,()=>d.classList.add('over')));['dragleave','drop'].forEach(v=>d.addEventListener(v,()=>d.classList.remove('over')));}};
V['s-add']=m=>{const n=S.user.name,rows=S.results[n]=S.results[n]||[],c=cur(n),q=needOf(n),ks=q?[...q]:['r','l','w'],opt=k=>!q&&k==='w';
 const sl=k=>'<div class="sl '+KL[k]+'"><div class="r"><label for="r'+k+'">'+TYPE[KL[k]]+(k==='w'?' ortalaması':' yüzdesi')+(opt(k)?'<br><span class="sm mut">Yazmadıysan boş bırak</span>':'')+'</label><input type="number" inputmode="numeric" id="r'+k+'" min="0" max="100" placeholder="–"></div><input type="range" id="s'+k+'" min="0" max="100" value="'+(c[k]!=null?c[k]:50)+'" aria-label="'+TYPE[KL[k]]+' kaydırıcı"></div>';
 m.innerHTML='<div class="head"><div><h1>Deneme sonucu gir</h1><p>'+(q?'Yalnızca gireceğin bölümler görünüyor. Seçimi Köprüm sayfasından değiştirebilirsin.':'Kaydırdıkça köprüdeki yerin değişir.')+'</p></div></div><div class="enter"><form class="card form" id="resF" novalidate>'+ks.map(sl).join('')+'<label class="field">Deneme tarihi<input type="date" id="rd" value="'+today()+'" max="'+today()+'"></label><p class="err" id="rerr" role="alert"></p><button class="btn" type="submit">Kaydet</button></form><section class="bridge"><div class="cap"><h2 id="lv" aria-live="polite">'+(checks(c,q).length?'Şu an buradasın':'Sonucunu gir')+'</h2></div><div class="scene" id="br"></div></section></div>';
 const sc=$('br');scene(sc,{ticks:true,pins:pinsOf(c,q)});
 const up=()=>{$('rerr').textContent='';m.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));const v={r:null,l:null,w:null};ks.forEach(k=>{const a=$('r'+k).value;if(okPct(a))v[k]=clamp(a);});const ps=pinsOf(v,q);sc.querySelectorAll('.pin').forEach(p=>{if(!ps.some(a=>a.id===p.dataset.pin))p.remove();});scene(sc,{ticks:true,pins:ps});$('lv').textContent=ps.length?verdict(v,q):'Diğer bölümü de gir';};
 ks.forEach(k=>{$('s'+k).oninput=()=>{$('r'+k).value=$('s'+k).value;up();};$('r'+k).oninput=()=>{if(okPct($('r'+k).value))$('s'+k).value=$('r'+k).value;up();};});
 $('resF').onsubmit=e=>{e.preventDefault();m.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));const d=$('rd').value,row={d:d&&d<=today()?d:today(),r:null,l:null,w:null};
  for(const k of ks){const i=$('r'+k);if(opt(k)&&i.value===''&&!i.validity.badInput)continue;if(!okPct(i.value)){i.setAttribute('aria-invalid','true');$('rerr').textContent=TYPE[KL[k]]+' için 0 ile 100 arasında bir sayı yaz.';i.focus();return;}row[k]=clamp(i.value);}
  rows.push(row);rows.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);go('s-home');toast('Sonucun kaydedildi',()=>{const i=rows.indexOf(row);if(i>-1)rows.splice(i,1);redo();});};};
V['s-results']=m=>{const rows=S.results[S.user.name]||[];m.innerHTML='<div class="head"><h1>Denemeler</h1><button class="btn" data-go="s-add">'+ic('plusc')+'Sonuç gir</button></div><section class="card">'+chartBox(rows)+'</section>'+
 (rows.length?'<section class="card rows" style="margin-top:16px">'+rows.map((r,i)=>'<div><span class="no n">'+(i+1)+'</span><span class="sm b">'+fmt(r.d)+'</span><span class="v n"><small>Reading</small>'+pc('r',r.r)+'</span><span class="v n"><small>Listening</small>'+pc('l',r.l)+'</span><span class="v n"><small>Writing</small>'+(r.w==null?'–':r.w)+'</span><button class="btn g s" data-act="delres" data-i="'+i+'" aria-label="'+(i+1)+'. denemeyi sil">'+ic('trash')+'</button></div>').reverse().join('')+'</section>':'');const f=m.querySelector('.fig');if(f)chart(f,rows);};

/* ---------- hoca ---------- */
V['t-home']=m=>{const q=queue(),w=S.students.filter(hasRes),weak=n=>checks(cur(n),needOf(n)).sort((a,b)=>b.gap-a.gap||a.v-b.v)[0],late=[];S.tasks.forEach(t=>S.students.forEach(n=>{if(state(n,t)==='overdue')late.push([n,t]);}));const ok=w.filter(passed).length,avg=k=>{const a=S.students.map(n=>lastOf(n,k)).filter(v=>v!=null);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null;};
 m.innerHTML='<div class="head"><h1>Merhaba hocam</h1>'+days()+'</div><section class="bridge"><div class="cap"><h2>'+(w.length?w.length+' öğrenciden '+ok+' tanesi geçiyor':'Henüz deneme sonucu yok')+'</h2><span class="sm b">Herkes sınıra en uzak olduğu koşula göre duruyor. Ayrıntı için ada dokun.</span></div><div class="scene" id="br"></div></section>'+
 '<div class="tiles four">'+['r','l','w'].map(k=>tile(k,avg(k),null,TYPE[KL[k]]+' ortalaması')).join('')+'<button class="tile" data-go="t-queue" style="--c:var(--bogaz);--cd:var(--bogaz2);border:0;text-align:left"><span class="r"><span>Bekleyen teslim</span></span><span class="v n">'+q.length+'</span><span class="sm b f" style="color:var(--gun)">'+(q.length?'Değerlendirmeye başla':'Hepsi tamam')+'</span></button></div>'+
 '<section class="card" style="margin-top:16px"><div class="ch" style="margin-bottom:4px"><h2>Geciken teslimler</h2></div>'+(late.map(a=>'<div class="ln">'+ico(a[1].type)+'<div class="t"><b>'+esc(a[0])+'</b><span>'+esc(a[1].title)+'</span></div><span class="tag t-bad">'+rel(a[1].due)+'</span></div>').join('')||'<div class="empty"><b>Geciken yok</b>Süresi geçen teslimler burada görünür.</div>')+'</section>';
 scene($('br'),{ticks:true,pins:w.map(n=>({id:n,t:n+(weak(n).gap?', '+weak(n).gap+' puan':''),v:weak(n).v,g:weak(n).g,act:n,c:weak(n).c}))});};
V['t-queue']=m=>{const q=queue();if(!q.length){m.innerHTML='<div class="head"><h1>Değerlendir</h1></div><section class="card"><div class="empty" style="padding:60px 12px"><b>Bekleyen teslim yok</b>Öğrenciler dosya yükleyince burada sıraya girer.</div></section>';return;}
 S.qi=Math.max(0,Math.min(S.qi||0,q.length-1));const k=q[S.qi],c=k.lastIndexOf('|'),n=k.slice(0,c),t=S.tasks.find(x=>String(x.id)===k.slice(c+1))||{title:'Silinmiş ödev',type:'R'},s=S.subs[k];
 m.innerHTML='<div class="head"><div><h1>Değerlendir</h1><p>'+q.length+' teslim bekliyor, en eskisi önde.</p></div><div style="display:flex;align-items:center;gap:10px"><button class="btn o s" data-act="q" data-d="-1" aria-label="Önceki teslim"'+(S.qi?'':' disabled')+'>'+ic('left')+'</button><b class="n">'+(S.qi+1)+' / '+q.length+'</b><button class="btn o s" data-act="q" data-d="1" aria-label="Sonraki teslim"'+(S.qi<q.length-1?'':' disabled')+'>'+ic('right')+'</button></div></div>'+
 '<article class="det '+t.type+'"><div class="hd"><div><span class="b">'+TYPE[t.type]+'</span><h1>'+esc(n)+'</h1></div><span class="b">'+fmt(s.at)+' tarihinde teslim etti</span></div><div class="bd"><div><h2>'+esc(t.title)+'</h2><p class="mut" style="margin-bottom:16px">'+esc(t.desc||'')+'</p><div class="file" style="background:var(--bg)">'+ic('file')+'<span>'+esc(s.file)+'</span></div><p class="sm mut" style="margin-top:10px">Deneme sürümünde dosyanın yalnızca adı görünür.</p></div><div><form id="gradeF" class="form" novalidate><label class="field">Puan<input type="number" inputmode="numeric" id="gs" min="0" max="100" placeholder="0–100"></label><label class="field">Öğrenciye not<textarea id="gf" maxlength="300" placeholder="Örneğin: How sorularında öbeği eksik alıyorsun"></textarea></label><p class="err" id="gerr" role="alert"></p><button class="btn" type="submit">'+(q.length>1?'Kaydet, sıradakine geç':'Kaydet')+'</button></form></div></div></article>';
 $('gradeF').onsubmit=e=>{e.preventDefault();const i=$('gs');if(!okPct(i.value)){i.setAttribute('aria-invalid','true');$('gerr').textContent='0 ile 100 arasında bir puan yaz.';i.focus();return;}const o=Object.assign({},s);Object.assign(s,{status:'graded',score:clamp(i.value),fb:$('gf').value.trim(),gradedAt:new Date().toISOString(),seen:false});redo();toast(n+' için puan kaydedildi',()=>{S.subs[k]=o;redo();});};};
const meters=n=>hasRes(n)?['r','l','w'].filter(k=>lastOf(n,k)!=null).map(k=>{const v=lastOf(n,k);return'<div class="mt '+KL[k]+'"><span>'+TYPE[KL[k]]+'</span>'+bar(v,k)+'<b class="n">'+v+' '+grade(k,v)+'</b></div>';}).join(''):'<p class="mut sm">Henüz deneme girmedi.</p>';
V['t-students']=m=>{m.innerHTML='<div class="head"><div><h1>Öğrenciler</h1><p>Yeni öğrenci panele ilk girişinde listeye eklenir.</p></div></div><div class="stu">'+S.students.map(n=>{const q=needOf(n);return'<button class="sc" data-act="student" data-n="'+esc(n)+'"><span class="r"><span class="av">'+esc(initials(n))+'</span><span style="flex:1"><b>'+esc(n)+'</b><br><span class="sm mut">'+S.tasks.filter(t=>sub(n,t.id)).length+'/'+S.tasks.length+' teslim, '+(q?'yalnızca '+[...q].map(k=>TYPE[KL[k]]).join(' ve '):'sınavın tümü')+'</span></span>'+(passed(n)?'<span class="tag t-ok">'+ic('check')+'Geçiyor</span>':'')+'</span>'+meters(n)+'</button>';}).join('')+'</div>';};
let lf=null;
function openStu(n){closeStu();lf=document.activeElement;const rows=S.results[n]||[],bg=document.createElement('div');bg.className='sbg';
 bg.innerHTML='<div class="drawer" role="dialog" aria-modal="true" aria-labelledby="dt"><div class="head"><div><h1 id="dt" style="font-size:30px">'+esc(n)+'</h1><p>'+rows.length+' deneme girdi</p></div><button class="btn o s" data-act="close" aria-label="Kapat">'+ic('x')+'</button></div><section class="card">'+chartBox(rows)+'</section><section class="card" style="margin-top:14px"><h2>Ödevleri</h2>'+(S.tasks.map(t=>'<div class="ln">'+ico(t.type)+'<div class="t"><b>'+esc(t.title)+'</b><span>Son gün '+fmt(t.due)+'</span></div>'+tag(n,t)+'</div>').join('')||'<p class="mut">Ödev yok.</p>')+'</section></div>';
 bg.addEventListener('click',e=>{if(e.target===bg)closeStu();});bg.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();bg.querySelector('[data-act=close]').focus();}});
 $('app').appendChild(bg);const f=bg.querySelector('.fig');if(f)chart(f,rows);bg.querySelector('[data-act=close]').focus();}
function closeStu(){const d=document.querySelector('.sbg');if(!d)return;d.remove();if(lf&&document.contains(lf))lf.focus();}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeStu();});
V['t-tasks']=m=>{m.innerHTML='<div class="head"><h1>Ödevler</h1></div><div class="two" style="margin:0"><form class="card form" id="taskF" novalidate><h2>Yeni ödev ver</h2><label class="field">Başlık<input id="tt" maxlength="80" placeholder="Örneğin Deneme 9, Reading II"></label><div class="f2"><label class="field">Bölüm<select id="ty"><option value="R">Reading</option><option value="L">Listening</option><option value="W">Writing</option></select></label><label class="field">Son gün<input type="date" id="td" min="'+today()+'" value="'+shift(7)+'"></label></div><label class="field">Açıklama <small>İsteğe bağlı</small><textarea id="tds" maxlength="500" placeholder="Örneğin: 50 dakika süre tut."></textarea></label><p class="err" id="terr" role="alert"></p><button class="btn" type="submit">Tüm öğrencilere gönder</button></form>'+
 '<section class="card"><h2 style="margin-bottom:8px">Verdiğin ödevler</h2>'+(S.tasks.slice().sort((a,b)=>byDue(b,a)).map(t=>'<div class="ln">'+ico(t.type)+'<div class="t"><b>'+esc(t.title)+'</b><span>Son gün '+fmt(t.due)+', '+S.students.filter(n=>sub(n,t.id)).length+'/'+S.students.length+' teslim</span></div><button class="btn g s" style="padding:0;width:44px" data-act="deltask" data-id="'+t.id+'" aria-label="'+esc(t.title)+' ödevini kaldır">'+ic('trash')+'</button></div>').join('')||'<div class="empty"><b>Henüz ödev yok</b>İlk ödevi formdan gönderebilirsin.</div>')+'</section></div>';
 $('taskF').onsubmit=e=>{e.preventDefault();const a=$('tt'),d=$('td');[a,d].forEach(x=>x.removeAttribute('aria-invalid'));const bad=!a.value.trim()?[a,'Ödeve bir başlık yaz.']:!d.value||d.value<today()?[d,'Bugün ya da sonrası için bir tarih seç.']:null;if(bad){bad[0].setAttribute('aria-invalid','true');$('terr').textContent=bad[1];bad[0].focus();return;}
  const id=Date.now();S.tasks.push({id,title:a.value.trim(),type:$('ty').value,due:d.value,desc:$('tds').value.trim()});redo();toast('Ödev '+S.students.length+' öğrenciye gönderildi',()=>{S.tasks=S.tasks.filter(x=>x.id!==id);redo();});};};
V['t-settings']=m=>{m.innerHTML='<div class="head"><h1>Ayarlar</h1></div><div class="two" style="margin:0"><form class="card form" id="exF"><h2>Sınav tarihi</h2><label class="field">Bir sonraki BUEPT <small>Akademik takvimde sıradaki tarih 11 Mayıs 2027, sonraki 17 Ağustos 2027. Geri sayım buna göre çalışır.</small><input type="date" id="ex" required value="'+esc(S.examDate)+'"></label><button class="btn" type="submit">Kaydet</button></form><section class="card form"><h2>Örnek veriler</h2><p class="mut">Bu cihazdaki kayıtları siler, örnek öğrencileri geri getirir.</p><button class="btn o" data-act="reset">Örnek verilere dön</button></section></div>';
 $('exF').onsubmit=e=>{e.preventDefault();S.examDate=$('ex').value;save();toast('Sınav tarihi '+fmt(S.examDate)+' oldu');};};
route();
}
