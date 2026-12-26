"""声谱拼图: python3 sndspec.py 输出 名字..."""
import sys,numpy as np,cv2; from scipy.io import wavfile; from scipy.signal import spectrogram
out,*nm=sys.argv[1:];cells=[]
for n in nm:
    sr,d=wavfile.read(f'/tmp/r/snd/{n}.wav');d=d/32768;f,t,S=spectrogram(d,sr,nperseg=512,noverlap=448,nfft=1024);S=10*np.log10(S+1e-12);S-=S.max();
    fy=np.geomspace(40,min(sr/2,11000),130);I=np.array([S[np.argmin(abs(f-x))] for x in fy])[::-1];I=np.clip((I+70)/70,0,1);I=cv2.resize((I*255).astype(np.uint8),(300,130),interpolation=cv2.INTER_AREA);I=cv2.applyColorMap(I,cv2.COLORMAP_INFERNO)
    w=np.zeros((40,300,3),np.uint8);e=np.array_split(np.abs(d),300)
    for i,x in enumerate(e): h=int(x.max()*19);w[20-h:21+h,i]=(200,200,120)
    P=np.abs(np.fft.rfft(d))**2;fr=np.fft.rfftfreq(len(d),1/sr);c=(P*fr).sum()/P.sum();lo=P[fr<150].sum()/P.sum();r=np.sqrt((d*d).mean())
    I=np.vstack([w,I]);cv2.putText(I,f'{n} {len(d)/sr:.2f}s c{c:.0f} lo{lo:.2f} rms{r:.2f}',(3,10),0,.36,(255,255,255),1);cells.append(cv2.copyMakeBorder(I,2,2,2,2,cv2.BORDER_CONSTANT,value=(60,60,60)))
c=5
while len(cells)%c: cells.append(np.zeros_like(cells[0]))
cv2.imwrite(f'/tmp/r/{out}.png',np.vstack([np.hstack(cells[i:i+c]) for i in range(0,len(cells),c)]))
