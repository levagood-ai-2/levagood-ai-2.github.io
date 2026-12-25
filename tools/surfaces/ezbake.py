"""Grow the park's trees once, offline: three broad shade trees and two spruces. Each at full detail and as a light copy for far away."""
import json, gzip, numpy as np, os; from PIL import Image; from playwright.sync_api import sync_playwright
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../pool/tex/'); AS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'')+'node_modules/@dgreenheck/ez-tree/src/lib/assets/'
JS=r"""(()=>{ const r={};
 const oak=(seed,o={})=>make('Oak Medium',seed,p=>{ p.leaves.type=o.leaf||'oak'; p.branch.length={0:o.t||19,1:o.l1||19,2:o.l2||13,3:7}; p.branch.children={0:o.c0||9,1:5,2:3}; p.branch.start={1:o.s1||0.34,2:0.18,3:0.12}; p.branch.angle={1:o.a1||62,2:48,3:40}; p.branch.radius={0:1.55,1:0.62,2:0.55,3:0.6}; p.branch.sections={0:7,1:5,2:3,3:1}; p.branch.segments={0:8,1:5,2:3,3:3}; p.branch.gnarliness={0:0.03,1:0.16,2:0.18,3:0.09}; p.branch.force.strength=0.012; p.leaves.count=o.n||5; p.leaves.size=o.sz||5.2; p.leaves.sizeVariance=0.45; p.leaves.start=0.05; p.leaves.angle=50; });
 r.shade0=oak(11); r.shade1=oak(27,{t:22,l1:17,c0:10,s1:0.30,a1:56,n:5,sz:5.0}); r.shade2=oak(48,{t:17,l1:20,c0:8,a1:66,leaf:'ash',n:6,sz:5.6});
 const pine=(seed,o={})=>make('Pine Medium',seed,p=>{ p.branch.length[0]=o.t||48; p.branch.children[0]=o.c||95; p.branch.length[1]=o.l||20; p.branch.start[1]=0.06; p.branch.angle[1]=o.a||104; p.branch.radius[0]=1.15; p.branch.radius[1]=0.30; p.branch.sections={0:9,1:3,2:3,3:3}; p.branch.segments={0:7,1:3,2:3,3:3}; p.leaves.count=o.n||12; p.leaves.size=o.sz||4.4; p.leaves.start=0.0; p.leaves.angle=38; p.leaves.sizeVariance=0.3; });
 r.spruce0=pine(5); r.spruce1=pine(9,{t:52,l:17,c:105}); return r; })()"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); p=b.new_page(); p.on('pageerror',lambda e: print('ERR',str(e)[:300])); p.goto('http://127.0.0.1:8766/ez.html'); p.wait_for_function('window.ready',timeout=60000); T=p.evaluate(JS); b.close()
man={}; blob=bytearray()
def put(a):
    while len(blob)%4: blob.append(0)
    o=len(blob); blob.extend(np.ascontiguousarray(a).tobytes()); return [o,int(a.size)]
for n,t in T.items():
    W={k:np.array(v,np.float32 if k!='idx' else np.int64) for k,v in t['wood'].items()}; L={k:np.array(v,np.float32 if k!='idx' else np.int64) for k,v in t['leaf'].items()}
    wp=W['pos'].reshape(-1,3); lp=L['pos'].reshape(-1,3); h=max(wp[:,1].max(),lp[:,1].max()); wp=wp/h; lp=lp/h; sp=n.startswith('spruce'); w=np.abs(lp[:,[0,2]]).max(); print(n,'wood tris',len(W['idx'])//3,'leaf quads',len(L['idx'])//6,'width',round(float(w)*2,2),'crown low',round(float(np.percentile(lp[:,1],1)),2))
    q=L['idx'].reshape(-1,6); quads=len(q); lu=L['uv'].reshape(-1,2); ln=L['nrm'].reshape(-1,3); c=np.array([0,np.percentile(lp[:,1],55),0]); 
    if sp: d=lp*[1,0,1]; d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-3); sn=d*.8+[0,.6,0]
    else: d=lp-c; sn=d/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-3)+[0,.25,0]
    sn/=np.linalg.norm(sn,axis=1,keepdims=True); r=np.linalg.norm((lp-c)*[1,1.1,1],axis=1); ao=np.clip(r/np.percentile(r,92),0,1) if not sp else np.clip(np.hypot(lp[:,0],lp[:,2])/np.maximum(.03,(1-lp[:,1])*.34+.02),0,1); ao=.38+.62*ao**1.3
    def leafset(sel,grow):
        v=np.unique(q[sel].ravel()); m=-np.ones(len(lp),int); m[v]=np.arange(len(v)); P=lp[v].copy()
        if grow!=1:      # fewer leaves, each one bigger, about its own middle
            own=np.zeros(len(lp),int); own[q[sel].ravel()]=np.repeat(np.arange(len(sel)),6); o=own[v]; cs=np.zeros((len(sel),3)); np.add.at(cs,o,P); cs/=np.bincount(o,minlength=len(sel))[:,None]; P=cs[o]+(P-cs[o])*grow
        return P,sn[v],lu[v],ao[v],m[q[sel]].ravel()
    rs=np.random.RandomState(3); pairs=np.arange(quads//2); rs.shuffle(pairs); keep=pairs[:max(1,len(pairs)//(6 if sp else 7))]; lo=np.sort(np.r_[keep*2,keep*2+1]); e={}
    for lv,(sel,g) in enumerate(((np.arange(quads),1.0),(lo,2.35 if not sp else 2.1))):
        P,N,U,A,I=leafset(sel,g); e['l%d'%lv]=dict(n=len(P),pos=put((P*20000).clip(-32767,32767).astype(np.int16)),nrm=put(np.c_[(N*127).astype(np.int8),(A*127).astype(np.int8)]),uv=put((U.clip(0,1)*65535).astype(np.uint16)),idx=put(I.astype(np.uint16)))
    wi=W['idx'].reshape(-1,3); wn=W['nrm'].reshape(-1,3); wu=W['uv'].reshape(-1,2); rad=np.hypot(wp[:,0],wp[:,2])
    ntrunk=(9 if sp else 7)+1; seg=(7 if sp else 8)+1; first=set(range(ntrunk*seg)); t0=np.array([all(int(x) in first for x in f) for f in wi]); big=wi if not sp else wi
    if not sp: L1=t0|(np.arange(len(wi))<len(wi)*0.16)
    else: L1=t0
    for lv,sel in enumerate((np.ones(len(wi),bool),L1)):
        v=np.unique(wi[sel].ravel()); m=-np.ones(len(wp),int); m[v]=np.arange(len(v)); e['w%d'%lv]=dict(n=len(v),pos=put((wp[v]*20000).clip(-32767,32767).astype(np.int16)),nrm=put(np.c_[(wn[v]*127).astype(np.int8),np.full(len(v),127,np.int8)]),uv=put(wu[v].astype(np.float32)),idx=put(m[wi[sel]].ravel().astype(np.uint16)))
    man[n]=e
hd=json.dumps(man,separators=(',',':')).encode(); hd+=b' '*((4-(len(hd)+4)%4)%4); raw=np.uint32(len(hd)).tobytes()+hd+bytes(blob); z=gzip.compress(raw,9); open(OUT+'trees.bin.gz','wb').write(z); print('trees',len(raw),len(z))
for n in ('oak','ash','pine'):
    im=Image.open(AS+f'leaves/{n}_color.png').convert('RGBA').resize((512,512),Image.LANCZOS); a=np.asarray(im).astype(np.float32); al=a[...,3:]/255; import cv2; rgb=a[...,:3]*al; w=al.copy()
    for s in (2,6,16,40): b1=cv2.GaussianBlur(rgb,(0,0),s); b2=cv2.GaussianBlur(w[...,0],(0,0),s)[...,None]; f=b1/np.maximum(b2,1e-4); m=(w<.5)&(b2>.003); rgb=np.where(m,f,rgb/np.maximum(w,1e-4)*(w>0)); w=np.where(m,1,w); rgb=rgb*w
    Image.fromarray(np.dstack([np.clip(rgb,0,255),a[...,3]]).astype(np.uint8)).save(OUT+f'leaf_{n}.webp',quality=82,alpha_quality=80,method=6)
Image.open(AS+'bark/oak_color_1k.jpg').resize((512,512)).save(OUT+'bark.webp',quality=80); Image.open(AS+'bark/oak_normal_1k.jpg').resize((512,512)).save(OUT+'bark_n.avif',quality=50,subsampling='4:4:4')
print({f:os.path.getsize(OUT+f) for f in sorted(os.listdir(OUT)) if 'leaf' in f or 'bark' in f or 'tree' in f})
