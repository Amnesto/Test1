"""混音检查: 响度曲线 + 声谱。python3 mixspec.py 输出 名字..."""
import sys,numpy as np,cv2; from scipy.io import wavfile; from scipy.signal import spectrogram,resample_poly
out,*nm=sys.argv[1:];rows=[]
for n in nm:
    sr,x=wavfile.read(f'/tmp/r/snd/{n}.wav');x=x/32768;d=x.mean(1);w=int(.4*sr);r=np.array([np.sqrt((x[i:i+w]**2).mean()) for i in range(0,len(x)-w,w//2)]);db=20*np.log10(r+1e-6);P=np.abs(np.fft.rfft(d))**2;f=np.fft.rfftfreq(len(d),1/sr);b=[P[(f>=a)&(f<c)].sum()/P.sum() for a,c in((0,120),(120,500),(500,2000),(2000,20000))]
    clip=(np.abs(x)>.985).mean();print(f'{n:9s} 响度 中位{np.median(db):.1f} 最大{db.max():.1f} 最小{db.min():.1f} dB  峰值{np.abs(x).max():.2f} 削顶{clip*100:.3f}%  低/中低/中/高 '+'/'.join(f'{v:.2f}' for v in b)+f'  左右差{20*np.log10(np.sqrt((x[:,0]**2).mean())/np.sqrt((x[:,1]**2).mean())):.1f}dB')
    F,t,S=spectrogram(d,sr,nperseg=2048,noverlap=1024);S=10*np.log10(S+1e-13);fy=np.geomspace(40,12000,150);I=np.array([S[np.argmin(abs(F-v))] for v in fy])[::-1];I=np.clip((I+110)/75,0,1);I=cv2.applyColorMap(cv2.resize((I*255).astype(np.uint8),(1500,150),interpolation=cv2.INTER_AREA),cv2.COLORMAP_INFERNO)
    W=np.zeros((46,1500,3),np.uint8)
    for i,s in enumerate(np.array_split(np.abs(d),1500)): h=int(s.max()*22);W[23-h:24+h,i]=(200,200,120)
    cv2.putText(W,n,(4,12),0,.42,(255,255,255),1);rows+=[W,I]
cv2.imwrite(f'/tmp/r/{out}.png',np.vstack(rows))
