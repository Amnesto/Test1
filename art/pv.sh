W=$1; S=$2; shift 2
for n in "$@"; do timeout 280 python3 run.py $n $W $S 2>&1 | grep -E "Error|line [0-9]|\[$n|total"; (python3 look.py png $n 2>&1 | tail -2)& done; wait
