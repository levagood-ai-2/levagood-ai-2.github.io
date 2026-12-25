import sys, os, glob
from PIL import Image
R=os.path.join(os.environ.get('ROCKETBOX','Microsoft-Rocketbox/Assets'),'')
def prep(path, name, size=1024):
    for f in glob.glob(R+path+'/Textures/*.tga'):
        b=os.path.basename(f)[:-4]; kind='_'.join(b.split('_')[1:])
        im=Image.open(f); print(name, b, im.size, im.mode)
        im=im.resize((size,size), Image.LANCZOS); im.save(f'www/tex/{name}_{kind}.'+('png' if im.mode=='RGBA' else 'jpg'), quality=92)
for a in sys.argv[1:]:
    p,n=a.split('='); prep(p,n)
