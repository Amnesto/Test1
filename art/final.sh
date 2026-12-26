for n in "$@"; do timeout 300 python3 run.py $n 2400 32 2>&1 | grep -E "Error|line [0-9]|\[$n"; python3 look.py png $n 2>&1 | tail -1; done; echo done
