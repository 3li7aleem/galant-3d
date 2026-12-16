/* Galant DJ1A — procedural meshes, dimensions in metres. +Z is vehicle left.
   Each selectable surface is attributed to a page and PNC in parts.js. */
(function (root) {
'use strict';
const {PI, sin, cos, sqrt, abs, max, min, hypot} = Math, TAU=PI*2;
const vec=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),
 mul=(a,k)=>a.map(x=>x*k), mix=(a,b,t)=>a+(b-a)*t,
 unit=a=>mul(a,1/(hypot(...a)||1)),
 cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const ring=(a,b,c,d,e,f,t)=>t<.2?mix(a,b,t*5):t<.4?mix(b,c,t*5-1):t<.6?mix(c,d,t*5-2):t<.8?mix(d,e,t*5-3):mix(e,f,t*5-4);
function curve(points,x){
 if(x<=points[0][0])return points[0][1];
 for(let i=1;i<points.length;i++){
  let [a,av]=points[i-1],[b,bv]=points[i];
  if(x>b)continue;
  let [p,pv]=points[max(0,i-2)],[q,qv]=points[min(points.length-1,i+1)];
  const t=(x-a)/(b-a),u=1-t;
  return av*u*u*(1+2*t)+bv*t*t*(3-2*t)+t*u*(b-a)*(u*(bv-pv)/(b-p)-t*(qv-av)/(q-a));
 }
 return points.at(-1)[1];
}
function build(mode,toyota=false) {
 const names=[''],ids={},vertices=[],triangles=[],colors=[],materials=new Map();
 const paint=toyota?'!eeeae3':'!959da6',glass=toyota?'@0f1417':'@161f29',chrome='#b4bbc1',silver='#838b91',black='101318',seal='212429',rubber='22252a',ink='090b0e',steel='#585f65',seat='524f4b',trim='313336',red='#b71723',white='#f7f8fb',amber='#f99214';
 const material=c=>{if(!materials.has(c)){
    const code=parseInt(c.slice(-6),16);
    materials.set(c,colors.push([code>>16,code>>8&255,code&255,{'!':1,'@':2,'#':3}[c[0]]||0])-1);
 }return materials.get(c)};
 function mesh(name,col,U,V,at,normal){
   let part=ids[name]||(ids[name]=names.push(name)-1),mat=material(col);
   let start=vertices.length/8, grid=[], stride=U+1;
   for(let j=0;j<=V;j++)for(let i=0;i<=U;i++)grid.push(at(i/U,j/V));
   for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
    let k=j*stride+i;
    let a=vec(grid[k+(i<U?1:0)],grid[k-(i?1:0)]), b=vec(grid[k+(j<V?stride:0)],grid[k-(j?stride:0)]);
    let N=unit(normal?normal(...grid[k]):cross(a,b));
    vertices.push(...grid[k],...N,mat,part);
    if(i&&j){let l=k+start;triangles.push(l-stride-1,l-stride,l,l-stride-1,l,l-1)}
   }
 }
 function cap(id,c,points,centre){
   const mid=centre||mul(points.reduce(add,[0,0,0]),1/points.length);
   mesh(id,c,points.length,1,(u,v)=>v?points[Math.round(u*points.length)%points.length]:mid);
 }
 function strip(id,c,a,b){mesh(id,c,a.length-1,1,(u,v)=>(v?b:a)[Math.round(u*(a.length-1))])}
 const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 function box(id,c,center,size,bevel=.01,transform=null){
   let halves=mul(size,.5), r=min(bevel,...halves.map(x=>x*.94));
   for(let k=0;k<3;k++)for(let sign of [-1,1]){
     let m=(k+1)%3,n=(k+2)%3;
     const make=(a,b)=>{const p=[0,0,0];p[k]=halves[k]*sign;p[m]=a*halves[m];p[n]=b*halves[n];
       if(r>0){let q=p.map((x,i)=>max(r-halves[i],min(halves[i]-r,x)));let d=unit(vec(p,q));return add(center,transform?transform(add(q,mul(d,r))):add(q,mul(d,r)))}
       return add(center,transform?transform(p):p)};
     const f=(i,v)=>v===0?-1:v===1?1:(2*v-1)*2*(1-r/halves[i]);
     mesh(id,c,r?4:1,r?4:1,(a,b)=>make(f(m,a),f(n,b)))
   }
 }
 function oval(id,c,[x,y,z],[a,b,d],n=18,m=10){
    mesh(id,c,n,m,(u,v)=>{let p=u*TAU,t=(v-.5)*PI*.999;return [x+a*cos(p)*cos(t),y+b*sin(t),z+d*sin(p)*cos(t)]})
 }
 function tube(id,c,path,r=.005,steps=6,closed=false){
   let line=closed?[...path,path[0]]:path;
   let B=null, frames=line.map((pt,i)=>{
     let D=unit(vec(line[i===line.length-1?(closed?1:i):i+1],line[i===0?(closed?line.length-2:0):i-1]));
     let A=unit(cross(D,B|| (abs(D[1])<.9?[0,1,0]:[1,0,0])));
     B=unit(cross(A,D));return [A,B]});
   mesh(id,c,line.length-1,steps,(u,v)=>{let i=Math.round(u*(line.length-1)),[A,B]=frames[i];
    return add(line[i],add(mul(A,r*cos(TAU*v)),mul(B,r*sin(TAU*v))))})
 }
 function cylinder(id,c,a,b,r,n=20){
   let D=unit(vec(b,a)),A=unit(cross(D,abs(D[1])<.9?[0,1,0]:[1,0,0])),B=cross(D,A);
   let end=(p,t)=>add(p,add(mul(A,r*cos(TAU*t)),mul(B,r*sin(TAU*t))));
   mesh(id,c,n,1,(u,v)=>end(v?b:a,u));for(let p of [a,b])cap(id,c,seq(n,t=>end(p,t)).slice(0,-1),p);
 }
 const wx=toyota&&mode==='exterior'?[-1.335,1.215]:[-1.398,1.352], wy=toyota&&mode==='exterior'?.302:.335;
 function wheel(x,s,mechanical=false) {
   let front=x<0,end=front?'F':'B',tail=s>0?'L':'R',z=s*.79;
   let hub='hub'+end+(toyota?tail:''),disc='disc'+end,brake='brake'+end+tail;
   const at=(a,r,d)=>[x+cos(a)*r,wy+sin(a)*r,z+s*d];
   const flat=(id,c,r,d,e,n=36)=>cylinder(id,c,at(0,0,d),at(0,0,e),r,n);
   const donut=(id,c,profile,N=56)=>mesh(id,c,N,profile.length-1,(u,v)=>{let [r,d]=profile[Math.round(v*(profile.length-1))];return at(u*TAU,r,d)});
   if(toyota&&!front){
     flat(disc,'#544f4e',.137,-.067,.024,40);
     flat(hub,silver,.071,.025,.057,28);
     cylinder(brake,chrome,[x-.049,wy+.083,z-s*.075],[x+.049,wy+.083,z-s*.075],.024,14);
     if(mechanical)return;
   }
   flat(hub,steel,.073,-.12,.024,18);
   flat(disc,'#737780',.15,-.018,.005);flat(disc,steel,.091,.006,.018);
   flat(hub,'#94999b',.062,.015,.03,20);
   for(let i=0;i<5;i++){
    let a=TAU*i/5;
    cylinder(hub,chrome,at(a,.043,.025),at(a,.043,.043),.009,6);
   }
   box(brake,'#9c5b49',[x+.123,wy+.045,z],[.072,.14,.092],.021);
   if(mechanical)return;
   let ti='tire'+end,ri='rim'+end;
   donut(ti,'191c20',[[.212,-.088],[.23,-.106],[.264,-.112],[.302,-.104],[.325,-.087],[.336,-.067],[.337,.066],[.331,.088],[.32,.098],[.299,.106],[.281,.109],[.248,.109],[.218,.099],[.209,.09],[.209,-.09]]);
   for(let d of [-.061,-.023,.023,.061])donut(ti,ink,[[.336,d-.005],[.339,d],[.336,d+.005]],44);
   for(let k=0;k<56;k++){
     let a=k/56*TAU;
     for(let d of [1,-1])mesh(ti,'0e1013',1,2,(u,v)=>at(a+.024*u+.04*v,.338-.013*v*v,d*(.046+.05*v)))
   }
   for(let r of [.231,.236,.298,.309])donut(ti,'282b30',[[r-.001,.105],[r,.111],[r+.001,.105]]);
   donut(ri,'#454951',[[.2,-.091],[.219,-.087],[.219,.092],[.199,.096],[.198,-.091]]);
   donut(ri,chrome,[[.195,.084],[.201,.101],[.213,.106],[.218,.103],[.223,.097]]);
   donut(ri,ink,[[.194,.085],[.199,.091]]);
   flat(ri,silver,.073,.035,.094,32);
   for(let i=0;i<5;i++){
     const a=TAU*i/5+PI/2;
     for(let sign of [-1,1]){
       const spoke=(u,v,d=0)=>at(a+sign*(.014+.195*u)+(.50-.37*u)*(v-.5),.047+u*.163,.096+.014*sin(PI*u)-.013*(v*2-1)**2+d);
       mesh(ri,chrome,6,4,(u,v)=>spoke(u,v));
       for(let v of [0,1])mesh(ri,steel,5,1,(u,w)=>spoke(u,v,-.033*w))
     }
     cylinder(ri,seal,at(a+.63,.049,.09),at(a+.63,.049,.096),.013,10);
     cylinder(ri,silver,at(a+.63,.049,.095),at(a+.63,.049,.105),.008,6)
   }
   flat(ri,steel,.035,.093,.11,20);flat('cap',chrome,.028,.11,.114,20);
   logo('cap',(a,b)=>[x+a,wy+b,z+.116*s],.019,seal)
 }
 function logo(id,map,r,c){
   if(toyota){
     for(const [x,y,ry] of [[1,0,.67],[.26,-.015,.62],[.815,.271,.223]]){
       tube(id,c,seq(32,t=>map(r*x*cos(TAU*t),r*(y+ry*sin(TAU*t)))).slice(0,-1),r*.072,7,true)
     }
     return
   }
   for(let i=0;i<3;i++){
    let a=TAU*i/3,pt=(x,y)=>map((x*cos(a)-y*sin(a))*r,(y*cos(a)+x*sin(a))*r);
    cap(id,c,[pt(0,0),pt(.29,.5),pt(0,1),pt(-.29,.5)])
   }
 }
 function exterior(){
   const top=x=>curve([[-2.47,.714],[-2.2,.786],[-1.72,.871],[-1.22,.918],[-.85,.936],[0,.969],[.92,1.01],[1.56,1.04],[2.02,1.02],[2.45,.977]],x);
   const width=x=>curve([[-2.49,.43],[-2.406,.68],[-2.295,.812],[-2.10,.874],[-1.7,.919],[-1.35,.923],[-.82,.903],[.48,.916],[1.39,.929],[1.94,.906],[2.25,.858],[2.398,.776],[2.46,.50]],x);
   const side=(x,y)=>width(x)+curve([[.14,-.1],[.215,-.045],[.275,-.023],[.47,-.002],[.64,.006],[.81,.008],[.97,-.015],[1.1,-.060]],y/top(x)*.96)-.006*Math.exp(-(((y-.76*top(x))/.03)**2))+.014*Math.exp(-(((y-.80*top(x))/.043)**2));
   const edge=(x,t,s)=>[x,t*top(x),side(x,top(x)*t)*s];
   const arch=x=>{let d=min(...wx.map(a=>abs(x-a)));return d<.39?wy+sqrt(.39**2-d*d):.187};
   // Main stamped body panels, separated at door and wheel-arch edges.
   for(let s of [-1,1]){
    const tail=s>0?'L':'R',at=(x,y,extra=0)=>[x,y,(side(x,y)+extra)*s];
    let ranges=[[-2.305,-1.788,'bumperF'],[-1.788,-1.008,'fender'+tail],[-1.008,-.83,'fender'+tail],[-.83,.225,'doorF'+tail],[.225,.962,'doorB'+tail],[.962,1.742,'quarter'+tail],[1.742,2.32,'bumperB']];
    for(let [a,b,id] of ranges){
     let arc=(b-a)>.779&&(id.startsWith('fender')||id.startsWith('quarter'));
     const getX=t=>arc?a+(b-a)*(.5-.5*cos(t*PI)):mix(a,b,t);
     const low=x=>arc?wy+sqrt(max(0,.39**2-(x-(a+b)/2)**2)):.178;
     const high=x=>id=='bumperF'?min(.548,top(x)):id=='bumperB'?.615:top(x);
     mesh(id,paint,arc?48:18,40,(u,v)=>{let x=getX(u);return at(x,mix(low(x),high(x),v))});
     if(id.startsWith('bumper')){
       let part=id==='bumperF'?'fender'+tail:'quarter'+tail;
       mesh(part,paint,24,14,(u,v)=>{let x=getX(u);return at(x,mix(high(x),top(x),v))});
       tube(part,seal,seq(16,u=>at(getX(u),high(getX(u)),.001)),.003);
     }
     if(id.startsWith('door')||id.startsWith('fender')||id.startsWith('quarter')){
       
     }
    }
    for(let [i,x] of wx.entries()){
     let id=(i?'quarter':'fender')+tail;
     const arc=(u,r,off)=>{let a=PI*u,X=x+r*cos(a),y=wy+r*sin(a);return at(X,y,off)};
     mesh(id,black,46,1,(u,v)=>arc(u,.389-.018*v,-.085*v));
     mesh(id,paint,46,5,(u,v)=>arc(u,.39+.041*v,.007*(1-v*v)));
     tube(id,seal,seq(42,u=>arc(u,.389,.005)),.004);
     for(let sign of [-1,1]){
      let X=x+.39*sign;
      tube(id,seal,[at(X,.181),at(X,wy)],.005)
     }
     oval(id,'090b0c',[x,wy,.68*s],[.412,.415,.121]);
     wheel(x,s)
    }
    for(let x of [-.83,.225,.962]){
     let id=x<0?'doorF'+tail:'doorB'+tail;
     tube(id,'262931',seq(32,u=>at(x,mix(.196,top(x),u),.002)),.0045)
    }
    for(let [i,x] of [[0,.053],[1,.814]]){
     let id=(i?'handleB':'handleF')+tail,y=top(x)*.858;
     oval(id,'515961',at(x,y,.001),[.104,.028,.006]);
     oval(id,paint,at(x,y+.006,.014),[.096,.018,.018]);
     tube(id,chrome,[at(x-.082,y+.013,.018),at(x,y+.015,.031),at(x+.074,y+.013,.026)],.003);
    }
    tube('sill'+tail,seal,seq(38,u=>at(mix(-.999,.952,u),.23,.001)),.005);
    tube('sill'+tail,paint,seq(30,u=>at(mix(-.996,.951,u),.195,.016)),.026);
    oval('signal','#ede3d2',at(-.963,.735,.007),[.051,.019,.012]);
    if(s>0){
      const fuel=(u,r)=>at(1.692+r*cos(u*TAU),.811+r*sin(u*TAU),.003);
      mesh('fuel',paint,24,6,(u,v)=>fuel(u,.091*v));tube('fuel',seal,seq(40,u=>fuel(u,.094)),.004);
    }
   }
   box('floor',black,[0,.193,0],[4.49,.096,1.54],.042);
   // Deck surfaces and the raised shoulder line.
   const deck=(x,u)=>[x,top(x)+.041*(1-u*u)+.011*Math.exp(-(((abs(u)-.72)/.083)**2)),u*side(x,top(x))];
   for(let [id,a,b] of [['hood',-2.305,-1.05],['roof',-1.05,1.714],['trunk',1.714,2.32]]){
     mesh(id,paint,41,60,(u,v)=>deck(mix(a,b,u),2*v-1))
   }
   for(let s of [-1,1]){
     for(let [id,a,b] of [['hood',-2.29,-1.02],['trunk',1.66,2.316]]){
       const seam=u=>.63+.24*u;
       tube(id,seal,seq(36,u=>add(deck(mix(a,b,u),s*(id=='hood'?seam(u):.77)),[0,.002,0])),.0048)
     }
   }
   // Glasshouse loft. The lower edge follows the belt line.
   const roofY=x=>curve([[-1.07,.936],[-.92,1.023],[-.39,1.35],[-.19,1.433],[.14,1.479],[.69,1.475],[.98,1.421],[1.21,1.32],[1.67,1.067],[1.803,1.019]],x);
   const roofZ=x=>curve([[-1.07,.848],[-.36,.725],[.02,.69],[.75,.692],[1.26,.748],[1.805,.839]],x);
   const cabin=(x,t,s)=>{let lo=top(x),hi=max(lo+.002,roofY(x));return [x,mix(lo,hi,t),s*(mix(side(x,lo),roofZ(x),t)+.021*sin(PI*t))]};
   const pane=(x,u)=>{let y=roofY(x),z=u*roofZ(x);return [x,y+.044*(1-u*u),z]};
   for(let [id,a,b,col] of [['wind',-1.061,-.243,glass],['roof',-.243,1.051,paint],['rearGlass',1.051,1.8,glass]]){
     mesh(id,col,28,32,(u,v)=>pane(mix(a,b,u),v*2-1));
     if(col===glass){
       for(let x of [a,b])tube(id,black,seq(30,t=>pane(x,t*2-1)),.009);
       for(let s of [-1,1])tube('pillar'+(s>0?'L':'R'),paint,seq(24,t=>pane(mix(a,b,t),s)),.023)
     }else for(let s of [-1,1])tube('roof',seal,seq(30,t=>add(pane(mix(a,b,t),s*.946),[0,.001,0])),.005);
   }
   for(let s of [-1,1]){
    let tail=s>0?'L':'R';
    const region=(id,a,b,col,low=0,high=1)=>mesh(id,col,32,10,(u,v)=>cabin(mix(a,b,u),mix(low,high,v),s));
    region('pillar'+tail,-1.067,-.87,paint);region('quarter'+tail,1.366,1.8,paint);
    for(let [a,b,id,col] of [[-.87,.178,'winF'+tail,glass],[.178,.282,'pillar'+tail,black],[.282,1.073,'winB'+tail,glass],[1.073,1.103,'winB'+tail,black],[1.103,1.366,'fixed'+tail,glass]]){
      region(id,a,b,col,0,.88);region('roof',a,b,paint,.88,1);
      tube(id,black,seq(20,u=>cabin(mix(a,b,u),.872,s)),.013);
      tube('trim'+tail,chrome,seq(20,u=>cabin(mix(a,b,u),.898,s)),.006);
    }
    for(let x of [-.871,.18,.225,.281,1.074,1.362])tube('pillar'+tail,black,seq(8,u=>cabin(x,u*.88,s)),.009);
    tube('trim'+tail,chrome,seq(48,u=>cabin(mix(-.886,1.38,u),.01,s)),.012);
    tube('trim'+tail,black,seq(48,u=>cabin(mix(-.886,1.38,u),.04,s)),.006);
    const mid='mirror'+tail;
    cap(mid,black,[cabin(-.864,.03,s),cabin(-.608,.025,s),cabin(-.687,.625,s)]);
    tube(mid,seal,[[-.698,.987,.84*s],[-.676,.985,.948*s],[-.648,1.002,1.018*s]],.032,10);
    oval(mid,black,[-.66,1.021,1.02*s],[.108,.071,.143]);
    oval(mid,paint,[-.674,1.036,1.019*s],[.096,.066,.144]);
    oval(mid,glass,[-.582,1.031,1.022*s],[.031,.056,.123]);
    const start=s<0?-.87:-.043;
    tube('wiper',seal,seq(18,u=>add(pane(-.998+.053*u,start+.78*u),[0,.013,0])),.009);
    tube('wiper',black,[add(pane(-1.042,start+.13),[0,.025,0]),add(pane(-.98,start+.47),[0,.025,0])],.008);
   }
   // Curved bumper faces complete the nose and tail. Each insert conforms to the skin.
   for(let sign of [-1,1]){
     const F=sign<0,b=F?-2.305:2.32,mid=F?'bumperF':'bumperB',id=F?'hood':'trunk',start=F?.55:.617;
     function face(z,y,d=0){
        let w=side(b,y),t=min(1,abs(z)/w);
        let off=(F?.159:.12)*(1-t**3.25)+.016*sin((y-.25)*12)*(1-t*t);
        off-=max(0,.278-y)*.52*(1-t*t);
        return [b+sign*(off+d),y,z]
     }
     const yt=z=>deck(b,z/side(b,top(b)))[1];
     mesh(mid,paint,55,24,(u,v)=>{let y=mix(.178,start,v);return face((u*2-1)*side(b,y),y)});
     mesh(id,paint,55,20,(u,v)=>{let y=mix(start,deck(b,u*2-1)[1],v);return face((u*2-1)*side(b,y),y)});
     mesh(id,paint,56,8,(u,v)=>{let [x,y,z]=deck(b,2*u-1);return [mix(x,face(z,y)[0],v),y+.004*sin(v*PI),z]});
     tube(mid,seal,seq(60,u=>face((2*u-1)*side(b,start),start,.002)),.004);
     const patch=(name,c,d,path,border,r=.006)=>{
       let corners=path.map(([z,y])=>face(z,y,d));
       let center=mul(path.reduce(add,[0,0]),1/path.length);
       let points=path.flatMap((p,i)=>seq(8,t=>p.map((v,k)=>mix(v,path[(i+1)%path.length][k],t))).slice(0,-1));
       mesh(name,c,points.length,6,(u,v)=>{
        let a=points[Math.round(u*points.length)%points.length];return face(mix(center[0],a[0],v),mix(center[1],a[1],v),d)});
       if(border)tube(name,border,points.map(([z,y])=>face(z,y,d+.002)),r,6,true)
     };
     if(F){
       const grille=[[-.445,.747],[-.407,.622],[-.345,.568],[0,.548],[.345,.568],[.407,.622],[.445,.747],[0,.766]];
       patch('grille',ink,.014,grille,chrome,.014);
       for(let i=0;i<7;i++){
        let y=.581+i*.025,w=.335+i*.013;
        tube('grille','34393d',seq(26,t=>face((2*t-1)*w,y,.019)),.004,4)
       }
       for(let i=-14;i<=14;i++)tube('grille','24282a',[face(i*.024-.018,.579,.019),face(i*.027+.024,.747,.019)],.003,4);
       logo('badge',(a,b)=>face(a,.648+b,.042),.092,white);
       patch('lower',ink,.018,[[-.387,.389],[.387,.389],[.448,.265],[.371,.251],[-.371,.251],[-.448,.265]],steel,.009);
       for(let i=0;i<4;i++)tube('lower',seal,seq(32,t=>face((2*t-1)*(.408-.019*i),.268+i*.029,.023)),.006,5);
       for(let s of [-1,1]){
         const tail=s>0?'L':'R',lamp='lamp'+tail,fog='fog'+tail;
         const outline=[[.417,.571],[.439,.675],[.473,.748],[.638,.756],[.797,.74],[.816,.626],[.807,.566],[.73,.557],[.51,.554]].map(([a,b])=>[a*s,b]);
         patch(lamp,'#6b747e',.013,outline,seal,.006);
         const reflector=(z0,y0,r,h,id)=>{
           mesh(id,chrome,28,9,(u,v)=>{
             let a=u*TAU,b=.09+.91*v;return face((z0+cos(a)*b*r)*s,y0+sin(a)*b*h,.017+.012*b*b)
           });
           tube(id,white,seq(30,u=>face(s*(z0+cos(u*TAU)*r),y0+sin(u*TAU)*h,.031)),.004);
           oval(id,'#fcfcfa',face(z0*s,y0,.026),[.015,.015,.016],12,7)
         };
         reflector(.54,.648,.087,.075,lamp);reflector(.677,.68,.059,.047,lamp);reflector(.675,.595,.055,.026,lamp);
         patch(lamp,amber,.023,[[.746,.568],[.8,.57],[.797,.734],[.769,.729]].map(([z,y])=>[z*s,y]),chrome,.004);
         tube(lamp,chrome,seq(20,t=>face((.47+.272*t)*s,.744-.006*t,.04)),.007);
         patch(fog,seal,.016,[[.5,.384],[.71,.41],[.76,.386],[.754,.29],[.71,.269],[.489,.275]].map(([z,y])=>[s*z,y]),steel,.006);
         for(let i=0;i<3;i++)tube(fog,'43484f',seq(10,t=>face(s*(.518+.138*t),.301+.029*i,.023)),.005);
         reflector(.688,.34,.051,.051,fog);
         // Wraparound corner sections continue onto the front wings.
         mesh(lamp,'#90989d',16,6,(u,v)=>{let x=-2.318+.316*u;return [x,mix(.56+.19*u,.743+.053*u,v),s*(side(x,mix(.56+.19*u,.743+.053*u,v))+.01)]});
         for(let p of [0,1])tube(lamp,seal,seq(16,u=>{let x=-2.318+.316*u,y=p?.743+.053*u:.56+.19*u;return [x,y,(side(x,y)+.011)*s]}),.005);
         tube(lamp,amber,seq(10,u=>{let x=-2.293+.165*u,y=.643+.091*u;return [x,y,s*(side(x,y)+.015)]}),.017);
       }
     } else {
       for(let s of [-1,1]){
         let t=s>0?'L':'R',id='tail'+t;
         patch(id,red,.023,[[.358,.92],[.813,.954],[.83,.761],[.393,.753]].map(([z,y])=>[s*z,y]),'49131b',.007);
         patch('tailIn'+t,white,.03,[[.387,.818],[.726,.817],[.733,.77],[.396,.779]].map(([z,y])=>[s*z,y]),null);
         for(let h of [.845,.865,.885,.905])tube(id,'#e43a36',seq(12,u=>face(s*(.4+.339*u),h,.032)),.005);
         mesh(id,red,18,6,(u,v)=>{let x=2.336-u*.38,y=mix(.758+.13*u,.955-.023*u,v);return [x,y,s*(side(x,y)+.009)]});
         tube('trunk',ink,seq(12,u=>face(.526*s,.62+.35*u,.042)),.004);
       }
       logo('emblem',(a,b)=>face(a,.901+b,.032),.062,white);
       tube('trunk',chrome,seq(32,t=>face((2*t-1)*.355,.825,.02)),.009);
       cylinder('exhaust',chrome,[2.06,.159,.517],[2.436,.159,.517],.053);
       cylinder('exhaust',ink,[2.431,.159,.517],[2.439,.159,.517],.045)
     }
     // Unnumbered display plate
     let y=F?.453:.708,p=face(0,y,.031);
     box(F?'plate':'trunk',black,p,[.028,.119,.411],.009);
     box(F?'plate':'trunk','c6cacf',add(p,[.0155*sign,0,0]),[.006,.097,.39],0);
     
     const glyphs=[[[1,0],[0,0],[0,1],[1,1],[1,.54],[.54,.54]],[[0,1],[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[0,1],[0,0],[1,0],[1,1]],[[0,1],[0,0],[1,1],[1,0]],[[0,0],[1,0],[.5,0],[.5,1]]];
     const loc=(i,l)=>[p[0]+.019*sign,y+(.5-l[1])*.051,(-.145+i*.051+l[0]*.031)*-sign];
     glyphs.forEach((g,i)=>{tube(F?'plate':'trunk',black,g.map(a=>loc(i,a)),.004,5);if(i==1||i==3)tube(F?'plate':'trunk',black,[loc(i,[0,.53]),loc(i,[1,.53])],.004,5)});
     tube(mid,seal,seq(54,u=>face((u*2-1)*side(b,.19),.19,.005)),.014);
   }
 }

 // Independently inspectable subassemblies. Positions are illustrative.
 function engineBay(){
   const crank='short',cast='#747b83',hose='20232a',dark='363c44',label='f0eee1';
   const top=(key,c,x,y,z,r,h)=>cylinder(key,c,[x,y,z],[x,y+h,z],r,18);
   const bolt=(k,x,y,z)=>cylinder(k,chrome,[x,y,z],[x,y+.022,z],.015,6);
   box('block',cast,[.008,.377,-.08],[.426,.395,.675],.039);
   box('pan',steel,[.002,.139,-.08],[.425,.119,.69],.05);
   box('cylinder',silver,[0,.594,-.08],[.429,.122,.7],.033);
   box('rocker',seal,[0,.668,-.08],[.418,.098,.687],.038);
   box('rocker',cast,[.005,.685,-.08],[.397,.104,.676],.029);
   box('rocker',dark,[-.054,.739,-.081],[.187,.048,.59],.022);
   for(let k=0;k<4;k++){
     let z=-.31+k*.157;
     box('coils',black,[-.052,.762,z],[.128,.043,.101],.019);
     bolt('coils',-.099,.774,z);
     tube('coils',hose,[[.002,.772,z],[.082,.772,z],[.086,.719,z+.026]],.011);
     for(let x of [-.17,.18])bolt('rocker',x,.731,z);
     tube('intake',trim,[[.159,.58,z],[.249,.67,z],[.299,.694,z],[.364,.646,z],[.419,.503,z]],.054,12);
     tube('manifold','#927f6e',[[-.19,.535,z],[-.276,.55,z],[-.318,.465,z],[-.301,.317,z*.54]],.049,12);
     cylinder('injector',steel,[.203,.521,z],[.24,.577,z],.026,10)
   }
   box('intake',seal,[.407,.501,-.08],[.122,.134,.612],.05);
   top('oilCap',ink,.102,.733,.145,.055,.04);box('oilCap',rubber,[.101,.777,.145],[.097,.018,.024],.008);
   cylinder('filter','24486b',[-.191,.267,-.2],[-.366,.28,-.2],.069,22);
   for(let k=0;k<5;k++)box('block',steel,[0,.259+.06*k,-.078],[.451,.016,.681],.007);
   cylinder('gearbox',silver,[0,.347,.242],[0,.347,.605],.197,24);
   box('gearbox',steel,[.067,.316,.477],[.414,.259,.306],.062);
   for(let i=0;i<6;i++)cylinder('gearbox',cast,[0,.347,.27+i*.051],[0,.347,.281+i*.051],.212-i*.01,24);
   // Starter and drive pulley assemblies
   function accessory(id,x,y,z,r,l,base){
      cylinder(id,base,[x,y,z-l/2],[x,y,z+l/2],r,24);
      for(let s of [-1,1]){
        cylinder(id,chrome,[x,y,z+s*(l*.5-.024)],[x,y,z+s*(l*.5+.004)],r*1.04,24);
        cylinder(id,steel,[x,y,z+s*(l*.5+.004)],[x,y,z+s*(l*.5+.044)],r*.52,20)
      }
      for(let i=0;i<12;i++){let a=i*TAU/12;
        cylinder(id,base===black?steel:chrome,[x+cos(a)*r,y+sin(a)*r,z-l*.43],[x+cos(a)*r,y+sin(a)*r,z+l*.43],.009,6)
      }
   }
   accessory('starter',-.259,.492,.288,.081,.249,black);
   accessory('starter',-.281,.589,.297,.045,.156,steel);
   accessory('alternator',-.275,.55,-.439,.113,.171,'#b07244');
   accessory('ac',-.218,.267,-.443,.105,.166,cast);
   accessory('water',.172,.387,-.453,.092,.147,steel);
   if(!toyota)accessory('power',.231,.623,-.454,.073,.15,steel);
   for(let [x,y,r,id] of [[-.275,.55,.057,'alternator'],[-.218,.267,.068,'ac'],[.172,.387,.058,'water'],[.231,.623,.052,'power'],[0,.288,.075,'crank']]){
      if(toyota&&id==='power')continue;
      cylinder(id,black,[x,y,-.54],[x,y,-.593],r,24);
      cylinder(id,silver,[x,y,-.593],[x,y,-.598],r*.69,16);
      cylinder(id,seal,[x,y,-.598],[x,y,-.615],.018,6)
   }
   tube('belt',ink,toyota?[[-.334,.549,-.565],[-.288,.611,-.565],[.192,.445,-.565],[.232,.399,-.565],[.036,.217,-.565],[-.207,.197,-.565],[-.281,.24,-.565]]:[[-.334,.549,-.565],[-.281,.609,-.565],[.226,.676,-.565],[.278,.646,-.565],[.235,.364,-.565],[.036,.217,-.565],[-.207,.197,-.565],[-.281,.24,-.565]],.016,6,true);
   box('air',rubber,[.176,.674,.514],[.323,.209,.363],.042);
   box('air',dark,[.176,.775,.514],[.342,.047,.383],.021);
   for(let i=0;i<8;i++)box('air',seal,[.18,.802,.372+i*.041],[.263,.016,.019],.005);
   tube('air',black,[[.317,.677,.518],[.443,.666,.481],[.452,.586,.303],[.417,.531,.211]],.073,16);
   for(let k=0;k<5;k++)cylinder('air',trim,[.448,.591+k*.011,.309+k*.024],[.448,.596+k*.011,.321+k*.024],.083,16);
   box('battery',black,[-.255,.594,.648],[.355,.297,.275],.027);
   box('battery',trim,[-.255,.735,.648],[.357,.049,.29],.014);
   box('battery',label,[-.278,.762,.635],[.129,.008,.136],0);
   for(let i=0;i<5;i++)box('battery',steel,[-.318+i*.018,.767,.64],[.008,.002,.087],0);
   for(let s of [-1,1]) {
     let x=-.258+s*.129;
     top('battery',silver,x,.754,.719,.026,.031);
     box('battery',s===1?red:rubber,[x,.79,.72],[.069,.034,.077],.012);
     tube('battery',s===1?'7f2925':seal,[[x,.757,.716],[x,.721,.817],[x,.599,.835],[x,.332,.707]],.012)
   }
   box('radiator',ink,[-.526,.394,0],[.073,.49,1.33],.02);
   for(let i=0;i<34;i++)box('radiator',steel,[-.567,.187+.012*i,0],[.012,.004,1.26],0);
   box('radiator',trim,[-.532,.627,0],[.105,.082,1.403],.025);
   top('radiator',chrome,-.527,.662,.217,.044,.03);
   top('radiator',amber,-.527,.692,.217,.03,.004);
   tube('radHose',seal,[[-.477,.615,-.125],[-.415,.676,-.147],[-.299,.686,-.163],[-.177,.6,-.163]],.036,12);
   top('coolant','d3d2c4',.24,.273,-.708,.113,.267);top('coolant',ink,.24,.537,-.708,.062,.058);
   box('washer','d3d6ce',[-.28,.43,-.756],[.233,.34,.16],.044);top('washer','3873a6',-.281,.586,-.753,.051,.038);
   box('abs',steel,[.44,.324,.688],[.146,.184,.261],.019);
   for(let k=0;k<5;k++)tube('abs',silver,[[.397,.41,.612+k*.036],[.41,.51,.612+k*.036],[.498,.524,.61+k*.038],[.54,.347,.63+k*.043]],.007);
   top('brakeFluid','cbc8b7',.462,.495,.681,.088,.135);top('brakeFluid',ink,.462,.621,.681,.071,.027);
   for(let s of [-1,1]){
     const mount=toyota?(s>0?'mountL':'mountR'):'mount';
     box(mount,steel,[.022,.283,s*.644],[.158,.093,.262],.02);
     top(mount,seal,.024,.303,s*.699,.063,.081);bolt(mount,.024,.384,s*.699)
   }
 }
 function chassis(){
   for(let x of wx){
    const front=x<0,id=front?'armF':'armB',susp=front?'springF':'springB';
    box(id,steel,[x,.237,0],[.224,.145,1.113],.05);
    for(let s of [-1,1]){
      let tail=s>0?'L':'R';
      wheel(x,s,true);
      for(let dx of [-.291,.291])tube(id,silver,[[x+dx,.217,.362*s],[x+dx*.691,.177,.559*s],[x,.201,.742*s]],.044,8);
      if(front){
       cylinder('axle'+tail,chrome,[x,.334,.092*s],[x,.334,.791*s],.032);
       for(let k=0;k<5;k++)cylinder('axle'+tail,rubber,[x,.334,(.491+k*.036)*s],[x,.334,(.509+k*.036)*s],.053+k*.005)
      }
      let shock=front?'shockF'+tail:'shockB'+(toyota?tail:''),z=.602*s;
      cylinder(shock,seal,[x,.274,.662*s],[x,.659,z],.058);
      cylinder(shock,silver,[x,.583,z],[x,.809,z],.023);
      cylinder(shock,steel,[x,.772,z],[x,.819,z],.108);
      tube(susp+(toyota?tail:''),'#b29464',seq(118,u=>[x+cos(6*TAU*u)*.096,.394+.366*u,z+sin(6*TAU*u)*.096]),.014,6);
      tube((front?'brakeLineF':'brakeLineB')+tail,chrome,[[x,.38,.78*s],[x-.165,.327,.6*s],[x-.17,.321,.204*s],[-.649,.251,s*.231]],.009,5);
    }
   }
   for(let s of [-1,1]){
     tube('floor',steel,[[-1.788,.217,s*.391],[-.808,.204,s*.487],[.689,.204,s*.487],[1.332,.216,s*.383],[1.972,.231,s*.383]],.069,8)
   }
   box('fuelTank','#494c50',[.823,.297,0],[.698,.222,.894],.091);
   for(let z of [-.244,.244])box('fuelTank',silver,[.824,.297,z],[.715,.239,.042],.014);
   cylinder('steerGear',chrome,[-1.136,.376,-.72],[-1.136,.376,.72],.023);
   cylinder('steerGear',steel,[-1.136,.376,-.441],[-1.136,.376,.441],.054);
   box('gearbox',silver,[-1.402,.439,.229],[.443,.354,.346],.089);
   box('short',steel,[-1.487,.511,-.133],[.502,.51,.517],.06);
   for(let k=0;k<4;k++)cylinder('short',silver,[-1.486,.691,-.321+k*.125],[-1.486,.794,-.321+k*.125],.059);
   tube('exPipe','#958675',[[-1.497,.251,-.107],[-.921,.295,-.121],[-.36,.19,-.154],[.29,.183,-.146],[.549,.157,-.192],[1.432,.108,-.158],[1.764,.185,.253]],.039,12);
   cylinder('exPipe',chrome,[-.601,.214,-.154],[.058,.195,-.154],.083);
   box('exhaust',silver,[1.813,.211,.263],[.534,.217,.388],.093);
   cylinder('exhaust',chrome,[1.844,.211,.353],[2.36,.201,.353],.053);
   cylinder('exhaust',ink,[2.352,.201,.353],[2.364,.201,.353],.043)
 }
 function cabinView(){
   const pewter='#9e9692',fabric='8d8378',leather='aea195';
   box('carpet',trim,[0,.202,0],[2.826,.101,1.595],.045);
   for(let s of [-1,1]){
     let z=s*.409,tail=s>0?'L':'R',id='seat'+tail;
     box('carpet',seat,[-.741,.252,z],[.794,.033,.538],.015);
     for(let d of [-1,1])box(id,steel,[-.198,.299,z+.168*d],[.741,.067,.048],.014);
     box(id,fabric,[-.209,.411,z],[.628,.189,.568],.079);
     box(id,leather,[-.243,.487,z],[.479,.051,.401],.018);
     const tilt=([x,y,z])=>[x*.98+.19*y,y*.98-.19*x,z];
     box(id,fabric,[.085,.763,z],[.192,.675,.546],.084,tilt);
     box(id,leather,[-.008,.77,z],[.041,.529,.366],.019,tilt);
     for(let j of [-1,1]){
       box(id,leather,[-.216,.481,z+.234*j],[.527,.107,.122],.049);
       box(id,fabric,[.004,.778,z+.221*j],[.143,.609,.117],.052,tilt);
       cylinder(id,chrome,[.137,1.035,z+j*.078],[.167,1.186,z+j*.078],.012)
     }
     box(id,leather,[.175,1.214,z],[.173,.199,.299],.068,tilt);
     const buckleZ=toyota?s*.136:z-.3*s;
     box('belt'+tail,black,[toyota?-.077:-.002,toyota?.527:.467,buckleZ],[.061,.115,.044],.016);
     box('belt'+tail,red,[toyota?-.067:.008,toyota?.584:.524,buckleZ],[.043,.018,.041],.007);
     box('trimDoor'+tail,trim,[-.375,.589,.804*s],[1.398,.473,.092],.046);
     box('trimDoor'+tail,seat,[-.27,.603,.754*s],[.683,.11,.102],.033);
     cylinder('speaker',seal,[-.81,.501,.751*s],[-.81,.501,.731*s],.101,24);
     cylinder('speaker',black,[-.81,.501,.731*s],[-.81,.501,.72*s],.078,24)
   }
   box('backSeat',fabric,[.856,.392,0],[.621,.315,1.478],.112);
   box('backSeat',leather,[1.184,.715,0],[.265,.693,1.484],.11);
   for(let z of [-.464,0,.464]){
     box('backSeat',fabric,[1.061,.787,z],[.118,.51,.41],.051);
     box('backSeat',leather,[1.208,1.066,z],[.189,.215,.297],.084);
     box('backSeat',leather,[.824,.531,z],[.53,.091,.407],.043)
   }
   box('console',trim,[-.313,.45,0],[1.202,.27,.221],.047);
   box('console',seat,[.052,.62,0],[.456,.094,.197],.032);
   box('lever',pewter,[-.649,.588,0],[.271,.034,.174],.017);
   cylinder('lever',chrome,[-.63,.57,0],[-.587,.73,0],.016);
   box('lever',black,[-.58,.756,0],[.09,.089,.074],.032);
   cylinder('handbrake',seal,[-.14,.561,.082],[-.417,.677,.082],.022);
   box('dash',trim,[-1.119,.713,0],[.528,.445,1.583],.114);
   box('dash',seal,[-1.129,.911,0],[.538,.087,1.577],.041);
   box('cluster',black,[-.972,.942,.408],[.295,.16,.449],.079);
   for(let z of [.321,.496]){
     cylinder('cluster',chrome,[-.844,.916,z],[-.812,.916,z],.079);
     cylinder('cluster',black,[-.812,.916,z],[-.807,.916,z],.071);
     tube('cluster',red,[[-.8,.91,z],[-.8,.94,z-.049]],.006)
   }
   box('audio',silver,[-.855,.853,0],[.098,.187,.382],.019);
   box('audio',black,[-.801,.866,0],[.018,.127,.27],.006);
   box('hvac',steel,[-.835,.657,0],[.111,.17,.364],.025);
   for(let z of [-.107,0,.107])cylinder('hvac',rubber,[-.79,.672,z],[-.745,.672,z],.04);
   for(let z of [-.639,.647])for(let i=0;i<6;i++)box('vent',black,[-1.035+.016*i,.964,z],[.008,.009,.137],0);
   cylinder('column',rubber,[-.986,.658,.399],[-.645,.853,.399],.044);
   tube('steering',rubber,seq(50,t=>[-.655-.058*cos(t*TAU),.852+.175*cos(t*TAU),.4+.186*sin(t*TAU)]),.022,10);
   box('steering',seal,[-.651,.852,.399],[.057,.066,.339],.026);
   box('steering',rubber,[-.635,.821,.399],[.103,.174,.164],.046);
   logo('steering',(z,y)=>[-.579,.847+y,.4+z],.032,chrome);
   box('brakePedal',seal,[-.959,.374,.426],[.051,.092,.14],.014);
   box('gasPedal',rubber,[-.973,.367,.259],[.041,.178,.074],.014)
 }

 if(mode==='exterior'){
   if(toyota)root.makeYarisBody({mesh,tube,oval,box,cap,cylinder,seq,curve,mix,add,logo,wx,wy,paint,glass,chrome,black,ink,seal,steel,silver,amber,white});
   else exterior();
 }
 if(mode==='engine')engineBay();
 if(mode==='chassis')chassis();
 if(mode==='cabin')cabinView();
 if(toyota&&mode!=='exterior'){
   // Smaller saloon packaging, narrower track and transverse four cylinder.
   const scale={chassis:[2.55/2.75,.94,.93],cabin:[.93,1,.92],engine:[.93,.96,.91]}[mode];
   for(let i=0;i<vertices.length;i+=8)for(let k=0;k<3;k++)vertices[i+k]*=scale[k];
 }
 return {toyota,names,ids,colors,v:new Float32Array(vertices),t:new Uint32Array(triangles)};
}
root.buildGalant=build;
})(typeof window==='undefined'?globalThis:window);
