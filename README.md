# 千年战阵

浏览器里玩的三维即时战术会战游戏，全面战争类，写实风格。

**在线玩：https://amnesto.github.io/Test1/**（电脑上的 Chrome、Edge、Safari、Firefox 较新版本，第一次打开要下载素材）

## 内容

- **战役**：1815 年滑铁卢，拉海圣农庄。可指挥法军或英军。
- **遭遇战**：自选年代、国家、兵种、战场、天气和打法，也有现成的名仗。

| 年代 | 国家 | 名仗 |
| --- | --- | --- |
| 城邦与战国（前500–前221） | 希腊、马其顿、波斯、秦国、赵国、匈奴 | 马拉松、普拉提亚、喀罗尼亚、高加米拉、长平、李牧破匈奴 |
| 罗马争霸（前300–前146） | 罗马（共和国）、迦太基、塞琉古、高卢、马其顿 | 特拉蒙、坎尼、扎马、库诺斯克法莱、马格尼西亚 |
| 罗马与秦汉（前133–200） | 罗马、安息、日耳曼、汉朝、匈奴、高卢 | 漠北、卡莱、阿莱西亚、条顿堡森林、伊狄斯塔维索 |
| 中世纪早期（500–1066） | 法兰克、阿拉伯、维京、撒克逊、诺曼、唐朝 | 图尔、怛罗斯、斯坦福桥、黑斯廷斯 |
| 十字军与蒙古（1071–1291） | 十字军、埃及、蒙古、南宋 | 阿尔苏夫、艾因贾鲁特、丁家洲 |
| 百年战争（1337–1453） | 英格兰、法兰西、奥斯曼、明朝、蒙古 | 克雷西、阿金库尔、尼科波利斯、忽兰忽失温 |
| 大航海（1492–1559） | 西班牙、法兰西、阿兹特克 | 奥通巴、帕维亚 |
| 三十年战争（1618–1648） | 瑞典、神圣罗马帝国、西班牙、法国 | 布赖滕费尔德、罗克鲁瓦 |
| 七年战争（1740–1763） | 普鲁士、奥地利、法国、英国 | 洛伊滕、明登 |
| 拿破仑战争（1792–1815） | 法国、英国、普鲁士 | 利尼 |
| 线膛枪时代（1853–1871） | 联邦、邦联、普鲁士、法国、奥地利、英国、俄国 | 索尔费里诺、葛底斯堡、克尼格雷茨、格拉沃洛特 |
| 帝国黄昏（1879–1900） | 英国、祖鲁、清朝、日本 | 伊散德尔瓦纳、平壤 |

各国强弱和兵种价格以史实为准，不强求五五开。每支军队 3 到 11 个兵种，服饰、旗号、武器按史料核对过；没有统一军服的年代，同一队里每个人的衣色各不相同。有的部队只在特定对局出现：特拉斯卡拉盟军只跟着西班牙打阿兹特克，共和末年的军团兵只在罗马打高卢或安息时出现。

火炮按年代区分弹药：1853 年以前打实心弹（1815 年英军另带少量榴霰弹），之后才有爆炸弹；榴霰弹在空中炸开、弹丸向前洒，高爆弹落地爆炸。1899 年英军的 15 磅炮只打榴霰弹，5 英寸榴弹炮打立德炸药高爆弹。

画质之外还有「细节距离」一档，控制多远开始简化人物和草木；选「自动」时按实际帧数调整。

## 运行

`game/` 是完整的网页游戏，没有构建步骤，但要通过网页服务器打开（直接双击 `index.html` 不行）：

```bash
python3 -m http.server 8000 --directory game
```

然后打开 http://localhost:8000 。three.js 从 jsdelivr 加载，需要联网。

在线版由 GitHub Pages 提供，内容取自 `gh-pages` 分支。推完 `main` 后在仓库里运行 `./pages.sh`，就会把最新的 `game/` 放上去，几分钟后生效。

## 目录

