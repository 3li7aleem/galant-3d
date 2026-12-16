/* Portable 3D rasterizer. The same Z buffer that resolves hidden surfaces
   supplies the selectable component at every pixel. No network or GPU dependency. */
(function (root) {
'use strict';
const {sin,cos,abs,min,max,sqrt,floor,ceil,pow,round}=Math;
function cameraPose(cam,w,h) {
 let c=cos(cam.a),s=sin(cam.a),b=sin(cam.e),j=cos(cam.e);
 const X=s*j,Y=b,Z=c*j, d=cam.d, f=min(w/cam.fit[0],h/cam.fit[1])*cam.zoom*d;
 const [ox,oy,oz]=cam.focus, H=h*.5+(cam.shiftY||0)*h, W=w*.5+(cam.shiftX||0)*w;
 function project([x,y,z]){
   x-=ox;y-=oy;z-=oz;
   let depth=d-X*x-Y*y-Z*z,scale=f/depth;
   return [W+(x*c-z*s)*scale,H-(y*j-b*(x*s+z*c))*scale,depth]
 }
 return {project,c,s,b,j,X,Y,Z,d,f,ox,oy,oz,W,H}
}
function newFrame(w,h){
 const rgba=new Uint8ClampedArray(w*h*4),packed=new Uint32Array(rgba.buffer);
 return {w,h,rgba,packed,zbuf:new Float32Array(w*h),pick:new Uint8Array(w*h)}
}
const band=(x,a,b)=>max(0,1-abs(x-a)/b);
function render(model,cam,frame,active='',hover=''){
 const {w,h,packed,zbuf,pick}=frame,{v,t,colors,names,ids}=model;
 const {project,c,s,b,j,X,Y,Z,d,f,ox,oy,oz,W,H}=cameraPose(cam,w,h),A=ids[active],B=ids[hover];
 const n=v.length/8;
 const tmp=model.tmp||(model.tmp=new Float32Array(n*6));
 packed.fill(0);zbuf.fill(0);pick.fill(0);
 for(let i=0,k=0;i<v.length;i+=8,k+=6){
   const x=v[i]-ox,y=v[i+1]-oy,z=v[i+2]-oz,sx=x*c-z*s,za=x*s+z*c,sy=y*j-b*za;
   let depth=d-X*x-Y*y-Z*z,scale=f/depth;
   tmp[k]=W+sx*scale;tmp[k+1]=H-sy*scale;tmp[k+2]=1/depth;
   let nx=v[i+3],ny=v[i+4],nz=v[i+5];
   let lx=X*d-x,ly=Y*d-y,lz=Z*d-z,il=1/sqrt(lx*lx+ly*ly+lz*lz);
   lx*=il;ly*=il;lz*=il;
   let NV=nx*lx+ny*ly+nz*lz;
   if(NV<0){nx=-nx;ny=-ny;nz=-nz;NV=-NV}
   let ry=ny*NV*2-ly,rx=nx*NV*2-lx,rz=nz*NV*2-lz;
   const col=colors[v[i+6]],type=col[3],id=v[i+7],e=1-NV,fres=e*e*e;
   let diff=max(0,-nx*.38+ny*.83+nz*.4), spec=0;
   let bright=.52+.45*diff+.21*ny;
   const glow=band(ry,.76-.12*rx,.16),bar=band(ry,.32+.15*rx,.049),horizon=band(ry,.07,.047);
   if(model.toyota&&type===1){
     // Soft light boxes, grey cyclorama and a narrow strip of reflected floor.
     bright=.696+.207*ny+.128*diff+.042*fres+.042*rx;
     bright+=.08*band(ry,.46,.45)+.066*band(ry,-.38,.28)-.074*band(ry,-.13,.174);
     spec=9*glow+24*bar+6*horizon+fres*22+14*band(rx-.24*rz,.29,.26)*band(ry,.43,.58);
     if(bright>.91)bright=.91+(bright-.91)*.36;
   }else if(model.toyota&&type===2){
     bright=.83+.24*ny+.54*diff;
     spec=3+30*max(0,ry)+9*band(rx,.4,.6)+13*band(rz,.72,.4)+fres*37;
     spec+=24*band(rx+.47*ry,.16,.16)*band(ry,.69,.74)+12*band(rz-.8*ry,-.22,.17);
     const pos=v[i]+.41*v[i+1],head=band(pos,.28,.195)+band(pos,1.23,.26);
     spec-=13*head*band(v[i+1],1.149,.22);
   }else if(type===1){
     bright=.51+.25*ny+.24*diff+.21*fres+.1*rx;
     bright+=.25*band(ry,.36,.4)+.18*band(ry,-.62,.43)-.18*band(ry,-.18,.22);
     spec=glow*42+bar*53+horizon*15+max(0,ry-.91)*250+fres*29;
     spec+=band(rx+.19*ry,.43,.16)*band(ry,.2,.97)*23;
   }else if(type===2){
     bright=.49+.16*ny+.42*ry+.12*rx;
     spec=3+26*max(0,ry)+fres*55+band(ry+.34*rx,.94,.21)*22+band(rx-.39*ry,-.15,.59)*9+band(rx+.18*rz,.55,.14)*14+band(ry-.6*rx,.86,.072)*11;
   }else if(type===3){
     bright=.52+.30*diff+.16*ny+.25*band(ry,.32,.54)+.16*band(ry,-.61,.21);
     spec=110*glow+68*bar+52*horizon+37*fres+54*band(ry,.92,.21);
     if(col[0]>col[2]*2)spec*=.37;
   }else{
     spec=8*fres+3*glow;
   }
   const occ=.58+.42*min(1,max(0,(v[i+1]+.02)*2.6));
   let R=(col[0]*bright+spec)*occ,G=(col[1]*bright+spec)*occ,Bl=(col[2]*bright+spec*1.025)*occ;
   if(id===A||id===B){
     const w=model.toyota?(id===B?.21:.085):(id===B?.32:.18);
     R=R*(1-w)+w*255+12;G=G*(1-w)+w*55;Bl=Bl*(1-w)+w*32
   }
   tmp[k+3]=min(255,max(0,R));tmp[k+4]=min(255,max(0,G));tmp[k+5]=min(255,max(0,Bl));
 }
 for(let i=0;i<t.length;i+=3){
   const a=6*t[i],q=6*t[i+1],r=6*t[i+2];
   const ax=tmp[a],ay=tmp[a+1],bx=tmp[q],by=tmp[q+1],cx=tmp[r],cy=tmp[r+1];
   const abx=bx-ax,aby=by-ay,acx=cx-ax,acy=cy-ay,det=abx*acy-aby*acx;
   if(abs(det)<.004)continue;
   let x0=max(0,ceil(min(ax,bx,cx))),x1=min(w-1,floor(max(ax,bx,cx))),y0=max(0,ceil(min(ay,by,cy))),y1=min(h-1,floor(max(ay,by,cy)));
   if(x1<x0||y1<y0)continue;
   const A1=acy/det,A2=-acx/det,B1=-aby/det,B2=abx/det,id=v[t[i]*8+7];
   let aZ=tmp[a+2],bZ=tmp[q+2]-aZ,cZ=tmp[r+2]-aZ;
   for(let y=y0;y<=y1;y++){
    let p=y*w+x0,u=A1*(x0-ax)+A2*(y-ay),g=B1*(x0-ax)+B2*(y-ay);
    for(let x=x0;x<=x1;x++,p++,u+=A1,g+=B1){
     if(u<-.000002||g<-.000002||u+g>1.000002)continue;
     let z=aZ+u*bZ+g*cZ;
     if(z<=zbuf[p])continue;
     const m=1-u-g;
     const R=m*tmp[a+3]+u*tmp[q+3]+g*tmp[r+3],G=m*tmp[a+4]+u*tmp[q+4]+g*tmp[r+4],Bl=m*tmp[a+5]+u*tmp[q+5]+g*tmp[r+5];
     packed[p]=(255<<24)|((Bl+.5|0)<<16)|((G+.5|0)<<8)|(R+.5|0);
     zbuf[p]=z;pick[p]=id;
    }
   }
 }
 if(A||B){
   for(let p=w;p<pick.length-w;p++){
     let c=pick[p]; if((c!==A&&c!==B)||!c)continue;
     if(pick[p-1]!==c||pick[p+1]!==c||pick[p-w]!==c||pick[p+w]!==c)packed[p]=0xff3d50ff;
   }
 }
 frame.project=project;
 frame.hit=(x,y)=>names[pick[round(y)*w+round(x)]]||'';
 return frame;
}
const presets={
 exterior:{a:-.795,e:.229,d:9.8,focus:[-.22,.705,0],fit:[5.41,2.82],zoom:1},
 engine:{a:-1.29,e:.98,d:5,focus:[-.016,.41,0],fit:[2.42,1.85],zoom:1},
 chassis:{a:-.65,e:.55,d:8.7,focus:[-.1,.34,0],fit:[5.2,3.14],zoom:1},
 cabin:{a:.57,e:.73,d:6.4,focus:[0,.61,0],fit:[3.94,2.94],zoom:1}
};
root.Galant3D={render,newFrame,cameraPose,presets};
})(typeof window==='undefined'?globalThis:window);
