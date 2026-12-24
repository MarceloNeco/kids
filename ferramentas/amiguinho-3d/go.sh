cd "$(dirname "$0")"; for n in "$@"; do timeout 200 node shot.mjs $n $n.png 1100 1430 | grep -v "GL Driver"; done
python3 - "$@" <<'P'
import sys
from PIL import Image
n=sys.argv[1:];o=Image.new('RGBA',(550*len(n),715),(251,238,243,255))
for i,x in enumerate(n):
    a=Image.open(x+'.png').resize((550,715),Image.LANCZOS);o.alpha_composite(a,(i*550,0))
o.convert('RGB').save('row.png')
P
