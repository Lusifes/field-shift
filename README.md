# Field Shift · 共场迁移 — 星夜版

模拟还在跑，山顶天文台的猫把星图踩散了。按一次 ↓，把第一排星星送回夜空。

## 直接玩

**[▶ 在线试玩 · Play Field Shift](https://lusifes.github.io/field-shift/)**

**[每日挑战](https://lusifes.github.io/field-shift/#daily)** · **[每日星榜与人数](https://lusifes.github.io/field-shift/#board)** · **[独立统计页](https://field-shift-starlight.silver-joy-9927.chatgpt.site/)**

离线游玩可下载仓库并解压，双击 **index.html**，Windows 也可以运行 **start-game.cmd**。无需安装、登录、联网或构建。

- **方向键 / WASD / 滑动或鼠标拖动** 改变全局重力。有连接条的格子一起滑动，填满任意横行或竖列就消除，不限颜色。消除切断方块时，碎片会分开继续滑。
- **Z** 撤销，最多保留 80 步。**H** 给星图提示。**R** 旋转每日与无尽的下一块。右上角可以打开音乐、切换中英文、减少动效。
- **进度** 每步保存在当前浏览器。没有倒计时，关掉页面下次可以续玩。请尽量沿用同一浏览器和文件位置。移动文件、隐私模式或清理站点数据可能使进度不可用。三个模式各保存一局，更换关卡或难度会替换该模式的当前局。旧版存档键保留，成绩分开计算。
- **声音** 默认静音，点击右上角扬声器开启。在设置里分别调节音乐和音效，默认音乐 66%、音效 58%。关闭配乐再打开会从原处续播。页面隐藏时暂停，重新打开后可能需要先操作一步。

## 选一局

| 模式 | 目标与策略 |
| --- | --- |
| 星图漫游 | 四章 24 关。把带星格子消掉，灰岩所在的行列不能清空。没有步数上限，金星标记最短解。点击左侧关卡编号可以跳关。 |
| 自由造星 | 点击关卡编号 → 自由造星。选 0–3 块月岩和六位编号，发给朋友就能比最短解，例如 1 块月岩、100001。每次最多尝试 45 张布局，找不到符合条件的题会提示换编号。 |
| 每日挑战 | 60 步。按 UTC 日期和难度固定种子，相同操作产生相同结果。入口被堵时从最早的方块开始移除，每块扣 80 分，最低为零。跨日可继续旧局或选新题。 |
| 无尽流动 | 没有步数限制，无法补入下一块时结算。留意下一块的朝向和入场边。 |

计分局每完成一步加 4 分。每次重力结算中每条线 260 分，额外每条再加 180 分，每次后续连锁再加 260 分。补块前后分开计算。每日和无尽按模式与难度各保留本地前十名。

## 每日星榜

在[独立统计页](https://field-shift-starlight.silver-joy-9927.chatgpt.site/)或游戏奖杯页的「游玩人数趋势」中，可切换近 7 天和近 30 天。窗口包含所选日期，默认截至今天。点选图表或用左右键查看单日数据，展开「每日明细」可逐日对照。人数跨难度去重，切换排行榜难度不影响统计口径。

蓝柱为全游戏开玩，金色实线为每日挑战完赛，绿色虚线为回访。回访指同一浏览器在更早的 UTC 日期玩过，今天又有有效移动。同日多次开玩只算一次。浏览器按本地上一游玩日期判断，每日更换标识，只随活动发送是否回访，不上传上一游玩日期或跨日标识。旧记录缺少回访信息时显示「—」，若能确认部分回访则用「≥」显示下限。上线前的日期留空，首日和当天只覆盖部分时段。

在在线版点击右上角金色奖杯，选择日期和难度。当天完成每日挑战后，可以填写 1–12 个文字、数字、下划线或连字符作为公开昵称。每个难度保留个人最佳成绩，榜单显示前 50 名。得分更高者优先，同分时依次比较消除数和提交先后。服务器只接受当前 UTC 日的成绩，北京时间每天 08:00 换题。旧版未记录操作序列的对局需要重新开始才能参赛。

- **全游戏开玩** 统计任意模式至少完成一次有效移动的在线浏览器。**挑战开玩** 统计当天每日挑战的参与浏览器。**挑战完赛** 统计当天通过 60 步重放验证的浏览器，包括未公开成绩的玩家。
- 同一浏览器按 UTC 日期跨难度去重。不同设备、隐私窗口、清理存储及自动化操作都可能影响数字。统计从 2026-12-18 上线时开始，首日不完整，更早日期没有历史数据。离线版不发统计请求。网络或存储异常会导致漏计。
- 在线版用每日随机标识提交活动，完赛时发送压缩后的移动和旋转序列。服务端按原始种子重算成绩，数据库保留每日标识摘要和参与状态，不保存回放。仅主动上榜时保存并公开昵称和成绩。昵称不代表认证身份。

提示会从当前状态做广度优先搜索，深度上限 12，最多扩展 8,000 个状态。超出范围时可撤销或回到之前可解的局面，不代表数学上无解。若 80 步记录内都没找到，恢复操作会回到本题开局。

## 设计参考

从 [2048 的移动与存档](https://github.com/gabrielecirulli/2048/blob/master/js/game_manager.js) 借鉴单步反馈和续玩，从 [A Dark Room 的房间事件](https://github.com/doublespeakgames/adarkroom/blob/main/script/room.js) 借鉴短句叙事，从 [Mindustry 的音轨控制](https://github.com/Anuken/Mindustry/blob/master/core/src/mindustry/audio/SoundControl.java) 借鉴游戏状态与音乐联动。场景、角色、关卡、音乐均为本版制作，未引入上述项目的源码或素材。

## 原声 · 留一盏星光

《留一盏星光》（One Light Left）是一首约 1 分 54 秒的 D 大调 6/8 拍循环曲。立式钢琴弹出主题，大提琴和小提琴接入，钟琴采样与合成泛音组成八音盒音色。音乐已嵌入 HTML，离线可用，首次开启时才解码。移动与消除音效由 Web Audio 实时合成。

录音采样来自 [Versilian Studios · VSCO 2 Community Edition](https://versilian-studios.com/vsco-community/)（CC0）。感谢 [Simon Dalzell / Ivy Audio 的钢琴录音](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Keys/Upright%20Piano/Info.txt)。[乐谱和渲染脚本](music/score.py)使用 NumPy 和 SciPy。[采样清单](music/sources.json)列出[固定版本](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e)的相对路径与 Git blob 哈希。要重新渲染，将清单列出的 WAV 按文件名放到 music 目录，从该目录运行 `python score.py` 得到 mix.wav。游戏内版本为 44.1 kHz 双声道 MP3，128 kbps。

## 代码和验证

- 基于 Lusifes/field-shift 的 9e7f6edb0111cc8a13d7bcfa7624d13e4771f89c。保留 MIT 许可。
- index.html 包含游戏运行所需的代码与配乐。travel 计算重力、消除、碎片与动画帧。solve 搜索解。levels、stories 保存关卡和剧情。generate 生成编号谜题。panorama 与 render 负责绘制。playScore 与 fx 负责声音。
- 运行 `node tests/audio.cjs` 验证音频解码、独立音量、静音、续播和旧存档迁移。无头 Edge 下模拟页面隐藏通知，设置环境变量 AUDIO_HEADED=1 可测试实际标签页切换。
- 在本目录执行 `node tests/check.cjs` 可检查所有最短解、40 组生成题、三个难度的每日局重放与无尽模拟。需要 Node.js 20 或更高，运行游戏本身不需要 Node.js。
- 如已安装 Playwright 和 Microsoft Edge，可执行 `node tests/browser.cjs`。使用独立临时浏览器上下文，不写玩家存档。
- 在线榜单服务独立部署。server/board.mjs 是 Worker 的 /v1 处理函数，server/schema.sql 是 D1 初始化结构。使用 `node tests/export-replay.cjs server/replay.mjs` 从 index.html 提取验分规则。变更玩法后需同步部署验分服务，GitHub Pages 仅发布静态文件。
- 新建数据库按顺序应用 server/schema.sql 与 server/0001_return_visit.sql。已有初始表的数据库仅需应用一次后者。请求 /v1 时可添加 trend=7 或 trend=30，返回截至 day 的升序日期序列。Node 24 下运行 `node tests/board.mjs` 可在内存中验证排行榜、每日去重、回访标记及历史缺口。
