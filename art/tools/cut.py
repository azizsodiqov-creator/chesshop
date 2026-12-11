import sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
def cut(src,thr=215,sat=28,keep_outline=False,size=512):
  im=Image.open(src).convert('RGB');a=np.asarray(im).astype(int)
  mn=a.min(2);mx=a.max(2)
  if keep_outline: wh=(mn>246)&(mx-mn<12)
  else: wh=(mn>thr)&(mx-mn<sat)
  lab,n=nd.label(wh)
  edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
  bg=np.isin(lab,list(edge))
  fg=~bg
  fg=nd.binary_opening(fg,iterations=3)
  # keep largest components (drop specks)
  lab2,n2=nd.label(fg)
  if n2>1:
    sizes=nd.sum(fg,lab2,range(1,n2+1));keep=[i+1 for i,s in enumerate(sizes) if s>0.002*fg.size]
    fg=np.isin(lab2,keep)
  fg=nd.binary_erosion(fg,iterations=1)
  al=Image.fromarray((fg*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
  out=im.convert('RGBA');out.putalpha(al)
  bb=al.getbbox();out=out.crop(bb)
  w,h=out.size;s=max(w,h);pad=int(s*0.04)
  c=Image.new('RGBA',(s+2*pad,s+2*pad),(0,0,0,0));c.paste(out,((s-w)//2+pad,(s-h)//2+pad))
  c.thumbnail((size,size),Image.LANCZOS);return c
if __name__=='__main__':
  c=cut(sys.argv[1],keep_outline=len(sys.argv)>3);c.save(sys.argv[2],quality=82)
