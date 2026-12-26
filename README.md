# 千年战阵

浏览器里玩的三维即时战术会战游戏，全面战争类，写实风格。

## 内容

- **战役**：1815 年滑铁卢，拉海圣农庄。可指挥法军或英荷联军。
- **遭遇战**：自选年代、国家、兵种、战场、天气和打法，也有现成的名仗。

| 年代 | 国家 | 名仗 |
| --- | --- | --- |
| 大航海（1492–1559） | 西班牙、法兰西、阿兹特克 | 奥通巴、帕维亚 |
| 三十年战争（1618–1648） | 瑞典、神圣罗马帝国、西班牙、法国 | 布赖滕费尔德、罗克鲁瓦 |
| 七年战争（1740–1763） | 普鲁士、奥地利、法国、英国 | 洛伊滕、明登 |
| 拿破仑战争（1792–1815） | 法国、英国、普鲁士 | 利尼 |

各国强弱和兵种价格以史实为准，不强求五五开。

## 运行

`game/` 是完整的网页游戏，没有构建步骤，但要通过网页服务器打开（直接双击 `index.html` 不行）：

```bash
python3 -m http.server 8000 --directory game
```

然后打开 http://localhost:8000 。three.js 从 jsdelivr 加载，需要联网。

## 目录

| 位置 | 内容 |
| --- | --- |
| `game/` | 游戏本体 |
| `game/js/sim.js` | 会战规则：队形、射击、白刃、士气 |
| `game/js/ai.js`、`ai2.js` | 电脑指挥官（滑铁卢专用、遭遇战通用） |
| `game/js/data.js`、`eras.js` | 兵种数值、价格、国家、名仗 |
| `game/js/skirm.js`、`setup.js` | 遭遇战的场景生成与配兵界面 |
| `game/js/act.js`、`gfx.js`、`view.js`、`fx.js` | 动作播放、人物绘制、镜头与战场、硝烟箭矢旗帜 |
| `game/js/audio.js`、`synth.js` | 音效（全部由代码合成） |
| `assets-src/` | 士兵、战马、动作、地形贴图的生成脚本（Python，需要 bpy、numba、opencv、scipy） |
| `assets-src/raw/`、`game-bin/` | 模型的中间文件，由 `pack.py` 打包进 `game/assets/` |
| `page/`、`art/` | 设计框架页与早期氛围图 |
| `*.mjs` | 测试与平衡工具（Node + Playwright） |

生成脚本和测试脚本里写的是绝对路径 `/home/user/total-war`，换目录要改一下。地形中间数据 `world.npz`（约 200 MB）没有收进来，可用 `assets-src/world.py` 重新生成；它依赖的外部素材也需另行下载。

常用工具：

```bash
node t_skirm.mjs desk       # 遭遇战界面测试
node t_era.mjs dis          # 某个年代走一遍（dis / tyw / syw / nap）
node eramat.mjs es,az 1 4   # 两国电脑对打 4 场
```

## 素材来源

- 动作：卡内基梅隆大学动作捕捉库（mocap.cs.cmu.edu，NSF EIA-0196217）
- 人体：MakeHuman（CC0）
- 树木与泥地贴图：ez-tree（MIT）
- 草地贴图：ambientCG Ground037（CC0）
- 高程：AWS Terrain Tiles
- 渲染：three.js（MIT）
