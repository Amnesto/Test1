#!/bin/bash
# 把 main 里的 game/ 放到 gh-pages 分支（GitHub Pages 用的就是它）。在仓库目录里、推完 main 之后运行：./pages.sh
set -e
cd "$(git rev-parse --show-toplevel)"; export GIT_INDEX_FILE=$(mktemp -u)
git read-tree HEAD:game; git rm -q --cached --ignore-unmatch dev.html
git update-index --add --cacheinfo 100644,$(git hash-object -w --stdin </dev/null),.nojekyll
T=$(git write-tree); rm -f "$GIT_INDEX_FILE"; unset GIT_INDEX_FILE
P=$(git ls-remote origin refs/heads/gh-pages | cut -f1); [ -n "$P" ] && git fetch -q origin gh-pages
C=$(git commit-tree $T ${P:+-p $P} -m "网页版：$(git log -1 --format=%s)${TRAILER:+

$TRAILER}")
git push origin $C:refs/heads/gh-pages
