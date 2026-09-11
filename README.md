# Field Shift / 共场迁移

> Change gravity so autonomous blocks complete lines before the field fills.  
> 改变全局引力，让自主方块在场域填满前组成完整直线。

**[▶ 在线试玩 / Play now](https://lusifes.github.io/field-shift/)**

一个给长期使用 Codex 和其他 Agent 的脑力工作者准备的短局抽象游戏。你不逐个指挥方块，只改变所有方块共享的环境，让秩序自己出现。单局无需阅读任务、代码或剧情。

## 一键开始

- Windows：双击 `start-game.cmd`
- 其他平台：直接双击 `index.html`

游戏完全包含在一个 HTML 文件中，无安装、无构建、无后端、无网络请求。

## 玩法

- 用方向键或 `WASD` 改变全局引力。
- 手机上可在棋盘滑动，也可点击方向按钮。
- 填满任意横行或竖列即可消除并得分。
- **今日共场**：固定 60 次迁移；相同 UTC 日期、难度和版本会生成相同方块序列。
- **无尽流动**：持续游玩，直到场域无法接纳新方块。
- 轻松、标准、硬核三个难度会改变棋盘大小、初始拥挤度和方块复杂度。

成绩、总局数、消除数、语言、声音和每个难度的本地 Top 10 都保存在浏览器 `localStorage` 中。损坏的存档会明确重置。分享结果不包含方块序列。

## GitHub Pages

仓库已包含 GitHub Actions 工作流。推送到 `main` 后，在仓库 **Settings → Pages → Source** 中选择 **GitHub Actions**，即可发布。

发布地址通常为：

```text
https://lusifes.github.io/field-shift/
```

可在支持 iframe 的网页中嵌入：

```html
<iframe
  src="https://lusifes.github.io/field-shift/"
  title="Field Shift"
  width="100%"
  height="760"
  loading="lazy"
  style="border:0;border-radius:16px"
></iframe>
```

GitHub README 会过滤可执行 HTML 和 iframe，因此 README 中应使用链接或预览图跳转到 Pages；iframe 可用于你自己的主页或其他允许嵌入的网站。

## 扩展内容

所有可扩展数据都在 `index.html` 顶部脚本区域：

- `LEVELS`：棋盘、初始方块和方块复杂度
- `SHAPES`：方块形状
- `C.palettes`：配色组
- `C.clear` / `C.overflow`：中英文笑话反馈
- `C.version`：每日挑战内容变更时递增，避免新旧版本产生不同序列却共享编号

新增内容后直接刷新浏览器即可验证，无需编译。

## 隐私与兼容性

- 纯前端，无追踪、无账号、无 API Key。
- 支持键盘、鼠标、触屏与窄至 360px 的移动屏幕。
- 声音由 Web Audio 即时合成；视觉由 Canvas 和 CSS 绘制。

MIT License
