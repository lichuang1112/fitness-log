# Design QA · DQ-04（#27）

日期：2026-12-29  ·  负责人：lichuang1112  ·  范围：六个页面 + 暗色主题，基于 `mobile/docs/screenshots/week2|week3` 的真机截图、`tokens.json` 与 `mobile/src` 源码审计。

## 1. 结论

| 检查项 | 结果 |
|---|---|
| WCAG AA 对比度（正文 ≥ 4.5:1，大字号 ≥ 3:1） | 修复前 **3 处不达标** → 修复后全部达标（见 §2） |
| 颜色字面量（组件里硬编码 hex） | 0 处（除 `theme/` 外），全部走 token |
| 字号字面量 | **8 处**未用类型 token（已在 §3 记录，转 MO-10 #22 处理） |
| 间距 | 44 处数值写法，其中 9 处不在 4/8 网格上（多为 2–5px 的微调，见 §3） |
| 暗色模式 | Profile dark 截图已检查，tokens 全部达标；其余页面共用同套 token，未逐屏截暗色（转 MO-10） |
| 1.3× 字体缩放 | 本环境无真机，**未验证**，转 MO-10 #22 |
| 截图归档 | 已归档到 `docs/screenshots/`（7 张，见 §4） |

## 2. 对比度修复（tokens v1.1.1）

用 WCAG 2.1 相对亮度公式计算，修复前：

| 组合 | 修复前 | 比值 | 结果 |
|---|---|---|---|
| light: `faint` on `bg` / `surface` | `#9E8F73` | 2.63 / 2.99 | ❌ 11px 标签、字段名、未激活 tab 全都不达标 |
| light: `accent` on `bg` / `surface` | `#E23A21` | 3.58 / 4.08 | ⚠️ 仅大字号通过，激活 tab/删除文字等小字不达标 |
| dark: `faint` on `surface` | `#8A7A61` | 4.19 | ❌ 略低于 4.5 |

修复后（同步到 `mobile/src/theme/tokens.ts`、`tokens.json`、`tokens.md`、`design/README.md`、`prototype-v4.html`）：

| 组合 | 新值 | 比值 | 结果 |
|---|---|---|---|
| light: `faint` on `bg` / `surface` / `surfaceAlt` | `#73654B` | 4.72 / 5.37 / 5.23 | ✅ AA |
| light: `accent` on `bg` / `surface` | `#C82D16` | 4.53 / 5.16 | ✅ AA |
| light: `accentInk` on `accent` | `#FDF8EC` / `#C82D16` | 5.16 | ✅ AA |
| dark: `faint` on `bg` / `surface` | `#928269` | 5.04 / 4.67 | ✅ AA |
| light `ink` / `muted` / `ok` / `info`、dark `ink` / `muted` / `accent` / `ok` / `info` | 不变 | 5.3–17.8 | ✅ AA |

说明：`light.accent` 从 `#E23A21` 调深到 `#C82D16`，视觉上仍是同一支朱红，但 11px 的激活 tab、错误文字和 Delete 按钮都过了 AA；`accentSoft` 同步为 `rgba(200,45,22,.12)`。

## 3. 未达 8-pt 网格 / 未用 token 的项（转 MO-10 #22）

字号字面量 8 处：

- `app/(tabs)/index.tsx:148`（40/44 的数字）、`app/workout/[id].tsx:175`（46/50）、`src/features/stats/StatsChart.tsx:96`（10/13）、`src/features/workout/WorkoutForm.tsx:323,571,577,589,605`

间距非 4-grid 的 9 处：`login.tsx:304`、`profile.tsx:193`（3）、`(tabs)/index.tsx:195,261,294`（2、130、26）、`_layout.tsx:49`、`WorkoutRow.tsx:43`、`StatsChart.tsx:94`（2）、`PrefillChip.tsx:50`（5）。

建议在 MO-10 的真机通测里一并处理：要么补 token（如 `numeralHero`、`numeralLg`），要么改成现有 token；2px 的微调可以接受，但 26/130 这类硬编码应换成语义化的布局常量。

## 4. 截图归档

`docs/screenshots/`（取自真机 Expo Go）：

| 文件 | 页面 | 来源 |
|---|---|---|
| `01-login.png` | Login（含 session expired 错误条） | week3/09-session-expired.png |
| `02-home.png` | Home 周汇总 | week2/01-home.png |
| `03-add-workout.png` | Add workout（已填表单） | week2/03-form-filled.png |
| `04-workout-detail.png` | Workout detail（含 NEW PR 徽章） | week3/01-detail-pr.png |
| `05-stats.png` | Stats | week3/07-stats.png |
| `06-profile.png` | Profile（light） | week3/05-profile-light.png |
| `07-profile-dark.png` | Profile（dark） | week3/06-profile-dark.png |

注意：现有截图右上角有一个系统级悬浮齿轮（不是 App UI，可能来自截图/录屏工具或 Expo Go），README 已注明；正式提交前（DQ-07/#30）建议关掉它重拍一遍六屏截图并录制演示视频。

## 5. 复验方法

```bash
# 对比度：对 tokens.ts 里的 light/dark 用 WCAG 2.1 公式复算，正文 pair 全部 ≥ 4.5
# 颜色字面量：mobile/ 下除 src/theme/ 外无 hex/rgba
# 类型检查：cd mobile && npm run typecheck（本次改动只改常量值，不改变类型）
```

后续：MO-10（#22）真机通测时补 1.3× 缩放、暗色全屏截图；DQ-07（#30）重拍干净截图 + 录视频。