| 位置 | 内容 |
| --- | --- |
| `game/` | 游戏本体 |
| `game/js/sim.js` | 会战规则：队形、射击、白刃、士气 |
| `game/js/ai.js`、`ai2.js` | 电脑指挥官（滑铁卢专用、遭遇战通用） |
| `game/js/data.js`、`eras.js`、`eras2.js` … `eras5.js` | 兵种数值、价格、国家、名仗；`eras3.js` 是后来细化的兵种和它们的番号，`eras4.js` 是克里米亚与两套英军，`eras5.js` 是古典三段 |
| `game/js/skirm.js`、`setup.js` | 遭遇战的场景生成与配兵界面 |
| `game/js/guns.js` | 火炮总表：每种炮的模型、弹种配比、爆炸半径、引信可靠程度、是否无烟火药 |
| `game/js/act.js`、`gfx.js`、`view.js`、`fx.js` | 动作播放、人物绘制、镜头与战场、硝烟箭矢旗帜 |
| `game/js/audio.js`、`synth.js` | 音效（全部由代码合成） |
| `assets-src/` | 士兵、战马、动作、地形贴图的生成脚本（Python，需要 bpy、numba、opencv、scipy） |
| `assets-src/eracfg*.py`、`era*.py`、`paint.py` | 各兵种的服装、盔帽、武器配置与绘制；`eracfg3.py` 是史实修正、染色表和细化兵种 |
| `assets-src/wrist.py`、`wristfix.py` | 握持武器时的手腕求解：限制弯折方向与幅度 |
| `game/js/big.js` | 战象与战车的规则：耐力、踩踏、受惊发狂、马怕象、刀轮、边跑边射 |
| `assets-src/eleph.py`、`beast.py`、`bigsets.py`、`combine.py` | 战象、战车、套马的建模，骨架与动作，人畜车拼装 |
| `assets-src/guns.py`、`gunview.py` | 各年代火炮的建模与快速预览 |
| `game/units/` | 兵种包：每个兵种一个 JSON（参数、模型、两张贴图） |
| `game/assets/` | 地形、天空、建筑、动作 |
| `assets-src/raw/`、`game-bin/` | 模型与贴图的中间文件，由 `pack.py` 打包成 `game/units/` 和 `game/assets/*.b64.json` |
| `page/`、`art/` | 设计框架页与早期氛围图 |
| `*.mjs` | 测试与平衡工具（Node + Playwright） |

生成脚本和测试脚本里写的是绝对路径 `/home/user/total-war`，换目录要改一下。地形中间数据 `world.npz`（约 200 MB）没有收进来，可用 `assets-src/world.py` 重新生成；它依赖的外部素材也需另行下载。

常用工具：

```bash
node t_skirm.mjs desk       # 遭遇战界面测试
node t_era.mjs dis          # 某个年代走一遍（gp / rr / re / em / hm / lm / dis / tyw / syw / nap / in / bx）
node eramat.mjs es,az 1 4   # 两国电脑对打 4 场
node worth.mjs bw,qg bx 1 5  # 电脑对打里各兵种平均杀伤和损失
node gun.mjs a bx bw,qg bw_how  # 火炮近照和落点；boom.mjs 单看一发炮弹，garr.mjs 看炮打农庄守军
node perf_era.mjs mo,cr,hm  # 一局的模拟开销
node snd_era.mjs e_hm cr,mo,hm south 12 "准备js" "镜头js"   # 录一段战场混音，再用 mixspec.py 检查
./emat.sh hm 1 4           # 一个年代里所有国家两两对打
node duo.mjs "mo_ha cr_kn 200 shoot charge"   # 两支部队单挑
node newk.mjs 6 vk_hird    # 新兵种性价比：同国内战，带与不带各半
node t_big.mjs              # 战象战车走位：到位、掉头、横滑、抖动
node zg.mjs out rr ro,ca '{}' '{"ca_ele":3}' ca_ele contact 22 .7   # 战象战车截图
node t_far.mjs              # 细节距离设置：各档生效、换画质与刷新后保留
node t_pick.mjs             # 配兵界面：每个年代的国家两两点一遍，每种兵加减一次
node dist.mjs /tmp/a.png en,fq,lm "40,120,260"   # 同一支部队在几个距离上的样子
python3 assets-src/dress.py /tmp/a.jpg es_pike fv_halb   # 定妆照，正背两面
cd assets-src && OUT=/tmp/ex/ python3 export.py fv_halb 1536 && ./install.sh /tmp/ex fv_halb   # 重做一个兵种
```

## 素材来源

- 动作：卡内基梅隆大学动作捕捉库（mocap.cs.cmu.edu，NSF EIA-0196217）
- 人体：MakeHuman（CC0）
- 树木与泥地贴图：ez-tree（MIT）
- 草地贴图：ambientCG Ground037（CC0）
- 高程：AWS Terrain Tiles
- 渲染：three.js（MIT）
