import glob,os,sys,re
sys.path.insert(0,os.path.dirname(__file__));from map import M;from cut import cut
from PIL import Image
R='/home/user/chess-hop/art/raw/';O='/home/user/chess-hop/art/out/';W='/home/user/chess-hop/app/www/img/'
os.makedirs(O,exist_ok=True);os.makedirs(W,exist_ok=True)
SHIP=('c_','bot_','win_','lose_','ic_','m_','b_','p_','tex_','av_','ach_','tm_')
SIZE={'p_':256,'b_':192,'ic_':256,'av_':256,'bot_':256,'ach_':256,'tm_':256,'tex_':512}
fs=[os.path.basename(f) for f in glob.glob(R+'*.jpg')]
done=set();only=sys.argv[1:]
for k,(p,kind) in M.items():
  if only and not any(k.startswith(o) for o in only):continue
  f=[x for x in fs if x.replace('#U2026','').startswith(p) or x.startswith(p)][0];done.add(f)
  sz=next((v for kk,v in SIZE.items() if k.startswith(kk)),384)
  if kind in('cut','cutw'):im=cut(R+f,keep_outline=kind=='cutw',size=sz)
  elif kind=='tex':im=Image.open(R+f).convert('RGB').resize((sz,sz),Image.LANCZOS)
  else:im=Image.open(R+f).convert('RGB');im.thumbnail((512,512),Image.LANCZOS)
  im.save(O+k+'.webp',quality=80,method=6)
  if k.startswith(SHIP):im.save(W+k+'.webp',quality=80,method=6)
if not only:
  for f in fs:
    if f in done:continue
    im=Image.open(R+f).convert('RGB');kind='tall' if im.size[1]>im.size[0] else 'wide'
    slug=re.sub(r'[^a-z0-9]+','_',f.lower().split('_#u2026')[0].rsplit('_',1)[0])[:40].strip('_')
    im.thumbnail((1080,1080),Image.LANCZOS);im.save(O+f'{kind}_{slug}.webp',quality=75,method=6)
