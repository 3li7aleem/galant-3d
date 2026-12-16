/* The two generated studio views are independent, fixed-angle illustrations.
   These contours follow their silhouettes in the original 1254 px coordinate system.
   They are only used in studio mode. Free orbit always renders actual mesh geometry. */
(function(root){
'use strict';
const front=[
 ['tireF','M95 494H295L245 593H101Z'],
 ['tireB','M965 399C1021 591 1171 588 1161 369L1122 299Z'],
 ['rimB',[1108,434,35,70,.087]],
 ['bumperF','M38 535L38 390L86 307L422 321L515 335L601 393L518 571L245 563Z'],
 ['hood','M90 313L120 267L310 192L597 211Q610 246 548 267L483 300L265 344L107 339Z'],
 ['roof','M279 200Q520 11 893 46Q1041 68 1128 181L832 186L538 166Z'],
 ['wind','M270 219Q379 130 485 81Q604 69 747 80L647 195Q630 223 582 225Z'],
 ['wiperR','M273 215L300 198L422 204L414 220Z'],
 ['wiper','M409 220L416 200L587 209L581 226Z'],
 ['grille','M95 304Q136 337 406 309L327 351L184 373L99 342Z'],
 ['badge',[185,357,24,24,0]],
 ['lower','M44 529L69 428Q82 394 95 396L268 403Q282 403 299 421L385 534L393 569L377 550L51 517Z'],
 ['plate','M115 427L239 433L238 495L114 487Z'],
 ['fogL','M403 484L469 463Q480 461 485 513Q485 531 431 526Q413 523 403 484Z'],
 ['lampR','M60 345Q75 291 116 284L102 307L106 343L79 364Z'],
 ['fenderL','M484 297Q494 277 574 256Q597 246 592 209L669 208L692 266L716 530L675 536L671 424L640 374L582 388L512 344Z'],
 ['quarterL','M988 83L1115 142L1186 202L1209 278L1160 369Q1110 243 1047 432L1027 463L956 380Z'],
 ['bumperB','M1146 316Q1151 304 1205 273L1226 408L1158 435Z'],
 ['sillL','M696 508L1039 435L1035 462L694 540Z'],
 ['pillarL','M548 245L603 215Q649 205 668 162L753 73L816 68L662 238Z'],
 ['doorFL','M669 216L785 86L881 92L903 204Q936 233 921 396L919 463L716 505Q706 505 705 462Q705 276 679 247Z'],
 ['doorBL','M879 88L986 97L1070 147L1087 213Q1095 280 1077 320L1032 427Q1026 440 1007 444L919 463L924 319Q925 221 904 205Z'],
 ['winFL','M642 252Q744 76 805 77L858 72L904 206Z'],
 ['winBL','M864 72Q925 72 976 93L1010 190L904 205Z'],
 ['fixedL','M976 93Q1047 121 1078 167L1071 184L1008 191Z'],
 ['trimL','M851 72L874 72L915 205L878 211Z'],
 ['handleFL',[899,281,29,19,-.14]],['handleBL',[1063,249,25,19,-.18]],
 ['mirrorL','M650 251L674 184L719 176Q807 170 805 213Q804 237 741 235Z'],
 ['fuel',[1121,249,14,27,-.28]],
 ['tailL','M1136 201L1187 189L1208 247L1182 249Z'],
 ['antenna','M865 56L885 32L897 35L882 59Z'],
 ['lampL','M302 357L334 321L415 305Q580 270 570 295L509 355L353 378Z'],
 ['tireF','M487 572L532 553Q538 381 630 357Q695 356 688 525Q676 643 575 635Q502 624 487 572Z'],
 ['rimF',[617,510,49,85,.06]],['cap',[617,509,11,17,.06]],['cap',[1109,434,8,12,.09]]
];

const back=[
 ['tireB','M942 1093L1166 1063L1136 1204L945 1203Z'],
 ['bumperF','M12 962L60 889L121 960L73 1080L12 1089Z'],
 ['fenderL','M55 910L154 806L259 830L209 1092L173 1069Q143 852 54 949Z'],
 ['hood','M55 883L188 807L214 840Z'],
 ['lampL','M37 912L58 868L112 858L55 916Z'],
 ['roof','M203 806Q329 626 745 643L899 669L1015 778L267 825Z'],
 ['quarterL','M585 661L722 688L831 802L870 966L703 1061L550 1140L467 1037L590 807Z'],
 ['doorFL','M181 936Q175 868 208 835L348 717L478 693L426 825Q380 883 405 1096L206 1076Q177 1076 181 936Z'],
 ['doorBL','M401 1086Q383 911 426 825L480 692L595 692L698 786L648 813Q626 859 624 888Q605 936 562 1001L533 1084Q529 1109 504 1106L405 1096Z'],
 ['winFL','M213 839Q362 677 482 684L429 826Z'],
 ['winBL','M482 684Q552 681 615 705L586 814L429 826Z'],
 ['fixedL','M615 705L698 781Q701 811 647 814L586 815Z'],
 ['trimL','M458 686L492 681L441 825L408 827Z'],
 ['sillL','M186 1074L513 1107L554 1064L567 1139L190 1103Z'],
 ['handleFL',[363,896,30,19,0]],['handleBL',[577,889,34,20,0]],
 ['mirrorL','M164 818Q168 785 232 780L231 844L169 841Z'],
 ['antenna','M762 672L799 623L811 633L787 678Z'],
 ['rearGlass','M684 694Q789 676 910 694L1090 791L808 797Q781 797 770 774Z'],
 ['bumperB','M672 997Q682 979 782 966Q827 955 799 908L1197 869L1252 994L1235 1098L742 1148Z'],
 ['trunk','M810 797L1084 781L1169 801L1205 852L1179 933Q1164 974 1141 974L980 984Q953 969 943 928L916 855L883 833Q870 810 810 805Z'],
 ['garnish','M919 863L1183 855L1179 871L925 881Z'],
 ['emblem',[1067,837,18,17,0]],
 ['rearPlate','M1004 891L1126 886L1129 945L1009 951Z'],
 ['tailL','M733 850Q746 823 914 853Q943 855 952 943L894 925L801 912Z'],
 ['tailR','M1174 849L1193 826L1220 903L1170 928Z'],
 ['reflectL','M850 1116L876 1089L945 1085L925 1110Z'],['reflectR','M1194 1063L1230 1054L1223 1078L1201 1083Z'],
 ['fuel',[676,899,23,35,.23]],
 ['tireF','M44 1102Q54 933 112 934Q169 934 185 1085L221 1109Q201 1177 91 1167Z'],
 ['rimF',[118,1061,39,74,-.06]],['cap',[118,1061,8,13,-.06]],
 ['tireB','M559 1137Q568 975 639 977Q697 969 735 1136L775 1167Q761 1253 643 1248Q566 1233 559 1137Z'],
 ['rimB',[642,1126,53,84,-.064]],['cap',[642,1124,10,18,0]]
];
root.YarisPhotos={front,back};

// Clickable showroom details. Coordinates refer to the two studio illustrations,
// never to catalogue pages. Each crop is purely visual and has no printed numbers.
const closeups={
 lampL:[427,336,446],lampR:[116,329,271],hood:[355,255,672],bumperF:[300,472,628],
 grille:[233,340,455],lower:[215,474,451],badge:[186,359,215],plate:[188,456,294],
 mirrorL:[738,204,294],wiper:[493,210,290],wiperR:[363,212,270],wind:[511,157,538],
 doorFL:[796,376,562],doorBL:[997,319,496],handleFL:[899,282,191],handleBL:[1057,250,175],
 winFL:[784,153,358],winBL:[942,143,322],fixedL:[1015,154,232],fenderL:[613,335,421],
 roof:[692,95,518],trimL:[868,132,289],pillarL:[708,161,328],fuel:[673,898,208],
 antenna:[780,672,233],tailL:[849,889,355],tailR:[1162,879,252],trunk:[1011,879,502],
 rearGlass:[866,745,471],garnish:[1050,856,432],emblem:[1068,836,193],rearPlate:[1066,917,254],
 bumperB:[978,1018,559],reflectL:[898,1100,204],reflectR:[1186,1068,151],
 rimF:[614,502,404],rimB:[650,1121,394],cap:[616,509,156]
};
root.YarisPhotos.detail=function(key){
 const box=closeups[key];if(!box)return '';
 let [x,y,w]=box;const h=w/2.15,back=y>631;
 x=Math.max(w/2,Math.min(1254-w/2,x));
 y=Math.max((back?631:0)+h/2,Math.min((back?1254:631)-h/2,y));
 return '<div class="detailCrop"><img alt="'+PARTS[key].name+' في العرض الواقعي" src="studio.webp" style="width:'+125400/w+'%;left:'+(50-x*100/w)+'%;top:'+(50-y*100/h)+'%"></div>';
};

root.makeStudio=function(refresh,fail){
 const source=new Image(),sheets={};
 source.onload=refresh;source.onerror=fail;source.src="studio.webp";
 function build(entries,ids,top,h){
   const layer=document.createElement('canvas');layer.width=1254;layer.height=h;
   const g=layer.getContext('2d',{willReadFrequently:true});
   const paths=[];
   g.translate(0,-top);
   for(let [key,geometry] of entries){
     const path=typeof geometry==='string'?new Path2D(geometry):new Path2D();
     if(Array.isArray(geometry))path.ellipse(...geometry,0,Math.PI*2);
     paths.push({path,key});g.fillStyle='rgb('+ids[key]+',0,0)';g.fill(path);
   }
   const colors=g.getImageData(0,0,1254,h).data;
   // Keep original alpha so a click in free space doesn't select the closest panel.
   g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1254,h);
   g.drawImage(source,0,top,1254,h,0,0,1254,h);
   let alpha;
   try{alpha=g.getImageData(0,0,1254,h).data}catch{}
   const map=new Uint8Array(h*1254);
   for(let i=0;i<map.length;i++){
     if(!alpha||alpha[4*i+3]>90)map[i]=colors[4*i];
   }
   return {map,paths}
 }
 function draw(which,ctx,frame,model,cam,selected,hover){
    if(!source.naturalWidth)return false;
    const {w,h,pick}=frame,rear=which==='back',top=rear?631:0,height=rear?623:631;
    const {map,paths}=sheets[which]||(sheets[which]=build(rear?back:front,model.ids,top,height));
    const ratio=Math.min(w*(cam.compact?.983:.908)/1254,h*.872/height)*cam.zoom;
    const left=(w-1254*ratio)/2+w*((cam.dx||0)+(cam.compact?0:.024)),y=(h-height*ratio)/2+(cam.dy||0)*h;
    ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(left,y);ctx.scale(ratio,ratio);
    function shadow(x,y,a,b,t,r){
      ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(a,b);
      let grad=ctx.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,'rgba(0,0,0,'+t+')');grad.addColorStop(.57,'rgba(0,0,0,'+t*.78+')');grad.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    if(rear){
      shadow(619,458,692,98,.90,.046);shadow(663,592,156,29,.96,0);
      shadow(135,514,122,25,.92,0);shadow(1045,551,162,34,.87,0);
    }else{
      shadow(585,532,634,94,.92,-.087);shadow(588,615,161,28,.98,0);
      shadow(1085,519,125,29,.99,0);shadow(191,579,159,28,.93,-.03);
    }
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(source,0,top,1254,height,0,0,1254,height);
    ctx.translate(0,-top);
    for(const {key,path} of paths){
      if(key!==hover)continue;
      ctx.fillStyle='#ff354223';ctx.strokeStyle='#f52f42';ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.fill(path);ctx.stroke(path);
    }
    ctx.restore();
    pick.fill(0);
    const start=Math.max(0,Math.ceil(left)),end=Math.min(w,Math.floor(left+1254*ratio));
    for(let j=Math.max(0,Math.ceil(y));j<Math.min(h,Math.floor(y+height*ratio));j++){
      const row=Math.floor((j-y)/ratio)*1254;
      for(let i=start;i<end;i++)pick[j*w+i]=map[row+Math.floor((i-left)/ratio)];
    }
    const windowTop=y;frame.hit=(x,y)=>{
      if(x<0||y<0||x>=w||y>=h||!pick[Math.floor(y)*w+Math.floor(x)])return '';
      for(let i=paths.length-1;i>=0;i--){
        if(ctx.isPointInPath(paths[i].path,(x-left)/ratio,top+(y-windowTop)/ratio))return paths[i].key;
      }
      return '';
    };
    return true
 }
 return {draw,has:(side,k)=>root.YarisPhotos[side].some(([name])=>name===k)}
};
})(window);
