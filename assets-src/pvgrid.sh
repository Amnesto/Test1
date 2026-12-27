#!/bin/bash
# 分四路并行看样：pvgrid.sh out.jpg 每行几个 兵种...
o=$1; n=$2; shift 2; cd "$(dirname "$0")"; T=$(mktemp -d); K=("$@"); for i in 0 1 2 3; do L=(); for((j=i;j<${#K[@]};j+=4)); do L+=(${K[j]}); done; [ ${#L[@]} -gt 0 ] && (for k in ${L[@]}; do :; done; timeout 110 python3 quick.py $T/$i.jpg -n 1 ${Q:-} ${L[@]} >$T/$i.log 2>&1 || (echo "== ${L[@]}"; tail -4 $T/$i.log | cut -c1-260)) & done; wait
python3 - $T $o $n $# <<'P'
import cv2,sys,numpy as np
T,o,n,N=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); H=None; C=[None]*N
for i in range(4):
    a=cv2.imread(f'{T}/{i}.jpg')
    if a is None: continue
    m=len(range(i,N,4)); h=a.shape[0]//m
    for j in range(m): C[i+4*j]=a[j*h:(j+1)*h]
s=next((c.shape for c in C if c is not None),(560,600,3)); C=[c if c is not None else np.full(s,60,np.uint8) for c in C]
while len(C)%n: C.append(np.full(s,150,np.uint8))
cv2.imwrite(o,np.vstack([np.hstack(C[i:i+n]) for i in range(0,len(C),n)]),[1,86])
P
