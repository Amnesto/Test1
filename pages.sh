#!/bin/bash
# 把 main 里的 game/ 放到 gh-pages 分支（GitHub Pages 用的就是它）。在仓库目录里、推完 main 之后运行：./pages.sh
set -e
cd "$(git rev-parse --show-toplevel)"; export GIT_INDEX_FILE=$(mktemp -u)
git read-tree HEAD:game; git rm -q --cached --ignore-unmatch dev.html
git update-index --add --cacheinfo 100644,$(git hash-object -w --stdin </dev/null),.nojekyll
# 每个脚本按内容带版本号：浏览器会把旧文件留十分钟，不带号的话更新后会新旧混用（法国、德国、美国都挂荷兰旗就是这么来的）
V=$(git ls-tree HEAD:game/js | awk '{printf ",\"./js/%s\":\"./js/%s?v=%s\"",$4,$4,substr($3,1,8)}'); M=$(git rev-parse HEAD:game/js/main.js | cut -c1-8)
git show HEAD:game/index.html | sed -e "s|three.module.js\"}}|three.module.js\"$V}}|" -e "s|src=\"js/main.js\"|src=\"js/main.js?v=$M\"|" > /tmp/index.$$; [ $(grep -c "main.js?v=$M" /tmp/index.$$) = 2 ] || { echo "版本号没写进去"; exit 1; }
git update-index --add --cacheinfo 100644,$(git hash-object -w /tmp/index.$$),index.html; rm -f /tmp/index.$$
T=$(git write-tree); rm -f "$GIT_INDEX_FILE"; unset GIT_INDEX_FILE
P=$(git ls-remote origin refs/heads/gh-pages | cut -f1); [ -n "$P" ] && git fetch -q origin gh-pages
C=$(git commit-tree $T ${P:+-p $P} -m "网页版：$(git log -1 --format=%s)${TRAILER:+

$TRAILER}")
git push origin $C:refs/heads/gh-pages
