import sys; from post import finish; from looks import LOOK
for n in sys.argv[2:]: finish(n,LOOK[n],f'/tmp/r/{n}.{sys.argv[1]}')
