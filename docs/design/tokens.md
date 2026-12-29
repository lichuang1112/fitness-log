# Fitness Log · Design Tokens（v1.1 · Editorial）

> 方向已定：**Editorial** 暖纸 + 墨黑 + 朱红。`docs/design/tokens.json` 是唯一事实来源，本文是给人看的版本。
> 改动记录：v1.0 的暗色 / lime 方案作废；暗色主题已在 MO-08 实现（Profile › Appearance：system / light / dark）。v1.1.1 为无障碍对比度补丁。

## 1. 颜色

| Token | 值 | 用在哪 |
|---|---|---|
| `bg` | `#F2E9D7` | 页面底、tab bar 底 |
| `surface` | `#FDF8EC` | 卡片 |
| `surfaceAlt` | `#FBF5E7` | 分组卡（表单） |
| `ink` | `#171006` | 标题、正文、主按钮底 |
| `muted` | `#6C5D45` | 次要文字（≥13px 才可用） |
| `faint` | `#73654B` | 微文字、字段名、占位符、未激活 tab（AA ≥ 4.5，v1.1.1 起） |
| `line` / `lineStrong` | `#E4D7BE` / `#C6B594` | hairline / 结构线 |
| `accent` | `#C82D16` | 唯一的强调色：激活 tab、品牌斜体、涨跌标记（小字也过 AA 4.5） |
| `accentSoft` | `rgba(200,45,22,.12)` | chip 底 |
| `ok` / `info` | `#0B6B43` / `#1B2FA8` | 新 PR / P1 标记 |

规则：一屏只用**一个**强调色；语义色只允许出现在 PR、错误、P1 三处。

## 2. 字体

| 角色 | 字体 | 说明 |
|---|---|---|
| Display | **Instrument Serif** 400（含 Italic） | 只给品牌字、页面大标题、统计数字 |
| Body | **Inter** 400 / 500 / 600 / 700 | 所有界面文字 |
| Mono | `ui-monospace` | 训练容量、日志等数字列（选配） |

| Token | 字号 / 行高 | 字重 | 用例 |
|---|---|---|---|
| `display.xl` | 52 / 1.0 | 400 serif | 登录页 `Fitness / Log` |
| `display.l` | 40 / 1.05 | 400 serif | Home `This week` |
| `display.m` | 30 / 1.15 | 400 serif | 详情页运动名、空状态 |
| `numeric` | 34 / 1.0 | 400 serif + tabular | 总容量、组数 |
| `title` | 26 / 1.2 | 700 | 区块标题 |
| `headline` | 20 / 1.3 | 600 | 列表主文案 |
| `body` | 16 / 1.5 | 400 | 正文、输入值 |
| `small` | 13 / 1.45 | 500 | 辅助说明 |
| `micro` | 11 / 1.2，字距 1.8，大写 | 600 | 字段名、ticker、眉题 |

三条硬规则：

1. 衬线只出现在 display 和数字，界面文字一律 Inter。
2. 斜体只给品牌第二行 `Log` 和「对比词」（如 *best week*），不要整句斜体。
3. 数字用 tabular-nums，切页时不跳位。

## 3. 间距 / 圆角 / 尺寸

- 间距：`4 8 12 16 20 24 32 40 48 64`，页面左右边距固定 **20**。
- 圆角：`10`（小控件）、`18`（卡片）、`24`（大卡）、`999`（按钮 / chip）；分割线圆角 `0`。
- 屏幕基准：390 × 844；触控区最小 **44×44**，列表行 **56**，输入框 / 按钮高 **56**，tab bar **92**（中间圆形 + 56）。

## 4. 层级与动效

- Editorial **不用投影**：层级靠 1px hairline + 纸底 `surface`。
- 唯一例外：底部固定按钮条可用 `0 -8px 24px rgba(23,16,6,.06)`。
- 缓动 `cubic-bezier(.2,.7,.3,1)`；时长 `140 / 240 / 380`。
- ticker 26s 循环，`prefers-reduced-motion` 时暂停；页面切换 240ms 位移 8px + 淡入。

## 5. 组件速查

| 组件 | 关键值 |
|---|---|
| 主按钮 | 墨黑底、纸色字、56 高、pill、按下 `opacity .88` |
| 次按钮 | 透明底、`1px lineStrong`、56 高 |
| 输入框 | 透明底、只有下边线、label 用 `micro`、聚焦时下边线变 `ink` |
| 分组卡 | `surfaceAlt` + `1px line` + 18 圆角 + 内部 1px 分割 |
| 分段控件 | 32 高、pill、选中墨黑底纸字 |
| 步进器 | 56 高、`rgba(23,16,6,.05)` 底、10 圆角 |
| Tab bar | 1px 顶线、激活 `accent`、中心圆形主操作墨黑 |
| Toast | 墨黑底、纸字、10 圆角、2.4s |

## 6. 提测前的自检（给 B 和 C）

- [ ] 所有颜色、字号、间距都能在 `tokens.json` 里找到来源，代码里没有新的字面量。
- [ ] 屏幕宽度 320 时标题不截断；200% 字号下不重叠。
- [ ] 触控目标全部 ≥ 44；列表整行可点。
- [ ] PR / 涨跌不只靠颜色表达。
- [ ] `prefers-reduced-motion` 下没有无限动画。
