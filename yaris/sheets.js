/* Local-only access to the illustrations from the matching PDF edition.
   No upload, analytics, storage of file contents, or embedded PDF scripting. */
(function(root){
'use strict';
let copy;
const picker=document.createElement('input');
picker.type='file';picker.accept='application/pdf,.pdf';
picker.onchange=async()=>{
 const file=picker.files?.[0];picker.value='';if(!file)return;
 const {size,hash}=root.YarisEdition;
 try{
   if(file.size!==size)throw Error('اختر النسخة المضغوطة من كتالوج يارس 2014 ذات 186 صفحة.');
   const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
   const hex=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
   if(hex!==hash)throw Error('هذه النسخة مختلفة عن كتالوج السيارة. اختر الملف الأصلي.');
   copy=file;
   document.dispatchEvent(new Event('sheetsReady'));
 }catch(e){document.dispatchEvent(new CustomEvent('sheetsFailed',{detail:e.message}))}
};
root.YarisSheets={
 ready:()=>!!copy,
 open:()=>picker.click(),
 load(p){
    const [start,n]=root.YarisEdition.offsets[p];
    return URL.createObjectURL(copy.slice(start,start+n,'image/jpeg'));
 },
 button:'<button class="block btnLight sheetButton" data-action="loadSheets">فتح الرسومات من ملف PDF</button><p class="fine">اختر كتالوج يارس 2014 المضغوط (186 صفحة). تظل الرسومات على جهازك خلال الجلسة.</p>'
};
})(window);
