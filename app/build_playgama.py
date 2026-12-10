"""Build the Playgama archive from www/: Bridge SDK first in <head>, no external fonts, bundled audio."""
import os,shutil,json,zipfile,re
ROOT='/home/claude/chesshop';OUT=ROOT+'/playgama';VER='1.0.0'
shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT+'/fonts')
for f in ['flags.js','worlds.js','music.js','three.min.js']:shutil.copy(f'{ROOT}/www/{f}',OUT)
# fonts (OFL, from @fontsource/rubik)
FS='/tmp/fs/node_modules/@fontsource/rubik/files'
css=[]
UR={'latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
    'latin-ext':'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
    'cyrillic':'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}
for sub,ur in UR.items():
  for w in (500,700,800):
    fn=f'rubik-{sub}-{w}-normal.woff2';shutil.copy(f'{FS}/{fn}',OUT+'/fonts/'+fn)
    css.append(f"@font-face{{font-family:Rubik;font-style:normal;font-weight:{w};font-display:swap;src:url({fn}) format('woff2');unicode-range:{ur}}}")
open(OUT+'/fonts/rubik.css','w').write('\n'.join(css))
shutil.copy('/tmp/fs/node_modules/@fontsource/rubik/LICENSE',OUT+'/fonts/OFL.txt') if os.path.exists('/tmp/fs/node_modules/@fontsource/rubik/LICENSE') else None
# audio files supplied by the developer
if os.path.isdir(ROOT+'/audio'):shutil.copytree(ROOT+'/audio',OUT+'/audio')
if os.path.isdir(OUT+'/audio'):json.dump(sorted(f[:-4] for f in os.listdir(OUT+'/audio') if f.endswith('.mp3')),open(OUT+'/audio/manifest.json','w'))
VER='1.0.5'
# index.html
s=open(ROOT+'/www/hop.html').read()
s=s.replace('<head>\n','<head>\n<script src="https://bridge.playgama.com/v2/stable/playgama-bridge.js"></script>\n<script>window.PG=true</script>\n',1)
s=re.sub(r'<link rel="preconnect"[^>]*>\n','',s)
s=re.sub(r'<link href="https://fonts.googleapis.com[^>]*>\n','<link rel="stylesheet" href="fonts/rubik.css">\n',s)
s=s.replace('<link rel="artifact-thumbnail" href="thumb.png">\n','')
s=s.replace('<script src="online.js"></script>\n','')
s=re.sub(r'<script>if\(!window.THREE\)document.write\(.*?</script>\n','',s)
a=s.index('const FIREBASE=null;');b=s.index('const clean=')
s=s[:a]+'const FIREBASE=null;const FB={};\n'+s[b:]
assert 'googleapis' not in s and 'cdnjs' not in s and s.index('playgama-bridge.js')<s.index('<style>')
open(OUT+'/index.html','w').write(s)
cfg={"advertisement":{"interstitial":{"placementFallback":"game_over","placements":[{"id":"game_over"}]},
 "rewarded":{"placementFallback":"revive","placements":[{"id":"revive"},{"id":"try_world"},{"id":"double_gift"}]},
 "banner":{"placementFallback":"menu","placements":[{"id":"menu"}]}},
 "payments":[{"id":"remove_ads"},{"id":"all_worlds"}],
 "leaderboards":[{"id":"best","isMain":True}]}
json.dump(cfg,open(OUT+'/playgama-bridge-config.json','w'),indent=2)
z=f'/home/claude/chess-hop-playgama-{VER}.zip'
if os.path.exists(z):os.remove(z)
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as zf:
  for d,_,fs in os.walk(OUT):
    for f in fs:
      p=os.path.join(d,f);zf.write(p,os.path.relpath(p,OUT))
print(z,os.path.getsize(z));print(sorted(zipfile.ZipFile(z).namelist()))
