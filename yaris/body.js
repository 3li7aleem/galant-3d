/* NCP150L saloon. Parametric panel mesh in metres, nose at -X and driver at +Z.
   The roof, doors, handles, optics and inserts have separate picking IDs. */
window.makeYarisBody=function makeYarisBody(k){
'use strict';
const {mesh,tube,oval,box,cap,cylinder,seq,curve,mix,add,logo,wx,wy,paint,glass,chrome,black,ink,seal,steel,silver,amber,white}=k;
const {PI,sin,cos,min,max,abs,sqrt,exp}=Math,TAU=2*PI;
const rubber='191b1e',light='#dee2e5',shadow='454543',rim='#c4c6c9',grey='#6d7176',red='#c01a20';
function wheel(x,s){
 const end=x<0?'F':'B',ri='rim'+end,ti='tire'+end;
 const at=(a,r,d)=>[x+r*cos(a),max(.001,wy+r*sin(a)),s*(.735+d)];
 const lathe=(key,c,profile,n=68)=>mesh(key,c,n,profile.length-1,(u,v)=>at(u*TAU,...profile[Math.round(v*(profile.length-1))]));
 const flat=(key,c,r,d0,d1)=>cylinder(key,c,at(0,0,d0),at(0,0,d1),r,44);
 lathe(ti,rubber,[[.188,-.067],[.23,-.094],[.268,-.094],[.29,-.085],[.302,-.073],[.304,.071],[.302,.077],[.296,.084],[.286,.09],[.271,.094],[.245,.097],[.225,.095],[.21,.091],[.203,.088],[.191,.08],[.188,-.067]]);
 for(let d of [-.054,-.017,.017,.054])lathe(ti,ink,[[.304,d-.004],[.305,d],[.304,d+.004]]);
 for(let i=0;i<60;i++)for(let d of [-1,1]){
    mesh(ti,'0c0d10',1,3,(u,v)=>at(TAU*i/60+.023*u+.05*v,.305-.019*v**4,d*(.045+.046*v)));
 }
 for(const [r,d] of [[.209,.091],[.213,.094],[.226,.096],[.263,.096],[.27,.095],[.281,.093]]){
    lathe(ti,'27272a',[[r-.001,d-.001],[r,d+.001],[r+.001,d-.002]]);
 }
 lathe(ri,steel,[[.173,-.074],[.189,-.08],[.198,.073],[.18,.081],[.172,.078],[.173,-.074]]);
 lathe(ri,rim,[[.174,.07],[.18,.085],[.189,.092],[.197,.091],[.201,.086],[.203,.078]]);
 flat(ri,'#656460',.13,-.03,.015); flat(ri,steel,.07,0,.047);
 flat(ri,grey,.064,.038,.085);
 for(let i=0;i<8;i++){
   const a=TAU*i/8+PI*.5;
   const spoke=(u,v,d=0)=>at(a+(.53-.32*u)*(v-.5)+.035*u,.038+u*.15,.09+.014*sin(PI*u)-.004*u-.012*(2*v-1)**2+d);
   mesh(ri,rim,9,6,(u,v)=>spoke(u,v));
   for(let v of [0,1])mesh(ri,grey,8,1,(u,w)=>spoke(u,v,-.034*w));
   if(i%2)continue;
   const b=a+.38;
   cylinder(ri,black,at(b,.049,.078),at(b,.049,.089),.014,12);
   cylinder(ri,chrome,at(b,.049,.088),at(b,.049,.097),.009,6);
 }
 flat('cap',chrome,.035,.085,.098);flat('cap',grey,.029,.096,.1);
 logo('cap',(a,b)=>[x+a,wy+b,s*.837],.022,light);
}
const first=-1.812,last=1.921;
const top=x=>curve([[-1.82,.769],[-1.45,.866],[-.967,.945],[-.668,.952],[.08,.981],[.962,1.034],[1.365,1.05],[1.93,1.032]],x);
const width=x=>curve([[-1.82,.779],[-1.54,.83],[-1.33,.847],[-.9,.846],[-.31,.842],[.42,.845],[1.12,.85],[1.48,.846],[1.92,.798]],x);
const edge=(x,y)=>{
 const h=y/top(x),line=top(x)*.81+.026*x;
 return width(x)+curve([[.15,-.061],[.209,-.022],[.245,-.014],[.377,-.019],[.639,.003],[.78,.005],[.91,-.004],[1,-.041]],h)
  +.007*exp(-(((y-line)/.032)**2))-.003*exp(-(((y-line+.051)/.056)**2))-.009*exp(-(((y-(.302+.038*x))/.044)**2));
};
const deck=(x,u)=>[x,top(x)+.049*(1-u*u)+.011*exp(-(((abs(u)-.76)/.089)**2)),edge(x,top(x))*u];
const low=x=>{let d=min(...wx.map(a=>abs(x-a)));return d<=.347?wy+sqrt(max(0,.347**2-d*d)):.161};
box('floor',ink,[.014,.196,0],[3.77,.082,1.37],.038);

for(const s of [-1,1]){
 const side=s>0?'L':'R', at=(x,y,d=0)=>[x,y,s*(edge(x,y)+d)];
 const seam=(key,points,r=.0027)=>tube(key,'302f2d',points,r,5);
 const front=y=>-.798-.063*(y-.47)**2+.014*sin(PI*y);
 const middle=y=>.226-.046*sin(PI*(y-.24))+.008*y;
 const rear=y=>.887+.257*Math.min(1,(y-.23)*2.14)-.153*Math.max(0,(y-.72)*3)**2;
 const splits=[first,...wx.flatMap(x=>[x-.347,x+.347]),-.947,-.797,.211,.877,1.635,last].sort((a,b)=>a-b);
 for(let j=0;j<splits.length-1;j++){
   let a=splits[j],b=splits[j+1],m=(a+b)/2,n=max(4,Math.ceil((b-a)*49));
   for(let i=0;i<n;i++){
     let A=mix(a,b,i/n),B=mix(a,b,(i+1)/n),X=(A+B)*.5;
     let minY=low(X),maxY=top(X);
     let onArch=wx.some(c=>abs(m-c)<.347);
     const pt=(u,v)=>{let x=mix(A,B,u);return at(x,mix(onArch?low(x):.161,top(x),v))};
     for(let row=0;row<34;){
       const name=q=>{let y=mix(minY,maxY,(q+.5)/34);
        if(y<.218&&X>-.99&&X<.872)return 'sill'+side;
        return X<front(y)?'fender'+side:X<middle(y)?'doorF'+side:X<rear(y)?'doorB'+side:'quarter'+side};
       const id=name(row);let stop=row+1;
       while(stop<34&&name(stop)===id)stop++;
       mesh(id,paint,1,stop-row,(u,v)=>pt(u,mix(row,stop,v)/34),(x,y)=>{
         const dx=(edge(x+.003,y)-edge(x-.003,y))/.006,dy=(edge(x,y+.003)-edge(x,y-.003))/.006;
         return [-dx,-dy,s]
       });
       row=stop;
     }
   }
 }
 for(let [i,x] of wx.entries()){
    const id=(i?'quarter':'fender')+side;
    const arc=(u,r,d)=>at(x+r*cos(PI*u),wy+r*sin(PI*u),d);
    mesh(id,ink,62,2,(u,v)=>arc(u,.35-.024*v,-.114*v));
    mesh(id,paint,62,7,(u,v)=>arc(u,.345+.038*v,.005*(1-v*v)));
    seam(id,seq(54,u=>arc(u,.345,.003)),.0033);
    for(let sign of [-1,1]){
      mesh(id,paint,4,4,(u,v)=>at(x+(.345+.037*u)*sign,mix(.161,wy,v),.007*(1-u*u)));
      mesh(id,black,1,2,(u,v)=>at(x+.346*sign,mix(.161,wy,v),-.11*u))
    }
    oval(id,'0a0a0b',[x,.307,s*.636],[.369,.362,.075],38,26);
    wheel(x,s);
 }
 for(let [name,fn,base] of [['doorF',front,.22],['doorF',middle,.22],['doorB',rear,.237]]){
    let pts=seq(48,u=>{let y=mix(base,top(fn(1)),u);return at(fn(y),y,.002)});
    seam(name+side,pts);
 }
 seam('sill'+side,seq(44,u=>at(mix(-.8,.886,u),.22+.013*u,.003)));
 for(let [id,x] of [['handleF',.045],['handleB',.898]]){
    const y=top(x)-.111;
    oval(id+side,'!a9a7a3',at(x,y,.002),[.064,.042,.007]);
    oval(id+side,paint,at(x,y+.003,.015),[.092,.019,.022],26,10);
    seam(id+side,[at(x+.046,y-.009,.032),at(x+.046,y+.018,.032)],.0017);
 }
 if(s>0){
   seam('fuel',seq(52,u=>at(1.278+.083*cos(u*TAU),.82+.09*sin(u*TAU),.002)),.0023);
 }
}
for(let [id,a,b] of [['hood',first,-.97],['roof',-.97,1.57],['trunk',1.57,last]])mesh(id,paint,38,52,(u,v)=>deck(mix(a,b,u),2*v-1));
for(let s of [-1,1]){
  for(let [id,a,b] of [['hood',first,-.965],['trunk',1.55,last]]){
   tube(id,'373636',seq(38,u=>add(deck(mix(a,b,u),s*(id==='hood'?.63+.25*u:.78)),[0,.002,0])),.0026)
  }
}

// Roof and curved glazing share the same boundaries at each station.
const ry=x=>curve([[-.986,.946],[-.819,1.054],[-.349,1.343],[-.145,1.412],[.165,1.447],[.636,1.444],[.89,1.414],[1.065,1.362],[1.425,1.151],[1.655,1.032]],x);
const rz=x=>curve([[-.986,.779],[-.803,.76],[-.229,.626],[.053,.612],[.736,.613],[1.104,.639],[1.606,.794]],x);
const pane=(x,u)=>[x,ry(x)+.046*(1-u*u),u*rz(x)];
const frontEdge=u=>-.984+.099*u*u;
const backEdge=u=>1.644-.068*u*u;
for(const [id,a,b] of [['wind',-.984,-.225],['roof',-.225,.989],['rearGlass',.989,1.644]]){
 const window=id!=='roof';
 const at=(t,u)=>pane(mix(id==='wind'?frontEdge(u):a,id==='rearGlass'?backEdge(u):b,t),u*(window?.942:1));
 mesh(id,window?glass:paint,32,48,(u,v)=>at(u,v*2-1));
 if(window){
    for(let t of [0,1])tube(id,black,seq(42,u=>at(t,1.979*u-.9895)),.007);
    for(let s of [1,-1]){
      mesh(id==='wind'?'pillar'+(s>0?'L':'R'):'quarter'+(s>0?'L':'R'),paint,22,4,(u,v)=>pane(mix(a,b,u),s*(1-.06*v)));
      tube(id,seal,seq(30,t=>at(t,s*.999)),.005);
    }
    if(id==='rearGlass')for(let i=1;i<=9;i++)tube(id,'594438',seq(26,u=>add(at(.089*i,.91*(2*u-1)),[0,.002,0])),.0009,4);
 }else for(let s of [-1,1])tube('trim'+(s>0?'L':'R'),seal,seq(30,u=>add(at(u,s*.94),[0,.001,0])),.004);
}
oval('antenna',seal,[.812,1.481,0],[.062,.019,.036]);
tube('antenna',rubber,[[.817,1.49,0],[.94,1.654,0]],.006);
for(let s of [-1,1]){
 const side=s===1?'L':'R', pillar='pillar'+side;
 const cabin=(x,v,d=0)=>[x,mix(top(x),max(top(x)+.003,ry(x)),v),s*(mix(edge(x,top(x)),rz(x),v)+.027*sin(v*PI)+d)];
 const base=(x,v)=>cabin(x,v,.001);
 mesh(pillar,paint,65,15,(u,v)=>cabin(mix(-.984,1.644,u),v));
 for(let i=0;i<2;i++){
    const id=i?'quarter'+side:pillar;
    tube(id,paint,seq(35,t=>pane(i?mix(.987,1.619,t):mix(-.94,-.219,t),s)),.015,9)
 }
 tube('roof',paint,seq(42,t=>pane(mix(-.225,1,t),s)),.015,10);
 const hi=x=>min(.921,max(.035,(ry(x)-top(x)-.061-.302*max(0,x-.94)-1.29*max(0,x-1.139)**2)/(ry(x)-top(x))));
 const border=(x,u)=>cabin(x,mix(.029,hi(x),u),.009);
 for(const [a,b,id,c] of [[-.79,-.552,pillar,black],[-.552,.140,'winF'+side,glass],[.14,.24,pillar,black],[.24,.986,'winB'+side,glass],[.986,1.008,'winB'+side,seal],[1.008,1.264,'fixed'+side,glass]]){
    mesh(id,c,31,14,(u,v)=>border(mix(a,b,u)-.039*v,v));
 }
 for(let v of [0,1])tube('trim'+side,black,seq(76,u=>border(mix(-.79,1.264,u)-.039*v,v)),.009);
 tube('trim'+side,chrome,seq(64,u=>cabin(mix(-.783,1.264,u),.012,.011)),.004);
 tube(pillar,seal,seq(26,u=>border(.189-.039*u,u)),.003);
 const m='mirror'+side;
 tube(m,black,[[-.682,.977,s*.793],[-.63,1.003,s*.927]],.033,10);
 oval(m,black,[-.63,1.066,s*.94],[.091,.071,.139],24,14);
 oval(m,paint,[-.643,1.082,s*.938],[.09,.063,.139],24,14);
 oval(m,glass,[-.554,1.069,s*.943],[.025,.057,.116]);
 tube('signal'+side,light,seq(16,t=>[-.641-.088*cos(t*1.39),1.055+.004*t,s*(.945+.14*sin(t*1.39))]),.004);
 const wiper=s>0?'wiper':'wiperR',z0=s>0?-.03:-.874;
 tube(wiper,rubber,seq(26,t=>add(pane(-.902+.032*t+.074*(z0+.84*t)**2,z0+.84*t),[0,.012,0])),.008,7);
 tube(wiper,black,[add(pane(-.908,z0+.192),[0,.011,0]),add(pane(-.873,z0+.551),[0,.022,0])],.006);
}

// Round bumper corners, wraparound lights and layered trim.
for(const dir of [-1,1]){
  const front=dir<0,x=front?first:last,id=front?'bumperF':'bumperB',lid=front?'hood':'trunk',split=front?.678:.564;
  const face=(z,y,d=0)=>{
    const t=min(1,abs(z)/edge(x,y)),r=(front?.397:.286)*(1-t**(front?4.85:4.2));
    const radius=front?curve([[.16,-.058],[.21,-.022],[.249,-.016],[.344,-.008],[.518,.01],[.582,.002],[.675,-.011],[.89,-.043]],y):curve([[.16,-.113],[.295,-.035],[.49,-.002],[.552,0],[.63,-.073],[.718,-.101],[.97,-.061],[1.096,-.075]],y);
    return [x+dir*(r+radius*(1-t**3)+d),y,z];
  };
  mesh(id,paint,72,24,(u,v)=>{let y=mix(.162,split,v);return face(edge(x,y)*(2*u-1),y)});
  mesh(lid,paint,72,18,(u,v)=>{let z=2*u-1,y=mix(split,deck(x,z)[1]-(front?.063:.018)*(1-z*z),v);return face(edge(x,min(top(x),y))*z,y)});
  mesh(lid,paint,72,18,(u,v)=>{
     let t=2*u-1,[X,Y,Z]=deck(x,t),h=(front?.063:.018)*(1-t*t),last=face(Z,Y-h);
     return [mix(x,last[0],v),Y-h*(front?.63*v+.37*v**6:v**3),Z]
  });
  if(front)for(let s of [-1,1])tube(lid,'343331',seq(28,t=>{
    let [X,Y,Z]=deck(x,s*.63),h=.063*(1-.63**2);
    return [mix(x,face(Z,Y-h)[0],t),Y-h*(.63*t+.37*t**6)+.002,Z]
  }),.0026);
  function insert(key,c,coords,d=.016,out=null,width=.005){
    const points=coords.flatMap(([a,b],i)=>{const [x,y]=coords[(i+1)%coords.length];return seq(7,u=>[mix(a,x,u),mix(b,y,u)]).slice(0,-1)});
    const [A,B]=coords.reduce(([a,b],[x,y])=>[a+x/coords.length,b+y/coords.length],[0,0]);
    mesh(key,c,points.length,8,(u,v)=>{
       const [z,y]=points[Math.round(points.length*u)%points.length];
       return face(mix(A,z,v),mix(B,y,v),d);
    });
    if(out)tube(key,out,points.map(([z,y])=>face(z,y,d+.001)),width,6,true)
  }
  function ovalFace(key,c,z,y,w,h,d){
    mesh(key,c,36,7,(u,v)=>face(z+w*cos(u*TAU)*v,y+h*sin(u*TAU)*v,d+.004*(1-v*v)))
  }
  if(front){
    insert('grille',ink,[[-.471,.729],[-.403,.619],[0,.579],[.403,.619],[.471,.729],[0,.762]],.015,steel,.006);
    for(let i=0;i<3;i++)tube('grille',seal,seq(50,u=>face((2*u-1)*(.382+.014*i),.598+i*.023+.033*(2*u-1)**2,.023)),.005);
    mesh('grille',chrome,62,8,(u,v)=>{
      const t=2*u-1;
      return face(t*(.418+v*.051),.664+.052*v+.014*t*t-.028*(1-v)*cos(t*PI*.7),.03+.01*sin(v*PI))
    });
    tube('grille',light,seq(56,u=>face((2*u-1)*.45,.714+.011*(2*u-1)**2,.038)),.005);
    ovalFace('badge',black,0,.646,.108,.079,.054);
    logo('badge',(a,b)=>face(a,.646+b,.065),.102,light);
    insert('lower',ink,[[-.515,.219],[-.508,.276],[-.335,.498],[-.289,.522],[0,.529],[.289,.522],[.335,.498],[.508,.276],[.515,.219],[0,.211]],.018,seal,.01);
    for(let i=0;i<7;i++){
      const w=.49-i*.0265;
      tube('lower',rubber,seq(56,u=>face(w*(u*2-1),.24+i*.041,.029)),.011,7);
      tube('lower',grey,seq(56,u=>face(w*(u*2-1),.248+i*.041,.037)),.0026,4);
    }
    insert('lower',rubber,[[-.444,.328],[.444,.328],[.36,.447],[-.36,.447]],.044);
    insert('plate','111214',[[-.208,.327],[.208,.327],[.208,.462],[-.208,.462]],.055,steel,.004);
    for(let s of [-1,1]){
      const t=s>0?'L':'R',lamp='lamp'+t,fog='fog'+t;
      const draw=(key,c,pts,...args)=>insert(key,c,pts.map(([a,b])=>[a*s,b]),...args);
      // Outer tip follows the fender. Focus reflector, signal, polished upper brow.
      draw(lamp,steel,[[.347,.622],[.43,.722],[.645,.741],[.739,.746],[.772,.713],[.737,.598],[.497,.565],[.423,.562]],.022,seal,.006);
      draw(lamp,light,[[.384,.623],[.466,.703],[.66,.71],[.712,.675],[.666,.594],[.431,.572]],.026);
      for(const [z,r] of [[.562,.072],[.661,.053]]){
        for(let [sc,c,d] of [[1.15,steel,.029],[1.04,light,.033],[.88,grey,.035],[.8,light,.037],[.36,chrome,.039],[.19,steel,.041]]){
           ovalFace(lamp,c,z*s,.641,r*sc,r*sc*.79,d)
        }
      }
      for(let i=0;i<14;i++){
        const z=.496+i*.0145,y=.638+.015*cos(i*1.6);
        tube(lamp,i%3===0?chrome:light,seq(8,t=>face(s*(z+.013*t),y+.025*t,.044)),.0026,4)
      }
      draw(lamp,'#ad671c',[[.39,.613],[.448,.662],[.487,.598],[.435,.576]],.037);
      ovalFace(lamp,amber,.439*s,.615,.022,.018,.043);
      draw(lamp,light,[[.419,.689],[.454,.715],[.709,.715],[.762,.694],[.693,.687],[.567,.696]],.036);
      draw(fog,'16191c',[[.519,.338],[.62,.38],[.707,.382],[.702,.27],[.587,.253],[.55,.278]],.019,steel,.004);
      for(let [r,c,d] of [[.057,seal,.029],[.047,chrome,.035],[.037,grey,.041],[.028,light,.046]]){
          ovalFace(fog,c,.633*s,.317,r*.718,r,d)
      }
    }
  }else{

    tube('trunk',shadow,seq(48,u=>face(.928*(u-.5),.573,.004)),.003);
    for(let s of [-1,1]){
       let side=s>0?'L':'R',tail='tail'+side;
       const draw=(key,c,pts,...args)=>insert(key,c,pts.map(([a,b])=>[s*a,b]),...args);
       tube('trunk',seal,seq(32,u=>face(s*(.462-.079*u),.573+.441*u,.004)),.0026);
       draw(tail,'#89141a',[[.392,.915],[.602,.965],[.787,.956],[.768,.872],[.713,.802],[.429,.725]],.025,seal,.005);
       draw(tail,red,[[.4,.907],[.612,.951],[.782,.948],[.754,.884],[.696,.816],[.439,.74]],.031);
       draw(tail,light,[[.408,.874],[.755,.912],[.722,.851],[.427,.802]],.041);
       for(let i=0;i<3;i++)tube(tail,i===0?chrome:grey,seq(24,t=>face(s*(.422+.302*t),.816+.022*i+.04*t,.045)),.0035);
       tube(tail,'#f54936',seq(34,t=>face(s*(.428+.323*t),.902+.041*t,.042)),.006);
       for(let i=0;i<9;i++)tube(tail,'#ae0d18',seq(8,t=>face(s*(.456+.027*i+.012*t),.759+.0061*i+.045*t,.039)),.003);
       draw('reflect'+side,red,[[.548,.272],[.594,.307],[.724,.315],[.687,.269]],.013,seal,.004);
    }
    insert('garnish',chrome,[[-.413,.879],[.413,.879],[.419,.914],[-.419,.914]],.037,steel,.003);
    insert('rearPlate','131417',[[-.221,.659],[.221,.659],[.221,.789],[-.221,.789]],.033,seal,.004);
    ovalFace('emblem',grey,0,.975,.078,.051,.021);
    logo('emblem',(a,b)=>face(a,.975+b,.033),.077,light);
    cylinder('exhaust',steel,[1.77,.159,-.42],[2.114,.159,-.42],.039);
    cylinder('exhaust',ink,[2.113,.159,-.42],[2.119,.159,-.42],.031);
  }
}
};
