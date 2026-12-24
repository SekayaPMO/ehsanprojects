{
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const STN={s:['التعاقد مع المنفذ','استلام وتهيئة الموقع','الأعمال الإنشائية والكهروميكانيكية','أعمال المحطة والتشغيل الأولي','الإغلاق وإرسال التقارير'],w:['التعاقد مع المنفذ','استلام وتهيئة الموقع','أعمال الحفر','اختبارات الضخ والتشغيل الأولي','الإغلاق وإرسال التقارير']};
const COL=['var(--s1)','var(--s2)','var(--s3)','var(--s4)','var(--s2)'], TY={s:'محطة تنقية',w:'بئر'};
const nf=n=>Number(n).toLocaleString('en-US'), r0=n=>Math.round(n);
const dt=d=>{const [y,m,k]=String(d).split('-').map(Number);return y?new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{day:'numeric',month:'long',year:'numeric'}).format(new Date(y,m-1,k)):'غير محدد'};
const cnt=(n,a)=>n==1?a[0]:n==2?a[1]:n%100>=3&&n%100<=10?nf(n)+' '+a[2]:nf(n)+' '+(n%100>10?a[3]:a[4]||a[0].split(' ')[0]);
const VIS=['زيارة واحدة','زيارتان','زيارات','زيارة'],PRJ=['مشروع واحد','مشروعان','مشاريع','مشروعًا'],PIC=['صورة واحدة','صورتان','صور','صورة'],DAY=['يوم واحد','يومان','أيام','يومًا'];
const today=()=>{const d=new Date;return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const AR=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d>0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg>`;
const DROP='<svg viewBox="0 0 30 38" aria-hidden="true"><path d="M15 2C20 10 27 16 27 24a12 12 0 0 1-24 0C3 16 10 10 15 2Z" fill="none" stroke="#43b6e1" stroke-width="2.5"/></svg>';
const LIVE=!!window.MAP_LIVE;
const BB=[[14.1,32.1],[34.4,58.9]]; // the area the map files cover
let B=null, dp={}, dv={}, meta={}, P=[], V=[], F={t:'',q:'',s:'p'}, map=null, pins=null;

const prog=p=>B.weights.reduce((a,w,i)=>a+w*(p.st[i]||0)/100,0);
// stages as shown: wells have a licensing stage before site handover; like closing, it carries no weight in the percentage
const LIC='استخراج التراخيص';
const stages=p=>{const a=STN[p.type].map((t,i)=>[t,p.st[i]||0,COL[i]]);if(p.type==='w')a.splice(1,0,[LIC,p.lic||0,COL[0]]);return a};
const cur=p=>{const a=stages(p);return [...a].reverse().find(s=>s[1]>0)||a[0]};
const src=(x,s)=>x.a?'/_blob/'+encodeURIComponent(x.a):'p/'+encodeURIComponent(x.f)+(s?'s':'')+'.jpg';
const seg=(p,l)=>`<div class="seg" role="img" aria-label="${l||'الإنجاز '+r0(prog(p))+'%، المخطط '+r0(p.plan)+'%'}">${B.weights.map((w,i)=>w?`<i style="flex:${w} 1 0"><u style="width:${p.st[i]}%;background:${COL[i]}"></u></i>`:'').join('')}<em style="inset-inline-start:${p.plan}%"></em></div>`;
const vof=id=>V.filter(v=>v.p===id);

function merge(){
  const m=new Map(B.projects.map(p=>[p.id,{...p}]));
  for(const [k,d] of Object.entries(dp)) if(d&&(m.has(k)||d.name&&Array.isArray(d.st))) m.set(k,{...(m.get(k)||{}),...d,id:k});
  P=[...m.values()].filter(p=>!p.hidden&&Array.isArray(p.st)&&isFinite(p.lat)&&isFinite(p.lon));
  const v=new Map(B.visits.map(x=>[x.id,{...x}]));
  for(const [k,d] of Object.entries(dv)) if(d&&(v.has(k)||d.p&&d.d)) v.set(k,{...(v.get(k)||{}),...d,id:k});
  const ok=new Set(P.map(p=>p.id)); V=[...v.values()].filter(x=>!x.hidden&&ok.has(x.p)).map(x=>({...x,ph:x.ph||[]})).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);
}
const upd=()=>[B.updated,meta.updated].filter(Boolean).sort().pop();

function head(){
  const n=P.length,s=P.filter(p=>p.type==='s').length,avg=P.reduce((a,p)=>a+prog(p),0)/n,pl=P.reduce((a,p)=>a+p.plan,0)/n,rg=new Set(P.map(p=>p.region)).size,ph=V.reduce((a,v)=>a+v.ph.length,0);
  $('say').textContent=`${cnt(n,PRJ)} في ${cnt(rg,['منطقة واحدة','منطقتين','مناطق','منطقة'])} تنفذها مؤسسة سقاية الأهلية. بلغ متوسط الإنجاز ${r0(avg)}% حتى ${dt(upd())}، والمخطط لهذه الفترة ${r0(pl)}%.`;
  $('figs').innerHTML=[[r0(avg)+'%','متوسط الإنجاز'],[nf(n),`${cnt(s,['محطة تنقية','محطتا تنقية','محطات تنقية','محطة تنقية'])} و${cnt(n-s,['بئر','بئران','آبار','بئرًا'])}`],[nf(P.reduce((a,p)=>a+(+p.ben||0),0)),'مستفيد'],[nf(V.length),`زيارة ومتابعة ميدانية، موثقة بـ${cnt(ph,PIC)}`]].map(([a,b])=>`<div><dt>${b}</dt><dd>${a}</dd></div>`).join('');
  $('upd').textContent=`تُحدّث البيانات من فريق إدارة المشاريع في مؤسسة سقاية الأهلية. آخر تحديث ${dt(upd())}.`;
}
function list(){
  $('chips').innerHTML=[['','الكل',P.length],['s','محطات التنقية',P.filter(p=>p.type==='s').length],['w','الآبار',P.filter(p=>p.type==='w').length]].map(([k,l,n])=>`<button data-k="${k}" aria-pressed="${F.t===k}">${l} (${n})</button>`).join('');
  $('key').innerHTML=['التعاقد','تهيئة الموقع','الإنشاء أو الحفر','التشغيل الأولي'].map((t,i)=>`<span><i style="background:${COL[i]}"></i>${t}</span>`).join('')+'<span><i class="t"></i>المخطط</span>';
  const nm=s=>String(s).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي'),q=nm(F.q.trim()),last=p=>vof(p.id)[0]?.d||'';
  const L=P.filter(p=>(!F.t||p.type===F.t)&&(!q||nm([p.name,p.gov,p.region].join(' ')).includes(q))).sort((a,b)=>F.s==='p'?prog(b)-prog(a):F.s==='l'?prog(a)-prog(b):F.s==='b'?b.ben-a.ben:last(b)<last(a)?-1:1);
  $('rows').innerHTML=L.map(p=>{const v=vof(p.id),im=v.flatMap(x=>x.ph)[0],i=cur(p);return `<li><button class="row" data-p="${esc(p.id)}">${im?`<img src="${src(im,1)}" alt="" loading="lazy">`:`<span class="ph">${DROP}</span>`}<span><b>${esc(p.name)}</b><small>${TY[p.type]} في ${esc(p.gov)}، ${esc(p.region)}</small></span><span class="mid">${seg(p)}<small>${i[0]} ${r0(i[1])}%. ${v.length?'آخر متابعة '+dt(v[0].d):'لم تُسجل زيارة بعد'}</small></span><span class="pc">${r0(prog(p))}%</span></button></li>`}).join('')||'<li class="none">لا توجد مشاريع مطابقة. جرّب اسمًا آخر أو اختر «الكل».</li>';
}
function strip(){
  $('visits').hidden=!V.some(v=>v.ph.length);
  $('strip').innerHTML=V.filter(v=>v.ph.length).slice(0,10).map(v=>{const p=P.find(x=>x.id===v.p);return `<button data-p="${esc(v.p)}" data-v="${esc(v.id)}"><img src="${src(v.ph[0],1)}" alt="${esc(v.t)} في ${esc(p.name)}" loading="lazy"><b>${esc(p.name)}: ${esc(v.t)}</b><small>${dt(v.d)}، ${cnt(v.ph.length,PIC)}</small></button>`}).join('');
}
// ---------- project details
let open=null;
function detail(id){
  const p=P.find(x=>x.id===id); if(!p)return; open=id;
  const v=vof(id),a=prog(p),d=r0(a)-r0(p.plan),left=Math.round((new Date(p.end+'T00:00')-new Date(today()+'T00:00'))/864e5),c=`${p.lat},${p.lon}`;
  $('det').innerHTML=`<button class="x" data-close aria-label="إغلاق">×</button><div class="cover"><h2>${esc(p.name)}</h2><p>${TY[p.type]} في ${esc(p.gov)}، ${esc(p.region)}</p><div class="big">${r0(a)}%</div>${seg(p)}<p>${d===0?'مطابق للمخطط':d>0?`أعلى من المخطط (${r0(p.plan)}%) بـ${cnt(d,['نقطة واحدة','نقطتين','نقاط','نقطة'])}`:`أقل من المخطط (${r0(p.plan)}%) بـ${cnt(-d,['نقطة واحدة','نقطتين','نقاط','نقطة'])}`}</p></div>
<div class="pad"><h3>مراحل التنفيذ</h3><ol class="stg">${stages(p).map(([t,n,c])=>`<li><b>${t}</b><span>${n>=100?'مكتملة':n>0?r0(n)+'%':'لم تبدأ'}</span><i><u style="width:${n}%;background:${c}"></u></i></li>`).join('')}</ol>
${p.note?`<p style="margin-top:14px">${esc(p.note)}</p>`:''}
<h3>عن المشروع</h3><dl class="fact">${[['المستفيدون',nf(p.ben)],['الطاقة',nf(p.cap)+' م<sup>3</sup> يوميًا'],['بداية المشروع',dt(p.start)],['نهاية المشروع',dt(p.end)],['المدة المتبقية',left>0?cnt(left,DAY):'انتهت المدة']].map(([k,x])=>`<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl>
<div class="links"><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c)}">الموقع على خرائط قوقل</a></div>
<h3>الزيارات والمتابعة الميدانية</h3>${v.length?`<ol class="tl">${v.map(x=>`<li id="${esc(x.id)}"><time datetime="${esc(x.d)}">${dt(x.d)}</time><b>${esc(x.t)}</b>${x.n?`<p>${esc(x.n)}</p>`:''}${x.ph.length?`<div class="gal">${x.ph.map((f,i)=>`<button data-lb="${esc(x.id)}" data-i="${i}" aria-label="تكبير الصورة ${i+1}"><img src="${src(f,1)}" alt="${esc(x.t)} في ${esc(p.name)}" loading="lazy"></button>`).join('')}</div>`:''}</li>`).join('')}</ol>`:'<p>لم تُسجل زيارة لهذا الموقع بعد.</p>'}</div>`;
  if(!$('det').open){$('det').showModal();$('det').scrollTop=0}
}
const go=id=>{if(location.hash.slice(1)===id)detail(id);else location.hash=id};
const route=()=>{const h=decodeURIComponent(location.hash.slice(1));if(P.some(p=>p.id===h)){detail(h);$('det').scrollTop=0}else if($('det').open)$('det').close()};
function light(id,i){
  const v=V.find(x=>x.id===id),p=P.find(x=>x.id===v.p);
  $('lb').innerHTML=`<button class="x" data-close aria-label="إغلاق">×</button><div class="s" tabindex="0">${v.ph.map((f,k)=>`<figure><img src="${src(f)}" alt="${esc(v.t)} في ${esc(p.name)}"><figcaption>${esc(p.name)}: ${esc(v.t)}، ${dt(v.d)} (${k+1} من ${v.ph.length})</figcaption></figure>`).join('')}</div>${v.ph.length>1?'<div class="nav"><button data-d="-1" aria-label="السابقة">'+AR(-1)+'</button><button data-d="1" aria-label="التالية">'+AR(1)+'</button></div>':''}`;
  $('lb').showModal(); const s=$('lb').querySelector('.s'); s.children[i].scrollIntoView({behavior:'instant',inline:'center',block:'nearest'}); s.focus();
}
const step=(s,d)=>s.scrollBy({left:-d*(s.id==='strip'?s.firstElementChild.offsetWidth+18:s.clientWidth),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});

// ---------- map
function pinSvg(p,nm){const a=prog(p),y=36-a*.33,c=p.type==='s'?'#0d318b':'#0f5a7e',k='c'+p.id;return `<span class="pin"><svg width="34" height="43" viewBox="0 0 30 38"><defs><clipPath id="${esc(k)}"><path d="M15 2C20 10 27 16 27 24a12 12 0 0 1-24 0C3 16 10 10 15 2Z"/></clipPath></defs><path d="M15 2C20 10 27 16 27 24a12 12 0 0 1-24 0C3 16 10 10 15 2Z" fill="#fff"/><rect x="0" y="${y}" width="30" height="${38-y}" fill="${p.type==='s'?'#0d318b':'#43b6e1'}" clip-path="url(#${esc(k)})"/><path d="M15 2C20 10 27 16 27 24a12 12 0 0 1-24 0C3 16 10 10 15 2Z" fill="none" stroke="${c}" stroke-width="2.6"/></svg>${nm?`<b class="nm">${esc(p.name)}</b>`:''}</span>`}
const grpSvg=n=>`<span class="pin"><svg width="42" height="53" viewBox="0 0 30 38"><path d="M15 2C20 10 27 16 27 24a12 12 0 0 1-24 0C3 16 10 10 15 2Z" fill="#092340" stroke="#fff" stroke-width="1.6"/><text x="15" y="29" text-anchor="middle" fill="#fff" font-size="13" font-weight="700" font-family="inherit">${n}</text></svg></span>`;
async function mapInit(){
  const [rg,ar,rd,fl,hi]=await Promise.all(['regions','around','roads','fill','hi'].map(f=>fetch('map/'+f+'.json').then(r=>r.json())));
  map=L.map('map',{zoomControl:false,scrollWheelZoom:false,minZoom:4,maxZoom:LIVE?15:10.5,zoomSnap:.25,maxBounds:BB,maxBoundsViscosity:1,attributionControl:true});
  map.attributionControl.setPrefix('').addAttribution('Natural Earth, ASTER GDEM (METI, NASA)'); L.control.zoom({position:'bottomleft',zoomInTitle:'تقريب',zoomOutTitle:'تبعيد'}).addTo(map);
  for(const [n,z] of [['land',150],['near',200],['reg',250],['road',260],['town',450]]){map.createPane(n).style.zIndex=z} map.getPane('town').style.pointerEvents='none';
  const land=L.imageOverlay('map/land.jpg',[[14,32],[34.5,59]],{pane:'land'}).addTo(map);
  const out=L.geoJSON(ar,{pane:'reg',interactive:false,style:{color:'#8fa6bb',weight:1,fillColor:'#eceff2',fillOpacity:.35}}).addTo(map);
  const fil=L.geoJSON(fl,{pane:'reg',interactive:false,style:{stroke:false,fillColor:'#fdfeff',fillOpacity:0}}).addTo(map);
  const reg=L.geoJSON(rg,{pane:'reg',interactive:false,style:{color:'#fff',weight:1.6,fillColor:'#fff',fillOpacity:0}}).addTo(map);
  const road=L.geoJSON(rd,{pane:'road',interactive:false,style:f=>({color:f.properties.k==1?'#c96f1c':'#8b6b4a',weight:f.properties.k==1?1.8:1.1,opacity:.75})});
  const rank=r=>L.layerGroup(B.towns.filter(t=>t[3]===r).map(t=>L.marker([t[1],t[2]],{pane:'town',interactive:false,keyboard:false,icon:L.divIcon({className:'',iconSize:[0,0],iconAnchor:[0,8],html:`<span class="town ${r==1?'b':''}" style="${t[4]==='u'?'flex-direction:column-reverse;gap:0;transform:translate(-50%,-14px)':t[4]==='e'?'direction:ltr;transform:translateX(-3px)':'transform:translateX(calc(-100% + 3px))'}">${t[0]}</span>`})}))),t1=rank(1).addTo(map),t2=rank(2);
  pins=L.layerGroup().addTo(map);
  // terrain: one light image for the whole view, plus sharper blocks that load only when zoomed in and only where the map is looking
  let mode=1; const blocks=hi.map(([k,s,w,n,e])=>({b:L.latLngBounds([s,w],[n,e]),l:L.imageOverlay('map/hi/'+k+'.webp',[[s,w],[n,e]],{pane:'land'})}));
  const sharp=()=>{const on=mode==1&&map.getZoom()>=6.6,v=map.getBounds();for(const x of blocks)on&&v.intersects(x.b)?map.addLayer(x.l):map.removeLayer(x.l)};
  // live tiles: NASA relief past the built-in detail, and Sentinel-2 imagery
  const near=LIVE&&L.tileLayer('https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/ASTER_GDEM_Color_Shaded_Relief/default/GoogleMapsCompatible_Level12/{z}/{y}/{x}.jpg',{pane:'near',maxNativeZoom:12,minZoom:9.5,maxZoom:15}),
    sat=LIVE&&L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg',{pane:'near',maxNativeZoom:14,maxZoom:15,attribution:'<a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless</a> by EOX (Contains modified Copernicus Sentinel data 2024)'});
  const lay=n=>{mode=n;for(const k of [1,2,3])$('lay'+k)?.setAttribute('aria-pressed',n==k);const f=n==2?1:0;
    f?land.remove():land.addTo(map);reg.setStyle({color:f?'#8fb0cf':'#fff',fillColor:'#fdfeff',fillOpacity:f});fil.setStyle({fillOpacity:f});out.setStyle(f?{color:'#c3ccd6',fillColor:'#e3e8ed',fillOpacity:1}:{color:'#8fa6bb',fillColor:'#eceff2',fillOpacity:n==3?0:.35});
    if(LIVE){n==1?near.addTo(map):near.remove();n==3?sat.addTo(map):sat.remove();$('map').classList.toggle('sat',n==3)}sharp()};
  if(LIVE){$('lay2').insertAdjacentHTML('afterend','<button id="lay3" aria-pressed="false">قمر صناعي</button>');$('lay3').onclick=()=>lay(3)}
  $('lay1').onclick=()=>lay(1);$('lay2').onclick=()=>lay(2);$('lay0').onclick=()=>{map.closePopup();fit()};
  const zoomed=()=>{const z=map.getZoom();z>=6.6?map.addLayer(t2):map.removeLayer(t2);z>=6?map.addLayer(road):map.removeLayer(road);draw()};
  const floor=()=>map.setMinZoom(map.getBoundsZoom(BB,true)); floor(); fit(); map.on('zoomend',zoomed); map.on('moveend',sharp); lay(1); zoomed();
  const coarse=matchMedia('(pointer:coarse)').matches;
  if(coarse){map.dragging.disable();$('hint').hidden=false;const on=()=>{map.dragging.enable();$('hint').hidden=true};map.on('click',on);map.on('zoomstart',e=>{if(e.originalEvent||map._loaded&&ready)on()});let ready=false;setTimeout(()=>ready=true,800);document.addEventListener('pointerdown',e=>{if(!e.target.closest('.mapbox')){map.dragging.disable();$('hint').hidden=false}})}
  else{map.on('focus click',()=>map.scrollWheelZoom.enable());map.on('mouseout',()=>map.scrollWheelZoom.disable())}
  new ResizeObserver(()=>{map.invalidateSize();floor()}).observe($('map'));
}
const fit=()=>map.fitBounds(L.latLngBounds(P.map(p=>[p.lat,p.lon])).pad(.12),{animate:false});
function draw(){
  if(!map)return; pins.clearLayers(); const z=map.getZoom(),G=[];
  for(const p of [...P].sort((a,b)=>b.lat-a.lat)){const c=map.project([p.lat,p.lon],z),g=G.find(g=>g.c.distanceTo(c)<30);g?(g.m.push(p),g.c=L.point(g.m.reduce((a,x)=>a+map.project([x.lat,x.lon],z).x,0)/g.m.length,g.m.reduce((a,x)=>a+map.project([x.lat,x.lon],z).y,0)/g.m.length)):G.push({c,m:[p]})}
  for(const g of G){
    if(g.m.length>1&&z<map.getMaxZoom()-.01){L.marker(map.unproject(g.c,z),{title:g.m.map(p=>p.name).join('، '),icon:L.divIcon({className:'',iconSize:[42,53],iconAnchor:[21,51],html:grpSvg(g.m.length)})}).on('click',()=>map.fitBounds(L.latLngBounds(g.m.map(p=>[p.lat,p.lon])).pad(.6),{maxZoom:LIVE?12:10.5})).addTo(pins)}
    else for(const p of g.m)L.marker([p.lat,p.lon],{title:p.name,alt:p.name,icon:L.divIcon({className:'',iconSize:[34,43],iconAnchor:[17,41],popupAnchor:[0,-36],html:pinSvg(p,z>=7)})}).bindPopup(`<b>${esc(p.name)}</b>${TY[p.type]} في ${esc(p.gov)}<br>الإنجاز ${r0(prog(p))}%${seg(p)}<button class="btn" data-p="${esc(p.id)}">تفاصيل المشروع</button>`,{autoPanPadding:[24,60]}).addTo(pins)
  }
}
// ---------- render
function render(){merge();head();list();strip();draw();if(open&&$('det').open)detail(open)}
document.addEventListener('click',e=>{
  const t=e.target; if(t.closest('[data-close]')||t.tagName==='DIALOG'){const d=t.closest('dialog');d.close();return}
  const lb=t.closest('[data-lb]');if(lb)return light(lb.dataset.lb,+lb.dataset.i);
  const nx=t.closest('#lb [data-d]');if(nx)return step($('lb').querySelector('.s'),+nx.dataset.d);
  const k=t.closest('#chips button');if(k){F.t=k.dataset.k;list();return}
  const p=t.closest('[data-p]');if(p){go(p.dataset.p);const v=p.dataset.v;if(v)requestAnimationFrame(()=>$(v)?.scrollIntoView({block:'start'}))}
});
$('det').addEventListener('close',()=>{open=null;if(location.hash)history.replaceState(null,'',location.pathname+location.search)});
document.addEventListener('error',e=>{const b=e.target.closest?.('.gal button');if(b)b.hidden=true;else if(e.target.matches?.('.row img,.strip img'))e.target.style.visibility='hidden'},true);
$('q').oninput=e=>{F.q=e.target.value;list()};$('sort').onchange=e=>{F.s=e.target.value;list()};
$('vp').innerHTML=AR(-1);$('vn').innerHTML=AR(1);
$('vn').onclick=()=>step($('strip'),1);$('vp').onclick=()=>step($('strip'),-1);
addEventListener('hashchange',route);
$('lb').addEventListener('keydown',e=>{const d=e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0;if(d){e.preventDefault();step($('lb').querySelector('.s'),d)}});
$('strip').addEventListener('keydown',e=>{const d=e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0;if(d){e.preventDefault();step($('strip'),d)}});

// ---------- start
(async()=>{
  try{B=await(await fetch('data.json')).json()}catch{$('say').textContent='تعذر تحميل البيانات. حدّث الصفحة وحاول مرة أخرى.';return}
  render();route();mapInit().catch(()=>{$('map').innerHTML='<p style="padding:70px 20px">تعذر تحميل الخريطة. مواقع المشاريع متاحة من صفحة كل مشروع.</p>'});
})();
}
