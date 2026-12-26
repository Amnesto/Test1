while kill -0 30464 2>/dev/null; do sleep 1; done
cd /home/user/total-war/art
timeout 300 python3 run.py nagashino 2400 24 2>&1 | grep -E "Error|\[naga"; python3 look.py png nagashino | tail -1
