// Run with Node.js 18 or later. No third-party libraries are needed.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const base=path.resolve(__dirname,'..');
global.window=global;
for(const file of ['data/catalog.js','parts.js','model.js','render.js','viewer.js','app.js']){
 const p=path.join(base,file);
 new vm.Script(fs.readFileSync(p,'utf8'),{filename:p});
 if(!['app.js','viewer.js'].includes(file))require(p)
}
const pages=new Map(CATALOG.map(g=>[g.p,g]));
const rows=CATALOG.flatMap(g=>g.parts);
assert.equal(CATALOG.length,195);
assert.equal(rows.length,2642);
assert.equal(new Set(rows.map(r=>r[0])).size,2093);
assert.equal(CATALOG.reduce((n,g)=>n+g.na.length,0),222);
assert.equal(CATALOG.reduce((n,g)=>n+g.refs.length,0),123);
let n=0,images=0;
for(let [i,g] of CATALOG.entries()){
 if(i%5===0){global.PLATES={};require(path.join(base,'data/images-'+(i/5)+'.js'))}
 assert(GROUPS[g.p],g.title);
 for(let suffix of (g.view?['','v']:[''])){
  let jpg=Buffer.from(PLATES[g.p+suffix].split(',')[1],'base64');
  assert.equal(jpg.readUInt16BE(),0xffd8);assert.equal(jpg.readUInt16BE(jpg.length-2),0xffd9);images++
 }
 for(let [id,rect] of Object.entries(g.labels||{})){
  assert(g.parts.some(r=>r[2]===id),'Unmapped PNC '+id);
  assert(rect.every(c=>c>=0&&c<=100));n++
 }
 for(let [oem,name,pnc,qty,page] of g.parts){
  assert(/^[A-Z0-9]+$/.test(oem));
  assert(pnc&&pnc!=='—'&&name!=='standard'&&name!=='Part does not apply');
  assert(page>=g.p&&page<=g.end)
 }
}
assert.equal(images,389);
const seen=new Set();
for(const [name,cam] of Object.entries(Galant3D.presets)){
 const m=buildGalant(name);
 assert(m.v.every(Number.isFinite));assert(m.names.length<256);
 m.names.slice(1).forEach(k=>{
  let q=PARTS[k];seen.add(k);assert(q,'Missing mapping '+k);
  assert(pages.get(q.p)?.parts.some(r=>r[2]===q.pnc),'Bad PNC for '+k);
  q.also.forEach(p=>assert(pages.has(p),'Missing related diagram '+p));
 });
 for(let angle of [0,Math.PI]){
  const f=Galant3D.render(m,{...cam,a:cam.a+angle},Galant3D.newFrame(600,360));
  assert(f.pick.filter(x=>x>0).length>10000);
  assert(f.pick.every(x=>x<m.names.length));
  if(angle===0){
   const key={exterior:'lampL',engine:'alternator',cabin:'steering',chassis:'brakeFL'}[name];
   const i=f.pick.indexOf(m.ids[key]);
   assert(i>=0,'Hidden selection '+key);
   assert.equal(f.hit(i%600,Math.floor(i/600)),key);
  }
 }
}
assert.equal(seen.size,Object.keys(PARTS).length);
for(const [k,oem] of Object.entries({lampL:'8301C077',lampR:'8301C078',alternator:'1800A145',starter:'1810A001',hood:'5900A283',mirrorL:'7632A275HD'})){
 const q=PARTS[k];assert.equal(pages.get(q.p).parts.find(r=>r[2]===q.pnc)[0],oem)
}
console.log('OK', {diagrams:pages.size,images,rows:rows.length,labels:n,regions:seen.size});
