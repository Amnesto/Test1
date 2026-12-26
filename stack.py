import cv2,numpy as np,sys
o=sys.argv[1]; L=[cv2.imread('/tmp/r/'+n+'.png') for n in sys.argv[2:]]; w=min(i.shape[1] for i in L); cv2.imwrite('/tmp/r/'+o+'.jpg',np.vstack([cv2.resize(i,(w,round(i.shape[0]*w/i.shape[1]))) for i in L]))
