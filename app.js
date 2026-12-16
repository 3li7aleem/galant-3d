'use strict';
const $=s=>document.querySelector(s);
const icons={
 search:'M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 save:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z',
 close:'m6 6 12 12M6 18 18 6',help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.7 2.5Q12 12 12 14M12 17v.2',
 car:'M5 10l1.8-5h10.4l1.8 5m-14 0h14q2 0 2 3v4H3v-4q0-3 2-3M3 16v3h3v-2M21 16v3h-3v-2M6 13.4h2m8 0h2M2 8l3 2M22 8l-3 2',
 engine:'M7 6h9v3h2v2h2V9h2v9h-2v-2h-2v3H9l-3-3H4V9h3zM9 3h5m-2.5 0v3M1 10v5m0-2.5h3',
 wheel:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 6v4m-5 0 3.4 1.5m6.6-1.5-3.4 1.5m-4.9 5 2.1-3m4.5 3-2.1-3',
 seat:'M6 2h3v4H6q-2 0-2-2t2-2Zm2 6c3 0 2 7 5 7h5q3 0 3 3v1H10l-2-2-3-8zM6 21h14',
 rotate:'M7 7C4 8 2 9.5 2 12s4 5 10 5c5.5 0 10-2 10-5s-4-5-10-5M10 4l-3 3 3 3M12 14v6m-3-3h6',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',reset:'M4 5v5h5M4 10a8.5 8.5 0 1 1 1 7',pin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',shrink:'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4',
 cube:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 copy:'M9 8h10q2 0 2 2v9q0 2-2 2H9q-2 0-2-2v-9q0-2 2-2ZM4 16H3V4q0-1 1-1h12v1',
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
 zoom:'M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M7 10.5h7M10.5 7v7',
 folder:'M3 19V5h6l2 3h10v11zM3 11h18',
 tick:'M4 12l5 5L20 6'
};
function icon(k){return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
document.querySelectorAll('button[title]').forEach(el=>el.setAttribute('aria-label',el.title));
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const action=(a,k,title,cl='btnIcon')=>'<button class="'+cl+'" data-action="'+a+'" title="'+title+'" aria-label="'+title+'">'+icon(k)+'</button>';
const sectionNames=['المحرك','نقل الحركة والعفشة','الهيكل والمقصورة','الكهرباء والتكييف'];
const isToyota=!!window.YARIS_ALIASES;
const sheets=window.YarisSheets;
const aliases=window.YARIS_ALIASES||{7:'موتور مكينة',10:'تاكيهات تكايات جوان غطاء بلف',11:'وش سلندر',18:'كراسي المكينة قاعدة ماكينة',20:'بستم بساتم كرنك',26:'فيلتر سيفون زيت',30:'تانكي بنزين طرمبة بترول',33:'رشاشات انجيكتر بوابة ثروتل',35:'مضخة الميه طرمبة الماء',36:'حساس حرارة ثرموستات',38:'راديتر رديتر مروحة تبريد',43:'شكمان عادم',45:'سلف السلف الستار ستارتر المارش مارش بادئ الحركة استارتر',47:'بوجيه بوجيهات بوجي شمعات احتراق كويل',55:'قير فتيس جيربوكس اوتوماتيك',82:'كوبلن كبالن عكوس يسار',83:'كوبلن كبالن عكوس يمين',87:'كاوتش إطار كفر تاير جنط رنج عجلة',92:'مساعد امامي مساعدات يايات',96:'مساعد خلفي مساعدات يايات',99:'تيل فحمات بريك فرامل امامية',101:'تيل فحمات بريك فرامل خلفية',108:'abs مانع انغلاق',109:'abs',110:'طارة دركسيون',116:'باور مضخة سير دينامو',120:'فلتر هوا',122:'دينمو دينامو مولد مولّد شحن الدينامو',123:'غطاء محرك كبوت بونيت',129:'ازاز جام امامي قزاز',142:'شنطه صندوق',152:'باب أمامي ازاز امامى',159:'باب خلفي ازاز خلفى',168:'مراية مرايا جانبية مرآة منظر',198:'اكصدام صدام بمبر امامى',199:'شبكة امامية',200:'اكصدام بمبر صدام خلفى',205:'فانوس امامي كشاف شمعة لايت انوار',206:'فانوس امامي كشاف شمعة لايت انوار',207:'فوج لايت كشافات',210:'فانوس خلفي اسطب ليت',214:'مساحة',216:'عداد طبلون',231:'بطاريه بطارية',250:'ضاغط المكيف تكييف كمبريسر'};
const terms={'BOLT':'مسمار تثبيت','NUT':'صامولة','WASHER':'وردة','GASKET':'جوان','CLIP':'مشبك','GROMMET':'حلقة مطاطية','SCREW':'برغي','BULB':'لمبة','COVER':'غطاء','SOCKET':'قاعدة لمبة','O-RING':'حلقة إحكام','SWITCH':'مفتاح','MOTOR':'محرك كهربائي','SEAL':'مانع تسريب','HOSE':'خرطوم','BEARING':'رولمان بلي','BUSHING':'جلبة','CAP':'غطاء','FUSE':'فيوز','BRACKET':'حامل','SPARK PLUG':'شمعة الإشعال','SPRING':'نابض','PAD SET':'طقم فحمات الفرامل','CLAMP':'قفيز','RELAY':'ريليه','VALVE':'صمام','FILTER':'فلتر','HINGE':'مفصلة','SENSOR':'حساس','BELT':'سير','FAN':'مروحة','RING':'حلقة','PULLEY':'بكرة'};
const normalize=s=>String(s).toLowerCase().replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[أإآ]/g,'ا').replace(/[ًٌٍَُِّْـ]/g,'').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^a-z0-9ء-ي]+/g,' ').trim();
const all=[],pages={},byRow={},mapping=Object.values(PARTS);
const empty=t=>'<p class="empty">'+esc(t)+'</p>';
const matches=(txt,q)=>normalize(q).split(' ').every(w=>txt.includes(w)||(w.startsWith('ال')&&w.length>3&&txt.includes(w.slice(2))));
for(const [i,g] of CATALOG.entries()){
 pages[g.p]=g;g.group=GROUPS[g.p];g.file=Math.floor(i/(isToyota?4:5));g.main=g.title.split(' |')[0];
 g.index=normalize([g.group,g.title,g.code||'',aliases[g.p]||'',g.p].join(' '));
 g.list=g.parts.map(([num,en,pnc,qty,page,dates],j)=>{
  const links=mapping.filter(a=>a.p===g.p&&a.pnc===pnc);
  const short=(isToyota&&({'19100P':'بوجيه · شمعة الإشعال','23221':'طرمبة البنزين','04465':'فحمات الفرامل الأمامية','04495':'تيل الفرامل الخلفي','16361':'مروحة الردياتير','16363':'محرك مروحة التبريد','80960':'موتور الباور الكهربائي','22030':'بوابة الهواء','13516B':'رشاش الزيت','13411':'عمود الكرنك','12101A':'مسمار تصريف الزيت','42611G':'بلف الإطار','58113A':'أرضية السيارة الأمامية'}[pnc]))||terms[en.split(',')[0]];
  const shared=isToyota&&links.length>1?({'42601':'جنط العجلة','86160':'سماعة أمامية'}[pnc]):'';
  const specific=isToyota&&({'15600A':'وصلة فلتر الزيت','47313J':'خرطوم الفرامل الأمامي رقم 2','47313A':'خرطوم الفرامل الأمامي رقم 1'}[pnc]);
  const ar=shared||links[0]?.name||specific||short||g.group;
  const row={num,en,pnc,qty,page,dates,g,ar,id:g.p+'-'+j,key:links[0]?.key};
  const words=isToyota?({'19100P':'البواجي بوجيهات بوجي شمعات احتراق','04465':'تيل سفايف فحمات أمامية','04495':'سفايف فحمات تيل خلفية'}[pnc]||''):'';
  row.words=normalize(words);
  row.index=normalize([words,num,num.replaceAll('-',''),en,pnc,page,ar,...links.map(a=>a.name),/\bLH\b/.test(en)?'يسار شمال أيسر':/\bRH\b/.test(en)?'يمين أيمن':'',g.index].join(' '));
  byRow[row.id]=row;all.push(row);return row
 });
}
function ranked(q){
 const n=normalize(q),code=n.replaceAll(' ','');
 function rank(r){
   if(r.num.replaceAll('-','').toLowerCase()===code)return 0;
   if(r.pnc.toLowerCase()===code)return 1;
   if(r.num.replaceAll('-','').toLowerCase().startsWith(code)||r.pnc.toLowerCase().startsWith(code))return 2;
   if(r.words&&matches(r.words,q))return 3;
   if(normalize(r.ar)===n&&(r.key||r.ar!==r.g.group))return 3;
   if(r.key&&matches(normalize(r.ar),q))return 4;
   if(r.key)return 5;
   if(r.en.includes('ASSY')||r.en.includes('KIT'))return 6;
   return 7
 }
 return all.filter(r=>matches(r.index,n)||r.num.replaceAll('-','').toLowerCase().includes(code)||r.pnc.toLowerCase().includes(code)).map(r=>[r,rank(r)]).sort((a,b)=>a[1]-b[1]).map(a=>a[0])
}
const panel=$('#details'),modal=$('#modal'),input=$('#query'),results=$('#results');
let selected,linked,view='v',figure=null,stored=[],toastTimer,focusIndex=-1,viewer,searchMatches=[],fallbackMode=false;
const localKey=isToyota?'yaris.bookmarks.v1':'galant.bookmarks.v1';
try{stored=JSON.parse(localStorage.getItem(localKey)||'[]').filter(id=>byRow[id])}catch{}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300)}
function count(){const el=$('#count');el.textContent=stored.length;el.hidden=!stored.length}
function toggleSave(){
 let id=selected.id,has=stored.includes(id);
 stored=has?stored.filter(k=>k!==id):[id,...stored];
 try{localStorage.setItem(localKey,JSON.stringify(stored));toast(has?'تمت إزالة القطعة من المحفوظات':'تم حفظ القطعة على هذا الجهاز')}catch{toast('التخزين غير متاح، الحفظ لهذه الجلسة فقط')}
 count();const b=$('[data-action="save"]');b.classList.toggle('saved',!has);b.setAttribute('aria-pressed',String(!has));b.title=b.ariaLabel=has?'حفظ القطعة':'إزالة من المحفوظات'
}
async function copy(t){
 try{await navigator.clipboard.writeText(t);toast('تم نسخ '+t)}
 catch{
   let field=document.createElement('textarea');field.value=t;field.style.position='fixed';field.style.top='0';document.body.append(field);field.select();
   let ok=false;try{ok=document.execCommand('copy')}catch{}field.remove();if(ok)toast('تم نسخ '+t);else prompt('انسخ رقم القطعة',t)
 }
}
function row(r,compact=false){
 return '<button class="row'+(selected?.id===r.id?' isCurrent':'')+'" data-row="'+r.id+'"><div><strong '+(compact?'dir="ltr"':'')+'>'+esc(compact?r.en:r.ar)+'</strong><small>'+(compact?'الكمية '+r.qty+' · ':'')+'<bdi>PNC '+r.pnc+'</bdi> · ص '+r.page+(!compact?' · <bdi>'+esc(r.en)+'</bdi>':'')+'</small></div><b class="code">'+r.num+'</b></button>'
}
function groupRow(g){
 return '<button class="row" data-group="'+g.p+'"><div><strong>'+esc(g.group)+'</strong><small dir="ltr">'+esc(g.title)+'</small></div><span class="page">ص '+g.p+'</span></button>'
}
function showDialog(title,body,cls=''){
 modal.className=cls;$('#modalBody').innerHTML='<div class="dialogHead"><h2 id="modalTitle">'+esc(title)+'</h2>'+action('close','close','إغلاق')+'</div>'+body;
 if(!modal.open)modal.showModal();
}
function hideResults(){results.hidden=true;input.setAttribute('aria-expanded','false');focusIndex=-1}
function clearSearch(){input.value='';$('#clearSearch').hidden=true;hideResults()}
function showResults(){
 let q=input.value.trim();$('#clearSearch').hidden=!q;focusIndex=-1;
 if(!normalize(q)){hideResults();return}
 searchMatches=ranked(q);
 let groups=CATALOG.filter(g=>matches(g.index,q)||g.notes.some(n=>matches(normalize(n),q))||g.na.some(c=>normalize(c)===normalize(q)));
 const max=55,sub=searchMatches.slice(0,max);
 results.innerHTML=(sub.length?'<h3>'+searchMatches.length+' نتيجة للقطع</h3>'+sub.map(r=>row(r)).join(''):'')+
  (searchMatches.length>max?'<button class="block btnLight" data-action="allResults">عرض كل النتائج</button>':'')+
  (groups.length?'<h3>المخططات والملاحظات</h3>'+groups.slice(0,10).map(groupRow).join(''):'')+
  (!sub.length&&!groups.length?empty('لا توجد نتائج. جرّب رقم القطعة أو اسمًا أقصر.'):'');
 results.scrollTop=0;results.hidden=false;input.setAttribute('aria-expanded','true')
}
input.addEventListener('input',showResults);input.addEventListener('focus',showResults);
input.addEventListener('keydown',e=>{
 if(e.key==='Escape'){hideResults();input.blur();return}
 if(!['ArrowUp','ArrowDown'].includes(e.key))return;
 let rows=results.querySelectorAll('button');if(!rows.length)return;
 e.preventDefault();rows[focusIndex]?.classList.remove('focus');focusIndex=(focusIndex+(e.key==='ArrowUp'?-1:1)+rows.length)%rows.length;
 rows[focusIndex].classList.add('focus');rows[focusIndex].scrollIntoView({block:'nearest'})
});
$('#searchForm').onsubmit=e=>{e.preventDefault();results.querySelectorAll('button')[Math.max(0,focusIndex)]?.click()};
$('#clearSearch').onclick=()=>{clearSearch();input.focus()};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#searchForm'))hideResults()});
let lastBrowse=0,browseQ='';
function browse(section=0,query=''){
 lastBrowse=section;browseQ=query;
 showDialog('فهرس الكتالوج','<div class="scroll"><input id="catalogFilter" class="filterInput" placeholder="ابحث في '+CATALOG.length+' مجموعة بالاسم أو رقم الصفحة" aria-label="تصفية المخططات"><div class="filters">'+['الكل',...sectionNames].map((s,i)=>'<button data-section="'+i+'" aria-pressed="'+(i===section)+'">'+s+'</button>').join('')+'</div><div id="browseList"></div></div>','browse');
 const f=$('#catalogFilter');f.value=query;
 function update(){
   browseQ=f.value;
   let filtered=CATALOG.filter(g=>(!lastBrowse||g.section===lastBrowse-1)&&(matches(g.index,browseQ)||g.list.some(r=>matches(r.index,browseQ))));
   $('#browseList').innerHTML='<p class="fine">'+filtered.length+' مخططًا · '+new Set(filtered.flatMap(g=>g.list.map(r=>r.num))).size.toLocaleString('en')+' رقم قطعة مختلف</p>'+filtered.map(groupRow).join('')+(filtered.length?'':empty('لا توجد مخططات مطابقة'))
 }
 f.oninput=update;$('.filters').onclick=e=>{const k=e.target.closest('[data-section]');if(!k)return;lastBrowse=+k.dataset.section;document.querySelectorAll('[data-section]').forEach(b=>b.setAttribute('aria-pressed',b===k));update()};update()
}
function help(){
 if(isToyota){
   showDialog('دليل استخدام يارس','<div class="scroll helptext"><h3>يارس سيدان · <bdi>NCP150L-CEPRKV</bdi></h3><p>نسخة الخليج، أكتوبر 2014. محرك 1NZ-FE سعة 1.5 لتر وناقل أوتوماتيكي بأربع سرعات. يمين ويسار بحسب جلوس السائق.</p><h3>كيف تجد القطعة؟</h3><p>اختر «أمام» أو «خلف» لاستكشاف صورتين توضيحيتين للسيارة. اضغط على الجزء نفسه أو على علامة فوقه. اسحب لتدوير المجسّم ثلاثي الأبعاد. قرّب بإصبعين أو بعجلة الماوس. يمكنك استخدام مفاتيح الأسهم وHome.</p><h3>مرجع الأرقام</h3><p>جداول كتالوج تويوتا رقم 149330 من PartSouq. يضم 126 مجموعة من النسخة المرفقة. الصور الواقعية مولّدة للتوضيح، ومجسّم السيارة ومجموعاتها الميكانيكية تقريبية. بعض التجهيزات الظاهرة في الصور لا تحمل رقمًا في هذه الفئة. اعتمد على رقم OEM في الجدول وطابق التجهيز ورقم الشاسيه قبل الشراء.</p><p>إذا تعددت الأرقام أو تواريخ الإنتاج لنفس الرمز ستجدها تحت تفاصيل القطعة. يمكنك البحث برقم تويوتا مع الشرطة أو بدونها.</p>'+(sheets&&!sheets.ready()?sheets.button:'')+'<a href="https://github.com/3li7aleem/galant-3d" target="_blank" rel="noopener">ملفات المشروع على GitHub</a></div>');
   return
 }
 showDialog('دليل الاستخدام','<div class="scroll helptext"><h3>جالانت ES الخليجية · DJ1A</h3><p>إنتاج ديسمبر 2009، محرك 2400 سم³ وناقل أوتوماتيكي. الجهة اليسرى واليمنى بحسب اتجاه جلوس السائق.</p><h3>اختيار القطع</h3><p>اسحب السيارة للتدوير واضغط على الجسم نفسه أو على العلامات. استخدم عجلة الماوس أو إصبعين للتقريب. للتحريك اضغط Shift واسحب. تقدر تستخدم مفاتيح الاتجاهات مع + و − وزر Home.</p><h3>كيف تقرأ الرقم؟</h3><p>انسخ رقم القطعة من خانة OEM. رمز PNC يحدد موضعها في المخطط فقط. اضغط على رقم محدد في الرسم لعرض أرقامه، أو استخدم قائمة المخطط لأي رمز آخر. لو ظهر أكثر من رقم، طابق الفئة والتجهيز ورقم الشاسيه قبل الشراء.</p><h3>المصدر</h3><p>جداول ومخططات كتالوج PartSouq ‏MMC202408، إصدار جالانت المرفق من 253 صفحة. المجسّم ومواقع الأجزاء والصور الملونة تقريبية. يُرجع إلى المخطط الأصلي لتأكيد الموضع. هذا دليل مستقل.</p><a href="https://github.com/3li7aleem/galant-3d" target="_blank" rel="noopener">ملفات المشروع على GitHub</a></div>')
}
window.PLATES={};const pending={};
function plate(g,suffix,el,after){
 const key=String(g.p)+(g.view?suffix:'');
 if(sheets&&sheets.ready()&&!PLATES[key])PLATES[key]=sheets.load(g.p);
 el.alt=isToyota?'رسم مجموعة '+g.group:suffix?'صورة توضيحية لمجموعة '+g.group:'مخطط '+g.group;
 const show=()=>{if(el.isConnected){el.onload=after||null;el.src=PLATES[key]}};
 if(PLATES[key])return show();
 if(!pending[g.file])pending[g.file]=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='data/images-'+g.file+'.js';script.onload=resolve;script.onerror=reject;
   document.head.append(script)
 });
 pending[g.file].then(show).catch(()=>{delete pending[g.file];if(el.isConnected)el.alt='تعذّر تحميل الرسم. افتح المخطط للمحاولة مجددًا.'})
}
const tabLine=(g,which,loc)=>isToyota?'<span class="plateLabel">'+(g.original?'رسم الكتالوج':'صورة توضيحية')+' · '+g.code+'</span>':'<div class="tabLine">'+(g.view?'<button data-picture="v" data-loc="'+loc+'" class="'+(which?'on':'')+'">صورة توضيحية</button>':'')+'<button data-picture="" data-loc="'+loc+'" class="'+(which?'':'on')+'">المخطط الأصلي</button></div>';
function setPicture(){
 let g=selected.g;if(!g.view)view='';
 let el=$('.preview');el.classList.toggle('original',!view);
 if(sheets&&!sheets.ready()){
   el.classList.add('locked');
   const key=linked?.key||selected.key,crop=YarisPhotos.detail(key);
   el.innerHTML=(crop?'<button class="inspect" data-action="inspect" title="تكبير موضع القطعة">'+crop+'<span class="mag">'+icon('zoom')+'</span></button>':'')+sheets.button;
   return
 }
 el.classList.remove('locked');
 el.innerHTML='<button class="art" data-action="zoomPreview" title="فتح الصورة والقائمة"><img alt=""><span class="mag">'+icon('zoom')+'</span></button>'+tabLine(g,view,'panel');
 plate(g,view,el.querySelector('img'))
}
function renderDetails(r,key){
 selected=r;linked=key&&PARTS[key]?.p===r.g.p?PARTS[key]:null;
 const g=r.g,info=linked||PARTS[r.key],name=linked?.name||r.ar;
 let others=g.list.filter(a=>a.id!==r.id),same=others.filter(a=>a.pnc===r.pnc),related=others.filter(a=>a.pnc!==r.pnc);
 const opposite=r.pnc.replace(/[LR]$/,m=>m==='L'?'R':'L');
 const frontHoses=isToyota&&r.missing&&key?.startsWith('brakeLineF');
 const rank=a=>frontHoses&&['47313A','47313J'].includes(a.pnc)?-1:a.pnc===opposite?0:a.key?1:a.en.includes('ASSY')?2:a.en.includes('KIT')?3:4;
 related.sort((a,b)=>rank(a)-rank(b));
 let fromGroup=CATALOG.filter(o=>o.p!==g.p&&o.main===g.main&&o.section===g.section).map(o=>o.p);
 let links=[...new Set([...(info?.also||[]),...fromGroup])];
 let warn=isToyota?'':g.p===80?'يوجد اختلاف بين نسختين في بند مصباح عصا الجير. راجع ملاحظة المخطط.':[208,209,249,253].includes(g.p)?'هذا المخطط مخصص لفئة أخرى في الكتالوج. تحقق من توافقه مع الفئة الخليجية.':'';
 const saved=stored.includes(r.id);
 panel.innerHTML='<div class="panelTop"><span class="kick">'+icon('cube')+' تفاصيل القطعة</span><button class="page" data-action="drawing">ص '+r.page+'</button></div>'+
 '<div class="summary"><div class="titleRow"><div><h2 aria-live="polite">'+esc(name)+'</h2><p dir="ltr">'+esc(r.en)+'</p></div>'+
 (r.missing?'':'<button class="btnIcon '+(saved?'saved':'')+'" data-action="save" aria-pressed="'+saved+'" title="'+(saved?'إزالة من المحفوظات':'حفظ القطعة')+'">'+icon('save')+'</button>')+'</div>'+
 '<figure class="preview"></figure>'+
 (r.missing?'<div class="notice">'+(frontHoses?'يميّز الجدول بين الخرطوم رقم 1 ورقم 2 من دون تحديد اليمين واليسار. راجع الرقمين أدناه.':'لم يرد رقم مستقل لهذا الجزء في جدول هذه الفئة. '+(g.list.length?'يمكنك مراجعة القطع المتاحة في المجموعة أدناه.':'المجموعة مذكورة في الفهرس من دون أرقام قطع.'))+'</div>':'<div class="partNumber"><div class="spread"><div><label>رقم القطعة <bdi>OEM</bdi></label><strong id="oem">'+r.num+'</strong></div>'+action('copy','copy','نسخ رقم القطعة','btnIcon copy')+'</div>'+
 '<div class="infoStrip"><span>رمز الرسم <b dir="ltr">'+r.pnc+'</b></span><span>الكمية <b>'+r.qty+'</b></span></div>'+(r.dates&&r.dates!=='—'?'<span class="term">فترة الإنتاج <bdi>'+esc(r.dates.replace('»','–'))+'</bdi></span>':'')+'</div>')+
 '<button class="diagramName" data-action="drawing"><span>'+esc(g.group)+'</span>'+icon('book')+'</button>'+
 '<span class="variant" dir="ltr">'+(g.code?g.code+' · ':'')+esc(g.title)+'</span></div>'+
 (warn?'<div class="warning">'+warn+'</div>':'')+
 (same.length?'<div class="relHead"><h3>'+(same.every(a=>a.num===r.num)?'بنود أخرى بنفس الرقم':'أرقام أخرى لنفس رمز الرسم')+'</h3></div>'+same.map(a=>row(a,true)).join('')+'<p class="fine">طابق التجهيز قبل اختيار الرقم.</p>':'')+
 '<div class="relHead"><h3>قطع نفس المخطط</h3><button class="smallLink" data-action="drawing">عرض الكل ('+g.list.length+')</button></div>'+
 related.slice(0,4).map(a=>row(a,true)).join('')+
 (!related.length?'<button class="btnLight block" data-action="drawing">'+icon('book')+'فتح المخطط</button>':'')+
 (links.length?'<div class="relHead"><h3>مخططات مرتبطة</h3></div>'+links.map(p=>groupRow(pages[p])).join(''):'')+
 '<button class="btnLight block" data-action="browse">'+icon('grid')+'تصفّح الفهرس الكامل</button>'+
 '<p class="fine">المجسّم والصور الملونة للتوضيح. طابق رقم القطعة مع رقم الشاسيه وتجهيز السيارة قبل الشراء.</p>';
 setPicture();panel.scrollTop=0;
 $('.stageFooter').dataset.caption=name+'  ·  '+(r.num||'غير مدرج');
 if(location.hash!=='#'+r.id)try{history.replaceState(null,'','#'+r.id)}catch{}
}
function onPart(key){
 let part=PARTS[key];if(!part)return;
 let g=pages[part.p],r=g.list.find(a=>a.pnc===part.pnc);
 if(!r&&isToyota&&!part.pnc)r={id:'part-'+key,missing:true,key,g,num:'',pnc:'',en:g.title,ar:part.name,page:g.p};
 if(!r)return;
 view='v';renderDetails(r,key)
}
function choose(r){
 if(!r)return;const old=selected;
 if(modal.open)modal.close();clearSearch();
 let key=r.key||mapping.find(a=>a.pnc&&a.p===r.g.p&&/\bRH\b/.test(r.en)&&a.key.endsWith('R'))?.key||mapping.find(a=>a.pnc&&a.p===r.g.p)?.key;
 if(!r.key&&old?.g===r.g&&viewer.active()&&PARTS[viewer.active()].p===r.g.p)key=viewer.active();
 if(key!==viewer.active())viewer.showPart(key);
 view='v';renderDetails(r,r.key);
 if(matchMedia('(max-width:820px)').matches)window.scrollTo({top:0,behavior:'instant'});
}
function displayNotes(g){
 let lines=[];
 if(g.na.length)lines.push('<p>رموز لا تنطبق بحسب الجدول</p><p dir="ltr">'+g.na.map(esc).join(' · ')+'</p>');
 if(g.refs.length)lines.push('<p>إحالات لمجموعات أخرى</p><p dir="ltr">'+g.refs.map(esc).join(' · ')+'</p>');
 if(g.notes.length)lines.push('<p>ملاحظات الكتالوج والبدائل المذكورة على الصفحة</p><p dir="ltr">'+g.notes.map(esc).join('<br>')+'</p>');
 return lines.length?'<details><summary>ملاحظات وإحالات الكتالوج</summary>'+lines.join('')+'</details>':''
}
function diagram(g,picture=''){
 const back=modal.open&&modal.classList.contains('browse');
 if(modal.classList.contains('drawing')&&figure)figure.back=figure.back||back;
 figure={g,picture:g.view?picture:'',zoom:1,back};
 showDialog(g.group+'  ·  ص '+g.p,
 '<div class="figurePane"><div class="platePane"><div class="plateNav"><div id="switch"></div><div class="zoomControls">'+action('smaller','minus','تصغير الرسم')+action('fit','reset','إعادة ضبط الرسم')+action('larger','plus','تكبير الرسم')+'</div></div>'+
 '<div id="paperScroll"><div id="paper"></div></div><p class="fine" id="paperTip"></p></div>'+
 '<div class="figureRows"><div class="spread"><h3>قائمة القطع ('+g.list.length+')</h3><button class="smallLink" data-action="returnIndex">'+icon('grid')+'الفهرس</button></div><span class="variant" dir="ltr">'+esc(g.title)+'</span>'+
 '<input class="filterInput" id="filterPNC" placeholder="رقم القطعة أو رمز الرسم أو الاسم" aria-label="بحث في المخطط"><div id="drawingList"></div></div></div>','drawing');
 $('#filterPNC').oninput=()=>drawList();
 drawList();drawPaper()
}
function drawList(exact=''){
 const g=figure.g,q=$('#filterPNC').value;
 let set=g.list.filter(r=>exact?(isToyota?r.num:r.pnc)===exact:matches(r.index,q));
 if(!q&&selected?.g===g)set.sort((a,b)=>Number(b===selected)-Number(a===selected));
 let label=!g.list.length?'هذه الصفحة مرجع رسومي ولا تحتوي على أرقام قطع سارية.':'لا توجد قطعة مطابقة هنا.';
 $('#drawingList').innerHTML=(q?'<button class="smallLink block" data-action="allDrawing">إظهار كل قطع المخطط</button>':'')+(set.map(r=>row(r,true)).join('')||empty(label))+displayNotes(g);
 $('#drawingList').scrollTop=0;
 document.querySelectorAll('.spot').forEach(b=>b.classList.toggle('checked',(b.dataset.num||b.dataset.pnc)===(exact||q.toUpperCase()|| (selected?.g===g?(isToyota?selected.num:selected.pnc):''))))
}
function sizePaper(){
 if(!figure||!$('#paperScroll'))return;
 const viewport=$('#paperScroll'),paper=$('#paper'),img=paper.querySelector('img');
 if(!img)return;
 const aspect=img.naturalWidth?img.naturalWidth/img.naturalHeight:.78;
 let w=Math.min(viewport.clientWidth,viewport.clientHeight*aspect);
 paper.style.width=Math.max(1,w*figure.zoom)+'px'
}
function drawPaper(){
 let {g,picture}=figure;const paper=$('#paper');
 $('#switch').innerHTML=tabLine(g,picture,'modal');
 if(sheets&&!sheets.ready()){
   paper.style.width='100%';paper.innerHTML='<div class="localSheet">'+icon('book')+sheets.button+'</div>';
   $('.zoomControls').hidden=true;$('#paperTip').textContent='كل أرقام المجموعة متاحة في القائمة.';return
 }
 $('.zoomControls').hidden=false;
 if(isToyota){
    const spots=g.spots||[];
    paper.innerHTML='<img alt="">'+spots.map(([num,x,y,w,h])=>'<button class="spot '+(selected?.num===num?'checked':'')+'" data-num="'+num+'" title="'+num+'" aria-label="رقم القطعة '+num+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></button>').join('');
    $('#paperTip').textContent=spots.length?'اضغط على رقم محدد لعرضه بالقائمة. مرجع الأرقام هو الجدول.':'راجع أرقام القطع من قائمة المجموعة.';
    plate(g,'',paper.querySelector('img'),sizePaper);sizePaper();return
 }
 let labels=Object.entries(g.labels||{});
 paper.innerHTML='<img alt="">'+(picture?'':labels.map(([code,[x,y,w,h]])=>'<button class="spot '+(selected?.g===g&&code===selected.pnc?'checked':'')+'" data-pnc="'+code+'" title="'+code+'" aria-label="رمز '+code+'" style="left:'+(x-.48)+'%;top:'+(y-.24)+'%;width:'+(w+.96)+'%;height:'+(h+.48)+'%"></button>').join(''));
 $('#paperTip').textContent=picture?'صورة توضيحية للمجموعة. افتح المخطط الأصلي لمراجعة الرموز.':labels.length?'اضغط على أي رمز محدد بالأحمر لإظهار أرقامه في القائمة.':'راجع الرموز من قائمة المخطط.';
 plate(g,picture,paper.querySelector('img'),sizePaper);sizePaper();
}
window.addEventListener('resize',()=>{if(modal.open)sizePaper()});
function expand(){
 const on=document.body.classList.toggle('expanded');$('#expand').innerHTML=icon(on?'shrink':'expand');$('#expand').title=$('#expand').ariaLabel=on?'الرجوع لتفاصيل القطعة':'توسيع العرض';
 if(on)window.scrollTo(0,0)
}
function run(cmd){
 if(['plus','minus','pins','reset'].includes(cmd))return viewer.act(cmd);
 switch(cmd){
  case 'expand':expand();break;
  case 'browse':browse();break;
  case 'help':help();break;
  case 'close':modal.close();break;
  case 'save':toggleSave();break;
  case 'saved':showDialog('القطع المحفوظة','<div class="scroll">'+(stored.length?stored.map(id=>row(byRow[id])).join(''):empty('اضغط على علامة الحفظ بجانب اسم القطعة لتجدها هنا.'))+'</div>');break;
  case 'copy':if(selected.num)copy(selected.num);break;
  case 'inspect':showDialog(linked?.name||selected.ar,'<div class="closeup">'+YarisPhotos.detail(linked?.key||selected.key)+'</div><p class="cropNote">لقطة توضيحية من عرض السيارة</p>');break;
  case 'loadSheets':sheets?.open();break;
  case 'drawing':diagram(selected.g);break;
  case 'zoomPreview':diagram(selected.g,view);break;
  case 'returnIndex':browse(lastBrowse,browseQ);break;
  case 'allResults':hideResults();showDialog('نتائج البحث ('+searchMatches.length+')','<div class="scroll">'+searchMatches.map(r=>row(r)).join('')+'</div>');break;
  case 'allDrawing':$('#filterPNC').value='';drawList();break;
  case 'larger':case 'smaller':case 'fit':{
    const box=$('#paperScroll'),x=(box.scrollLeft+box.clientWidth/2)/box.scrollWidth,y=(box.scrollTop+box.clientHeight/2)/box.scrollHeight;
    figure.zoom=cmd==='fit'?1:Math.min(5,Math.max(1,figure.zoom*(cmd==='larger'?1.45:1/1.45)));
    sizePaper();box.scrollLeft=x*box.scrollWidth-box.clientWidth/2;box.scrollTop=y*box.scrollHeight-box.clientHeight/2;break
  }
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.mode)viewer.use(d.mode);
 if(d.action)run(d.action);
 if(d.row)choose(byRow[d.row]);
 if(d.group){clearSearch();diagram(pages[d.group])}
 if(d.picture!==undefined){if(d.loc==='panel'){view=d.picture;setPicture()}else{figure.picture=d.picture;figure.zoom=1;drawPaper();drawList()}}
 if(d.num){$('#filterPNC').value=d.num;drawList(d.num)}
 if(d.pnc){$('#filterPNC').value=d.pnc;drawList(d.pnc)}
});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.addEventListener('close',()=>{figure=null;$('#modalBody').innerHTML=''});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open&&document.body.classList.contains('expanded'))expand();
 if(!modal.open&&e.key==='/'&&!e.target.matches('input')){e.preventDefault();input.focus()}
});
if(matchMedia('(max-width:590px)').matches)input.placeholder='اسم القطعة أو رقمها';
document.addEventListener('sheetsReady',()=>{
 if(modal.open&&!figure)modal.close();
 setPicture();if(figure)drawPaper();toast('تم فتح الرسومات على هذا الجهاز');
});
document.addEventListener('sheetsFailed',e=>alert(e.detail));
function openHash(){
 const id=location.hash.slice(1),r=byRow[id],key=id.slice(5);
 if(r)choose(r);
 else if(isToyota&&id.startsWith('part-')&&Object.hasOwn(PARTS,key)){viewer.showPart(key);onPart(key)}
 else if(!selected)onPart('lampL');
}
count();viewer=GalantViewer(onPart);openHash();
window.addEventListener('hashchange',openHash);
