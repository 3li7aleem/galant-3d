"""Index the NCP150L tables and locate illustrations in a user-selected local copy.
Requires PyMuPDF, Pillow, SciPy, NumPy and tesseract with English data.
"""
from pathlib import Path
import os,re,json,sys,io,subprocess,hashlib,concurrent.futures
import fitz
import numpy as np
from scipy import ndimage
from PIL import Image,ImageOps

def labels(jpg,parts):
    """Accept only exact matches to a Toyota part number on this sheet."""
    numbers={r[0] for r in parts}
    if not numbers:return []
    im=Image.open(io.BytesIO(jpg)).convert("RGB")
    w,h=im.size
    c=np.asarray(im).astype('int16')
    mask=(c[:,:,0]<84)&(c[:,:,2]-c[:,:,0]>54)&(c[:,:,1]<123)
    blocks=ndimage.find_objects(ndimage.label(mask,structure=np.ones((3,3)))[0])
    boxes=[]
    for y,x in blocks:
        a,b=x.stop-x.start,y.stop-y.start
        if 42<a<450 and 7<b<65 and 4.2<a/b<11 and np.mean(mask[y,x])>.35:
            boxes.append((x.start,y.start,x.stop,y.stop))
    if not boxes:return []
    art=Image.new('L',(680,len(boxes)*86),255)
    for i,b in enumerate(boxes):
        lab=ImageOps.invert(im.crop(b).convert("L"))
        lab=ImageOps.autocontrast(lab,cutoff=4)
        art.paste(lab.resize((500,58),Image.Resampling.LANCZOS),(50,86*i+13))
    buf=io.BytesIO();art.save(buf,'PNG')
    result=subprocess.run(['tesseract','stdin','stdout','--psm','6','-c','tessedit_char_whitelist=0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-','tsv'],env=dict(os.environ,OMP_THREAD_LIMIT='1'),input=buf.getvalue(),capture_output=True,check=True)
    reads=['']*len(boxes)
    for row in result.stdout.decode().splitlines()[1:]:
        rec=row.split('\t')
        if len(rec)==12 and rec[0]=='5':
            i=int((int(rec[7])+int(rec[9])/2)//86)
            reads[i]+=rec[11].strip()
    spots=[]
    for (x1,y1,x2,y2),num in zip(boxes,reads):
        if num in numbers:
            spots.append([num,*[round(100*p/q,3) for p,q in [(x1,w),(y1,h),(x2-x1,w),(y2-y1,h)]]])
    return spots

def extract(pdf):
    doc=fitz.open(pdf)
    assert len(doc)==186 and 'NCP150L-CEPRKV' in doc[0].get_text()
    groups=[]; pics={}
    for n in range(4,187):
        p=doc[n-1];t=p.get_text().splitlines()
        if ' — ' in t[2]:
            code,title=t[2].split(' — ',1)
            group=dict(p=n,code=code,title=title,parts=[],na=[],refs=[],notes=[],view=False,original=t[4].startswith('Original'),count=int(t[3].split()[0]))
            groups.append(group)
            img=p.get_images()
            assert len(img)==1
            pics[n]=doc.extract_image(img[0][0])['image']
        group['end']=n
        if 'Date' not in t:
            assert group['count']==0
            continue
        t=t[t.index('Date')+1:]
        while t:
            ref,num=t[:2];del t[:2]
            assert re.fullmatch('[A-Z0-9]{5}-[A-Z0-9]{5}(-[A-Z0-9]{2})?',num), (n,num)
            desc=[]
            while t and not re.fullmatch('—|[0-9]+|AR',t[0]):desc.append(t.pop(0))
            assert len(t)>1 and desc,(n,t)
            qty,dates=t[:2];del t[:2]
            group['parts'].append([num,' '.join(desc),ref,qty,n,dates])
    for g in groups:assert len(g['parts'])==g.pop('count'),(g['p'],g['parts'])
    assert len(groups)==126 and sum(len(g['parts']) for g in groups)==2171
    return groups,pics

def main():
    groups,pics=extract(sys.argv[1])
    root=Path(__file__).resolve().parents[1]/'yaris'/'data'
    root.mkdir(exist_ok=True,parents=True)
    print(len(groups),'groups',sum(map(len,pics.values())),'bytes',flush=True)
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        futures=[pool.submit(labels,pics[g['p']],g['parts']) for g in groups]
        for g,r in zip(groups,futures):g['spots']=r.result()
    source=Path(sys.argv[1]).read_bytes()
    offsets={p:[source.find(jpg),len(jpg)] for p,jpg in pics.items()}
    assert all(start>=0 for start,n in offsets.values())
    edition=dict(hash=hashlib.sha256(source).hexdigest(),size=len(source),offsets=offsets)
    (root.parent/'edition.js').write_text('window.YarisEdition='+json.dumps(edition,separators=(',',':'))+';\n',encoding='utf8')
    print(sum(len(g['spots']) for g in groups),'numbers located')
    (root/'catalog.js').write_text('window.CATALOG='+json.dumps(groups,separators=(',',':'),ensure_ascii=False)+';\n',encoding='utf8')
if __name__=='__main__':main()
