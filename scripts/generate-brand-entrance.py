"""Regenerate the compact entrance raster from the real released logo. Pillow required only for generation."""
from pathlib import Path
from base64 import b64encode
from PIL import Image
root=Path(__file__).resolve().parent.parent
source=root/'site-release/assets/logo.webp'
im=Image.open(source).convert('RGB')
gw=100;gh=round(gw*im.height/im.width)
sample=im.resize((gw,gh),Image.Resampling.LANCZOS)
quant=sample.quantize(colors=48,method=Image.Quantize.MEDIANCUT)
palette=bytes(quant.getpalette()[:48*3])
pixels=[]
for color,index in zip(sample.getdata(),quant.getdata()):
 pixels.append(255 if min(color)>241 and max(color)-min(color)<12 else index)
runs=[]
for v in pixels:
 if runs and runs[-1][1]==v and runs[-1][0]<255:runs[-1][0]+=1
 else:runs.append([1,v])
rle=bytes(x for pair in runs for x in pair)
render=(root/'scripts/brand-entrance-template.js').read_text().replace('__GRID_W__',str(gw)).replace('__GRID_H__',str(gh)).replace('__PALETTE__',b64encode(palette).decode()).replace('__RLE__',b64encode(rle).decode())
html=root/'site-release/index.html';s=html.read_text()
start='<!-- td-entrance:start -->';end='<!-- td-entrance:end -->'
inline=start+'\n<style>\n'+(root/'scripts/brand-entrance.css').read_text()+'</style>\n<script>\n'+render+'</script>\n'+end
if start in s:
 a=s.index(start);b=s.index(end,a)+len(end);s=s[:a]+inline+s[b:]
else:
 # Before the first external stylesheet so no image, module or font must load first.
 needle='<link rel="preload" href="assets/manrope-latin.woff2"'
 assert needle in s;s=s.replace(needle,inline+'\n  '+needle,1)
html.write_text(s)
print('grid',gw,gh,'RLE bytes',len(rle),'inline characters',len(inline))
