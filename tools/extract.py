"""Rebuild offline catalog from the supplied 253-page edition.
Usage: python tools/extract.py path/to/catalog.pdf [target_directory]
Requires PyMuPDF and, for optional drawing labels, Tesseract and Pillow.
No document headers, covers, embedded metadata, or VIN in the output.
"""
import concurrent.futures as futures
import io, json, os, re, shutil, subprocess, sys
from pathlib import Path
import fitz

base=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).resolve().parents[1]
out=base/'data'
out.mkdir(exist_ok=True,parents=True)
doc=fitz.open(sys.argv[1])
assert len(doc)==253
sets=[]
for p in list(doc)[6:]:
    n=p.number+1
    blocks=[b[4].strip().splitlines() for b in p.get_text('blocks')[2:]]
    if not blocks: continue
    if p.get_images():
        title=' '.join(blocks[0][:-1])
        group=blocks[0][-1].split('|')[0].strip()
        g={'p':n,'section':['Engine','Power Train','Body','Electrical'].index(group),'title':title,'parts':[],'refs':[],'na':[],'notes':[]}
        sets.append(g)
        pics=sorted(p.get_image_info(xrefs=True),key=lambda x:x['bbox'][0])
        assert len(pics)==(1 if n==167 else 2)
        g["view"]=len(pics)==2
        for img,suffix in zip(pics,['','v']):
            pic=doc.extract_image(img['xref'])
            assert pic['ext']=='jpeg'
            (out/f'{n}{suffix}.jpg').write_bytes(pic['image'])
    if ['Part Number','Description','PNC','Qty'] not in blocks:
        assert n in (54,119,204)
        continue
    start=blocks.index(['Part Number','Description','PNC','Qty'])+1
    g['end']=n
    rows=blocks[start:]
    if n==157:
        i=rows.index(['7221A576YA'])
        rows[i:i+2]=[rows[i]+[' '.join(rows[i+1][:2])]+rows[i+1][2:]]
    for a in rows:
        if a[0].startswith(('Replacement','Note:','Not-apply')):
            g['notes'].append(' '.join(a))
            continue
        assert len(a)==4,a
        if a[1]=='standard':
            g['refs'].append(a[0])
        elif a[0]=='—':
            assert a[1]=='Part does not apply'
            g['na'].append(a[2])
        else:
            assert re.fullmatch('[A-Z0-9]+',a[0]) and a[2]!='—'
            g['parts'].append(a+[n])
assert len(sets)==195
allrows=[r for g in sets for r in g['parts']]
print('diagrams, rows, unique, N/A, refs',len(sets),len(allrows),len({r[0] for r in allrows}),sum(len(g['na']) for g in sets),sum(len(g['refs']) for g in sets),flush=True)
assert len(allrows)==2642
def write():
    (out/'catalog.js').write_text('window.CATALOG='+json.dumps(sets,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
write()
def match(g):
    if not g['parts']:return
    from PIL import Image,ImageOps
    im=Image.open(out/f"{g['p']}.jpg")
    codes=set(a[2] for a in g['parts'])
    labels={}
    for mag,setting in [(2,11),(1,11),(3,12)]:
        original=ImageOps.grayscale(im)
        if mag>1:original=original.resize((mag*im.width,mag*im.height))
        raw=io.BytesIO()
        original.save(raw,format='PNG')
        data=subprocess.run(['tesseract','stdin','stdout','--psm',str(setting),'-c','tessedit_char_whitelist=0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ','tsv'],env=dict(os.environ,OMP_THREAD_LIMIT='1'),input=raw.getvalue(),stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,check=True).stdout.decode()
        for line in data.splitlines()[1:]:
            col=line.split('\t')
            if len(col)!=12: continue
            *_,x,y,w,h,score,t=col
            if t not in codes or float(score)<36:continue
            box=[round(100*int(v)/mag/d,2) for v,d in zip([x,y,w,h],[im.width,im.height,im.width,im.height])]
            if box[2]<5 or box[3]>3.6 or box[1]>95 or box[2]>21: continue
            if t not in labels or float(score)>labels[t][0]:labels[t]=(float(score),box)
        if len(labels)==len(codes):break
    g['labels']={k:v[1] for k,v in labels.items()}
if shutil.which('tesseract'):
    with futures.ThreadPoolExecutor(max_workers=5) as pool:list(pool.map(match,sets))
    print('clickable PNCs',sum(len(g.get('labels',{})) for g in sets))
    write()
