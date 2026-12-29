# Design — Fitness Log v1.1 · Editorial

> **方向已定：Editorial。** 暖纸 + 墨黑 + 朱红，衬线只用于标题和数字。
> 冻结时间 2026-12-11，对应 issue [DQ-01 #24](https://github.com/lichuang1112/fitness-log/issues/24) 与 [DQ-02 #25](https://github.com/lichuang1112/fitness-log/issues/25)。
> 旧的暗色主题（v1.0）作废；暗色主题已在 MO-08 实现（Profile › Appearance：system / light / dark）。v1.1.1（2026-12-29）为无障碍对比度补丁，见 `design-qa.md`。

## 文件

| 文件 | 内容 |
|---|---|
| `wireframes.png` | 六个页面线框（结构层），已套 Editorial 色 |
| `navigation.png` | 页面跳转图，P0 = 实线，P1 = 虚线 |
| `prototype-v4.html` | 可点击高保真原型；顶部切换五个探索方向，正式方向是 Editorial |
| `previews/01-login.png` … `06-profile.png` | 六张 Editorial 定稿截图，报告和 README 直接引用 |
| `tokens.json` | 唯一事实来源（颜色/字号/间距/组件/无障碍），v1.1.1 |
| `tokens.md` | token 的人读版本 + 提测自检清单 |
| `components.md` | 组件库：每个组件的结构、状态、token 绑定与移动端实现位置（DQ-02 的另一半） |

## 为什么是 Editorial

1. **和同类拉开差距**：健身 App 默认是暗色 + 荧光绿（我们最初的 v1 也是），评委一眼看过十几个同类；暖纸 + 衬线的编辑部风在同类里几乎没有。
2. **数据更好读**：纸底上墨黑数字对比度 16:1，细线表格让组数/重量排成真正的表格，而不是卡片堆。
3. **只用一种强调色**：朱红 `#C82D16` 只出现在激活 tab、品牌斜体、涨跌和删除；其余全靠字重和留白分层。
4. **实现成本可控**：只多一个字体文件（约 90KB），没有渐变、没有毛玻璃、没有复杂阴影。

## 颜色

| Token | 值 | 用途 |
|---|---|---|
| `bg` | `#F2E9D7` | 页面纸底 |
| `surface` / `surfaceAlt` | `#FDF8EC` / `#FBF5E7` | 卡片 / 分组表单 |
| `ink` | `#171006` | 文字、主按钮 |
| `muted` / `faint` | `#6C5D45` / `#73654B` | 次要文字 / 装饰 |
| `line` / `lineStrong` | `#E4D7BE` / `#C6B594` | hairline / 结构线 |
| `accent` | `#C82D16` | 唯一强调色（朱红） |

## 字体

| 角色 | 字体 | 用途 |
|---|---|---|
| Display | **Instrument Serif** 400 / 400 Italic | 品牌字、页面大标题、统计数字 |
| Body | **Inter** 400–700 | 所有界面文字 |
| 数字 | Instrument Serif + `tabular-nums` | 容量、组数、重量 |

> 衬线**只**用于 display 和数字；界面文字一律 Inter。斜体只给品牌第二行 `Log` 和对比词。

## 六个页面

| # | 页面 | 说明 |
|---|---|---|
| 01 | Login | 品牌字 `Fitness / Log`，只是入口 |
| 02 | Register | 白名单字段：displayName / email / password |
| 03 | Home | 本周摘要 + 最近训练；周/月分段控件；中间「＋」进录入 |
| 04 | Add workout | 唯一非鉴权表单；分组卡 + 底部固定保存 |
| 05 | Workout detail | 总容量、组记录、备注；Edit / Delete |
| 06 | Profile | 累计数据、设置入口、登出 |

预览：`previews/01-login.png` … `previews/06-profile.png`。

## 交互约定（Mobbin / Dribbble 同款模式）

| 位置 | 约定 |
|---|---|
| Tab bar | Home / Stats / Profile 三个 tab（见 `components.md` §8 决策 D1）；「＋」FAB 右下悬浮进 New session，列表底部留 ≥96 padding |
| Home | `This week / Month` 分段控件仅在原型中；Month 为 P1（禁用但可见），v1 不实现 |
| Add | 左上 Cancel、右上无提交；底部固定主按钮；字段分三组 |
| 详情 | 删除是破坏性操作，必须二次确认；返回不丢草稿 |
| 反馈 | 保存成功：底部 toast「Logged · Bench Press 12×60」2.4s |
| 空态 | 无记录时标题用 `display.m`，配一句「Log your first set」和主按钮 |

## 状态与无障碍

- Loading：骨架屏，卡片轮廓用 `line` 色，不用 spinner。
- Empty：display 标题 + 一句解释 + 主按钮。
- Error：字段级红字 + 顶栏 toast；错误码按 `docs/api.md`。
- Offline：顶部细条「Offline — your last session is cached」。
- 触控目标 ≥ 44×44；列表行 56；对比度见 `tokens.md` 第 6 节。

## 交给移动端的落地清单

1. `expo-font` + `@expo-google-fonts/instrument-serif`（400 + 400 italic），加载完成前用 Georgia 兜底。
2. 颜色/字号/间距全部从 `tokens.json` 取，不许在组件里写字面量。
3. 日/周格式用 `Intl.DateTimeFormat('en-GB')`，不要手写 `Thu, Dec 11`。
4. 删除二次确认用 ActionSheet，不用 Alert（iOS 上 Alert 太重）。
5. 字体引入算依赖变更，需先在 issue [#13](https://github.com/lichuang1112/fitness-log/issues/13) 同步。

## 已知取舍

- **没有 Figma 文件**：原型是单个 HTML，评审用 `prototype-v4.html`，交付给开发的是 token + 截图。组里没有 Figma 席位，不为此单独买。
- **P1 图表占位**：Home 保留虚线框「weekly volume chart — P1」，避免评委以为漏做。
- **暗色主题**：已实现（MO-08，Profile › Appearance：system / light / dark），tokens 已同步。
