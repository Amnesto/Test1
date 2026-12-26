"""MakeHuman CC0 人体加载 (输出单位 米, y 上, +z 前)"""
import numpy as np, json
D='/tmp/src/mhd/'
def load_obj(p):
    V=[];F=[];g='';G=[]; UV=[]; FT=[]
    for l in open(p):
        if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
        elif l[:3]=='vt ': UV.append([float(x) for x in l.split()[1:3]])
        elif l[:2]=='g ': g=l.split()[1]
        elif l[:2]=='f ':
            q=[x.split('/') for x in l.split()[1:]]; F.append([int(x[0])-1 for x in q]); G.append(g)
    return np.array(V),F,G
def target(V,p,w):
    for l in open(p):
        if l[0]=='#' or not l.strip(): continue
        i,x,y,z=l.split(); V[int(i)]+=w*np.array([float(x),float(y),float(z)])
def human():
    V,F,G=load_obj(D+'base.obj'); 
    target(V,D+'caucasian-male-young.target',1); target(V,D+'t/universal-male-young-averagemuscle-averageweight.target',.6); target(V,D+'t/universal-male-young-averagemuscle-minweight.target',.4); target(V,D+'t/male-young-averagemuscle-averageweight-idealproportions.target',.5); target(V,D+'t/male-young-averagemuscle-averageweight-minheight.target',.25)
    S=json.load(open(D+'default.mhskel')); J={k:V[v].mean(0) for k,v in S['joints'].items()}; B={k:(J[b['head']],J[b['tail']],b['parent']) for k,b in S['bones'].items()}
    W=json.load(open(D+'default_weights.mhw'))['weights']
    gy=V[[i for f,g in zip(F,G) if g=='body' for i in f]][:,1].min(); o=np.array([0,-gy,0]); V=(V+o)*.1; B={k:((a+o)*.1,(b+o)*.1,c) for k,(a,b,c) in B.items()}
    return V,F,G,B,W
