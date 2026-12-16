/* Run with Node 18+. Optionally pass the path of the original PDF to check all local slices. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
global.window=global;
for(const name of ['model','render','yaris/data/catalog','yaris/edition','yaris/parts','yaris/body','yaris/studio'])require(path.join(root,name+'.js'));
for(const name of ['app','viewer','yaris/sheets'])new vm.Script(fs.readFileSync(path.join(root,name+'.js'),'utf8'));
const pdf=process.argv[2]&&fs.readFileSync(process.argv[2]);
if(pdf)assert.equal(crypto.createHash('sha256').update(pdf).digest('hex'),YarisEdition.hash);
const groups=Object.fromEntries(CATALOG.map(g=>[g.p,g]));
const rows=CATALOG.flatMap(g=>g.parts);
assert.equal(CATALOG.length,126);
assert.equal(rows.length,2171);
assert.equal(new Set(rows.map(r=>r[0])).size,1864);
assert.equal(groups[156].parts.length,0);
let labels=0;
for(const g of CATALOG){
 assert(GROUPS[g.p]&&g.section>=0);
 const [pos,len]=YarisEdition.offsets[g.p];
 assert(pos>0&&pos+len<YarisEdition.size);
 if(pdf){
   assert.equal(pdf.readUInt16BE(pos),0xffd8);assert.equal(pdf.readUInt16BE(pos+len-2),0xffd9)
 }
 for(const [num,name,pnc,qty,p,dates] of g.parts){
   assert(/^[A-Z0-9]{5}-[A-Z0-9]{5}(-[A-Z0-9]{2})?$/.test(num));
   assert(pnc&&name&&qty&&dates&&p>=g.p&&p<=g.end);
 }
 for(const [num,x,y,w,h] of g.spots){
    assert(g.parts.some(r=>r[0]===num));assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=100.01&&y+h<=100.01);labels++
 }
}
const keys=new Set(),visible=new Set();
for(const [name,cam] of Object.entries(Galant3D.presets)){
 const m=buildGalant(name,true);
 assert(m.v.every(Number.isFinite));
 assert(m.names.length<256);
 for(let k of m.names.slice(1)){
   const q=PARTS[k];assert(q,k);keys.add(k);
   assert(groups[q.p],k);q.also.forEach(n=>assert(groups[n],k));
   if(q.pnc!=null)assert(groups[q.p].parts.some(r=>r[2]===q.pnc),k)
 }
 if(name==='exterior')for(const [k] of [...YarisPhotos.front,...YarisPhotos.back])assert(m.ids[k],k);
 for(const [yaw,e] of [[0,cam.e],[1.57,.29],[Math.PI,.43],[-1.57,-.2],[.5,1.05],[-cam.a,1.47]]){
   const f=Galant3D.render(m,{...cam,a:cam.a+yaw,e},Galant3D.newFrame(640,400));
   for(const id of new Set(f.pick))if(id)visible.add(m.names[id]);
   if(!yaw){
      const key={exterior:'doorFL',engine:'alternator',chassis:'brakeFL',cabin:'steering'}[name],i=f.pick.indexOf(m.ids[key]);
      assert(i>=0,key);assert.equal(f.hit(i%f.w,Math.floor(i/f.w)),key);
   }
 }
}
assert.equal(keys.size,139);
assert.deepEqual(visible,keys);
assert.equal(keys.size,Object.keys(PARTS).length);
assert.equal(Object.values(PARTS).filter(q=>q.pnc).length,123);
assert.equal(PARTS.brakeLineFL.pnc,null);
assert.equal(PARTS.brakeLineFR.pnc,null);
for(let [key,num] of Object.entries({doorFL:'67002-0D160',lampL:'81150-0D841',lampR:'81110-0D841',tailL:'81560-0D550',starter:'28100-21021',alternator:'27060-0M090',filter:'90915-10009'})){
 const q=PARTS[key];assert.equal(groups[q.p].parts.find(r=>r[2]===q.pnc)[0],num);
}
assert.equal(PARTS.fogL.pnc,null);
assert.equal(PARTS.axleL.pnc,null);
const src=fs.readFileSync(path.join(root,'app.js'),'utf8');
// Exercise the actual detail panel for every selectable mesh, including regions
// that deliberately have no matching part in this edition.
const elements={};
const document={querySelector:s=>elements[s]??=({
 dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){}
}),querySelectorAll:()=>[],addEventListener(){}};
const context={window:{YARIS_ALIASES,YarisSheets:{ready:()=>false,button:'local PDF'},addEventListener(){}},
 PARTS,GROUPS,CATALOG,YarisPhotos,document,matchMedia:()=>({matches:false}),
 GalantViewer:()=>({}),location:{hash:''},history:{replaceState(a,b,hash){context.location.hash=hash}}};
vm.runInNewContext(src,context);
for(const [name,q] of Object.entries(PARTS)){
 context.onPart(name);
 const html=elements['#details'].innerHTML;
 assert(html.includes(q.name),name);
 if(q.pnc){
   const r=groups[q.p].list.find(row=>row.pnc===q.pnc);
   assert(html.includes('id="oem">'+r.num+'<'),name);
   assert.equal(context.location.hash,'#'+r.id);
 }else{
   assert(html.includes('class="notice"')&&!html.includes('id="oem"'),name);
   assert.equal(context.location.hash,'#part-'+name);
 }
}
for(const [query,expected] of Object.entries({'سلف':'28100-21021','الدينامو':'27060-0M090','فلتر الزيت':'90915-10009','بواجي':'90919-01176','27060-0M090':'27060-0M090','٢٧٠٦٠٠M٠٩٠':'27060-0M090','811500d841':'81150-0D841','فلتر الهواء':'17801-0Y040'})){
 assert.equal(context.ranked(query)[0]?.num,expected,query);
}
console.log('Yaris OK',{groups:CATALOG.length,rows:rows.length,labels,regions:keys.size,visible:visible.size,notSampled:[...keys].filter(k=>!visible.has(k)),localPdf:!!pdf});
