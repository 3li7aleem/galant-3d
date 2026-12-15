"""Bundle the exact embedded JPEGs into small, on-demand JS files.
This also permits direct use with file:// after downloading the repository."""
import base64,json,sys
from pathlib import Path
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
data=root/'data'
source=(data/'catalog.js').read_text(encoding='utf-8')
diagrams=json.loads(source.removeprefix('window.CATALOG=').strip().rstrip(';'))
for i in range(0,len(diagrams),5):
    group=diagrams[i:i+5]
    images={}
    for item in group:
        for ending in (['','v'] if item['view'] else ['']):
            key=str(item['p'])+ending
            images[key]='data:image/jpeg;base64,'+base64.b64encode((data/(key+'.jpg')).read_bytes()).decode()
    (data/f'images-{i//5}.js').write_text('Object.assign(window.PLATES,'+json.dumps(images,separators=(',',':'))+');\n',encoding='ascii')
