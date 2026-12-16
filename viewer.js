/* Orbit controls, gesture handling, and data-driven DOM callouts. */
'use strict';
window.GalantViewer=function(onSelect){
 const scene=document.getElementById('scene'),canvas=document.getElementById('car'),bg=document.getElementById('floor'),marks=document.getElementById('markers'),tip=document.getElementById('finder');
 const ctx=canvas.getContext('2d'),floor=bg.getContext('2d');
 const {render,newFrame,cameraPose}=Galant3D;
 const isYaris=!!window.makeYarisBody,stage=document.getElementById('stage'),angles=document.getElementById('angles');
 const presets={...Galant3D.presets};
 if(isYaris)presets.exterior={...presets.exterior,a:-.69,e:.173,focus:[-.13,.708,0],fit:[4.94,2.54]};
 let angle=isYaris?'front':'orbit';
 const studio=isYaris?makeStudio(()=>request(),()=>{angle='orbit';angles.hidden=true;syncAngle();request()}):null;
 const photo=()=>mode==='exterior'&&angle!=='orbit';
 function syncAngle(){
   if(!angles)return;
   stage.classList.toggle('showAngles',mode==='exterior'&&!angles.hidden);
   stage.classList.toggle('studio',photo());
   for(let btn of angles.querySelectorAll('button'))btn.setAttribute('aria-pressed',btn.dataset.view===angle);
   document.querySelector('.hint').innerHTML='<i>'+document.querySelector('[data-action="reset"] svg').outerHTML+'</i>'+(photo()?'اسحب للعرض ثلاثي الأبعاد':'اسحب للتدوير')+' <b>·</b> اضغط على الجزء لعرض رقمه';
 }
 function studioSide(key){
    if(/^(tail|trunk|emblem|bumperB|rearGlass|exhaust|quarter|fuel|reflect|rearPlate|garnish)/.test(key))return 'back';
    if(/^(lamp|hood|grille|wind|badge|bumperF|plate|lower|fog|wiper)/.test(key))return 'front';
    return '';
 }
 function changeAngle(next,fromDrag=false){
    if(!isYaris||mode!=='exterior')return;
    let previous=angle;angle=next;
    if(!fromDrag){
       cam={...presets.exterior};
       if(next==='orbit'&&previous==='back')cam.a=.74;
    }else if(previous==='back')cam.a=.74;
    hover='';tip.hidden=true;needsCenter=true;syncAngle();
    const preferred=studioSide(selected);
    if(!fromDrag&&next!=='orbit'&&(!studio.has(next,selected)||(preferred&&preferred!==next)))select(next==='front'?'lampL':'tailL');
    request(fromDrag);
 }
 if(angles)angles.onclick=e=>{const b=e.target.closest('[data-view]');if(b)changeAngle(b.dataset.view)};

 const cache={},pointers=new Map(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const examples={exterior:'lampL',engine:'alternator',chassis:'brakeFL',cabin:'steering'};
 const pins={exterior:['hood','mirrorL','doorBL','rimF','wind','trunk','mirrorR','doorBR','grille','tailL','tailR','rearGlass','roof'],engine:['alternator','starter','air','battery','rocker','radiator','coolant'],chassis:['discF','shockB','short','fuelTank','exhaust','armB'],cabin:['steering','seatR','backSeat','dash','lever','audio']};
 if(isYaris){pins.chassis[3]="shockBL";pins.exterior.push("handleFL","fuel","antenna")}
 let mode,model,cam,frame,selected='',hover='',displayPins=true,queued=0,timer,moving=false,drag=false,pinch=0,down,needsCenter=true;
 function getModel(name){return cache[name]||(cache[name]=buildGalant(name,isYaris))}
 function use(name,notify=true){
   mode=name;model=getModel(name);cam={...presets[name]};needsCenter=true;selected=examples[name];hover='';tip.hidden=true;
   document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
   if(isYaris){
     if(name==='exterior'&&angle==='back')selected='tailL';
     angles.hidden=name!=='exterior';syncAngle();
   }
   if(notify)onSelect(selected);
   request(false)
 }
 // Project sampled model vertices to keep every default orbit inside the viewport.
 function center(w,h){
   let c={...cam,zoom:1,shiftX:0,shiftY:0},p=cameraPose(c,w,h).project;
   let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,v=model.v;
   for(let i=0;i<v.length;i+=80){
     let [x,y]=p([v[i],v[i+1],v[i+2]]);
     if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y;
   }
   const fit=Math.min(1.09,w*(w<560?.934:.856)/(x1-x0),h*.845/(y1-y0));
   cam.shiftX=((w-x0-x1)/2/w)*fit*cam.zoom+(cam.dx||0)+(w<600?0:.013);
   cam.shiftY=((h-y0-y1)/2/h)*fit*cam.zoom+(cam.dy||0);
   cam.scale=fit;needsCenter=false
 }
 function paintFloor(w,h,c){
   const ratio=Math.min(1.5,window.devicePixelRatio||1);
   if(bg.width!==Math.round(w*ratio)||bg.height!==Math.round(h*ratio)){bg.width=Math.round(w*ratio);bg.height=Math.round(h*ratio)}
   const g=floor;g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h);
   const project=cameraPose(c,w,h).project;
   function line(points,style,weight=1){
      g.strokeStyle=style;g.lineWidth=weight;g.beginPath();
      points.forEach((point,i)=>{let [x,y]=project(point);if(i)g.lineTo(x,y);else g.moveTo(x,y)});g.stroke()
   }
   let size=isYaris&&mode==="exterior"?2.54:mode==='exterior'||mode==='chassis'?2.77:mode==='engine'?1.14:1.84;
   let y=mode==='cabin'?.165:.004;
   const circle=(r,n=144)=>Array.from({length:n+1},(_,i)=>[r*Math.cos(i/n*Math.PI*2),y,r*Math.sin(i/n*Math.PI*2)]);
   if(c.e>.055){
     line(circle(size),'rgba(215,225,230,.18)',1);
     line(circle(size*1.037),'rgba(215,225,230,.065)',1);
     for(let i=0;i<120;i++){
       const k=Math.PI*i/60;
       const pt=v=>[size*v*Math.cos(k),y,size*v*Math.sin(k)];
       line([pt(i%5?.989:.975),pt(.999)],i%5?'rgba(220,226,227,.20)':'rgba(224,232,235,.45)',1)
     }
     function shadow(x,z,a,b,alpha){
       const [cx,cy]=project([x,y,z]),[x1,y1]=project([x+a,y,z]),[x2,y2]=project([x,y,z+b]);
       g.save();g.transform(x1-cx,y1-cy,x2-cx,y2-cy,cx,cy);
       const grad=g.createRadialGradient(0,0,0,0,0,1);
       grad.addColorStop(0,'rgba(0,0,0,'+alpha+')');grad.addColorStop(.55,'rgba(0,0,0,'+alpha*.7+')');grad.addColorStop(1,'rgba(0,0,0,0)');
       g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
     }
     if(mode==='exterior'){
       shadow(0,0,3.18,1.43,.89);
       for(let x of [-1.59,0,1.51])shadow(x,0,1.65,1.24,.65);
       for(let x of (isYaris?[-1.335,1.215]:[-1.398,1.352]))for(let z of [-.75,.75])shadow(x,z,.56,.266,.98)
     }else shadow(0,0,size*1.08,1.25,.83)
   }
 }
 // Recalculate markers from visible pixels so an occluded part never receives a pin.
 function callouts(w,h){
   marks.replaceChildren();
   if(!displayPins||moving)return;
   const keys=[...new Set([selected,...pins[mode]])].filter(Boolean);
   const map={}, step=Math.max(2,Math.round(frame.w/380));
   for(let key of keys)if(model.ids[key])map[model.ids[key]]={key,x:0,y:0,n:0};
   for(let y=0;y<frame.h;y+=step)for(let x=0;x<frame.w;x+=step){
    let item=map[frame.pick[y*frame.w+x]];
    if(item){item.x+=x;item.y+=y;item.n++}
   }
   const positions=[];
   for(let key of keys){
    let id=model.ids[key],it=map[id];
    if(!it||!it.n||it.n<(key===selected?2:38))continue;
    let cx=it.x/it.n,cy=it.y/it.n,x=cx,y=cy;
    if(frame.hit(cx,cy)!==key){
     outer:for(let r=step;r<frame.w*.4;r+=step)for(let a=0;a<6.28;a+=.21){
      let tx=cx+r*Math.cos(a),ty=cy+r*Math.sin(a);
      if(tx>=0&&tx<frame.w&&frame.hit(tx,ty)===key){x=tx;y=ty;break outer}
     }
    }
    x*=w/frame.w;y*=h/frame.h;
    if(positions.some(([a,b])=>Math.hypot(x-a,y-b)<(w<600?59:102)))continue;
    if(x<13||y<12||x>w-13||y>h-12)continue;
    positions.push([x,y]);
    const b=document.createElement('button');b.className='pin'+(key===selected?' current':'');b.style.left=x+'px';b.style.top=y+'px';b.dataset.part=key;
    b.setAttribute('aria-label',PARTS[key].name);b.title=PARTS[key].name;
    b.onclick=()=>select(key);
    marks.append(b);
    if(key===selected&&w>590&&cam.zoom<1.4&&!photo()){
      let label=document.createElement('span');label.className='callout';label.textContent=PARTS[key].name;
      let below=y>h*.47,offY=below?Math.min(h-y-19,Math.max(47,h*.185)):-Math.min(y-19,Math.max(47,h*.16));
      if(Math.abs(offY)>35){
        let offX=x<w*.28?52:x>w*.72?-56:x<w/2?-69:69;
        let line=document.createElement('div');
        line.className='leader';line.style.cssText='left:'+x+'px;top:'+y+'px;width:'+Math.hypot(offX,offY)+'px;transform:rotate('+Math.atan2(offY,offX)+'rad)';
        label.style.cssText='left:'+clamp(x+offX,100,w-100)+'px;top:'+(y+offY)+'px';
        marks.prepend(line);marks.append(label);
      }
    }
    if(positions.length>=(w<580?4:6))break;
   }
 }
 function draw(){
   queued=0;let w=scene.clientWidth,h=scene.clientHeight;if(!w||!h)return;
   if(needsCenter&&!photo())center(w,h);
   const rasterLimit=moving?790:1950,ratio=Math.min(moving?1:2,rasterLimit/Math.max(w,h));
   let iw=Math.round(w*ratio),ih=Math.round(h*ratio);
   if(!frame||frame.w!==iw||frame.h!==ih){canvas.width=iw;canvas.height=ih;frame=newFrame(iw,ih)}
   if(photo()){
     floor.clearRect(0,0,bg.width,bg.height);
     if(studio.draw(angle,ctx,frame,model,{...cam,compact:w<560},selected,hover)){
       callouts(w,h);document.getElementById('loading').hidden=true
     }
     return;
   }
   let c={...cam,zoom:cam.zoom*cam.scale};
   paintFloor(w,h,c);
   render(model,c,frame,selected,hover);
   ctx.putImageData(new ImageData(frame.rgba,iw,ih),0,0);callouts(w,h);
   document.getElementById('loading').hidden=true
 }
 function request(fast=false){
   moving=fast;if(fast){clearTimeout(timer);timer=setTimeout(()=>request(false),145)}
   if(!queued)queued=requestAnimationFrame(draw)
 }
 function select(id){if(id&&PARTS[id]){selected=id;tip.hidden=true;hover='';onSelect(id);request()}}
 function point(e){let r=scene.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function hit(e){let [x,y]=point(e);return frame?.hit(x*frame.w/scene.clientWidth,y*frame.h/scene.clientHeight)||''}
 function zoom(v,fast=false){cam.zoom=clamp(cam.zoom*v,.66,3.4);if(cam.zoom<=1)cam.dx=cam.dy=0;needsCenter=true;request(fast)}
 function hide(){tip.hidden=true;if(hover){hover='';request()}}
 canvas.addEventListener('pointerdown',e=>{
   hide();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));down=point(e);drag=pointers.size>1;pinch=0;canvas.classList.add('grabbing')
 });
 canvas.addEventListener('pointermove',e=>{
   let p=point(e),last=pointers.get(e.pointerId);
   if(last){
     pointers.set(e.pointerId,p);
     if(pointers.size===2){
      const [a,b]=pointers.values(),len=Math.hypot(a[0]-b[0],a[1]-b[1]);drag=true;
      if(pinch>0&&len>0)zoom(len/pinch,true);pinch=len;return
     }
     if(!drag&&Math.hypot(p[0]-down[0],p[1]-down[1])<4)return;
     drag=true;let dx=p[0]-last[0],dy=p[1]-last[1];
     if(e.shiftKey||e.buttons===2||(photo()&&cam.zoom>1.05)){
       cam.dx=clamp((cam.dx||0)+dx/scene.clientWidth,-.7,.7);
       cam.dy=clamp((cam.dy||0)+dy/scene.clientHeight,-.7,.7)
     }else{
       if(photo())changeAngle("orbit",true);
       cam.a-=dx/scene.clientWidth*5.2;cam.e=clamp(cam.e+dy/scene.clientHeight*2.24,-.34,1.52)
     }
     needsCenter=true;request(true);return
   }
   if(e.pointerType!=='mouse')return;
   let key=hit(e);canvas.style.cursor=key?'pointer':'grab';
   if(key!==hover){hover=key;request()}
   tip.hidden=!key;
   if(key){tip.textContent=PARTS[key].name;tip.style.left=clamp(p[0],100,scene.clientWidth-100)+'px';tip.style.top=Math.max(43,p[1]-18)+'px'}
 });
 function end(e){
   if(!pointers.has(e.pointerId))return;
   pointers.delete(e.pointerId);
   if(!pointers.size){
    canvas.classList.remove('grabbing');if(!drag&&e.type==='pointerup')select(hit(e));
    drag=false;request()
   }
 }
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,end);
 canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('pointerleave',hide);
 canvas.addEventListener('wheel',e=>{e.preventDefault();hide();zoom(Math.exp(-clamp(e.deltaY,-180,180)*.00175),true)},{passive:false});
 canvas.addEventListener('keydown',e=>{
   let keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'];if(!keys.includes(e.key))return;
   e.preventDefault();const i=keys.indexOf(e.key);
   if(photo()&&i<=3)changeAngle('orbit',true);
   if(i===7)cam={...presets[mode]};else if(i>3)zoom(i===6?.8:1.24);else if(i<2)cam.a+=(i>0?-.19:.19);else cam.e=clamp(cam.e+(i===2?.14:-.14),-.34,1.52);
   needsCenter=true;request()
 });
 function showPart(key){
   if(!key){selected='';request();return}
   let target=model?.ids[key]?mode:Object.keys(presets).find(name=>getModel(name).ids[key]);
   if(!target)return;
   use(target,false);selected=key;
   if(mode==='exterior'){
     const preferred=studioSide(key),rear=preferred==='back';
     if(photo()){
        if(preferred&&studio.has(preferred,key))angle=preferred;
        else if(!studio.has(angle,key))angle=studio.has('front',key)?'front':studio.has('back',key)?'back':'orbit';
        syncAngle();
     }
     const right=/R$/.test(key)&&!['rimF','rimB'].includes(key);
     cam.a=rear?.84:-.79;if(right)cam.a=-Math.PI-cam.a;
     if(['roof','wind','rearGlass','hood'].includes(key))cam.e=.61;
     if(key==='floor')cam.e=-.34;
     if(key==='antenna')cam.e=.39;
   }else if(mode==='engine'){
     if(['ac','water','power','belt','crank'].includes(key)){cam.a=-2.92;cam.e=.39}
     if(['pan','filter','block','gearbox','mount','mountL','mountR'].includes(key)){cam.a=1.68;cam.e=-.21}
   }else if(mode==='cabin'&&['dash','audio','hvac','cluster','steering'].includes(key)){cam.a=1.27;cam.e=.91}
   else if(mode==='chassis'&&key.endsWith('R'))cam.a=-2.51;
   needsCenter=true;request()
 }
 function act(cmd){
   if(cmd==='reset'){cam={...presets[mode]};needsCenter=true;request()}
   if(cmd==='pins'){displayPins=!displayPins;document.querySelector('[data-action="pins"]').setAttribute('aria-pressed',displayPins);request()}
   if(cmd==='plus'||cmd==='minus')zoom(cmd==='plus'?1.23:1/1.23)
 }
 new ResizeObserver(()=>{needsCenter=true;request()}).observe(scene);
 use('exterior',false);
 return {use,act,showPart,select,active:()=>selected,mode:()=>mode,mark:key=>{selected=key;request()}}
};
