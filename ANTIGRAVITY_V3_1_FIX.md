# Scott's Block Atlas · V3.1 视觉区分与充能状态优化指令

请阅读当前目录下的 `PROGRESS.md`，并在 **100% 保持现有 `localStorage["scott_block_atlas_v1"]` 存档兼容** 的前提下，修复一个体验上的视觉误解问题：

## 问题背景
目前在「⚡ 蓝卡能量充能站」里，探索蓝卡（`scanned`）跨天巩固第 1 次后，底层状态仍保持 `scanned`（需跨天巩固 2 阶才进化为 `diamond` 钻石卡），但 `App.tsx` 在当场结算时把 `lastOutcome` 设成了 `'mastered'`，导致界面亮起**金卡样式**；过一两天再看图鉴或充能站时，孩子和家长会误以为“已经拿过的金卡被惩罚退回蓝卡了”。

此外，炫卡册里的 `HoloCard` 尚未展示 `reviewStage` 充能进度，跨频道待充能词也没说明是哪个频道在充能。

## 具体优化要求（3 项）

### 1. 给「蓝卡充能阶段成功」独立视觉状态，彻底区别于金卡
- 在 `src/App.tsx` 与 `src/components/GameView.tsx` 中，将 `lastOutcome` 的类型扩展为：
  `'mastered' | 'assisted' | 'scanned' | 'charged' | 'diamond' | null`
- 在 `App.tsx` 的 `session.mode === 'charge'` 分支中：
  - 若 `chargeRes.evolvedToDiamond === true` → `lastOutcome = 'diamond'`（钻石棱镜庆祝特效）。
  - 若尚未进化钻石（第 1 阶推进或同日热身成功）→ `lastOutcome = 'charged'`（**不再使用 `'mastered'` 的金卡样式**）。
- 在 `GameView.tsx` 中，为 `lastOutcome === 'charged'` 设计专属的**电光青蓝/紫电充能样式**（例如青蓝色发光边框 + 明确的两格进度胶囊：`⚡ 蓝卡充能 1/2 · 再跨天巩固 1 次进化 💎 钻石卡`；同日热身则显示 `⚡ 今日热身充能完成 · 明天再来即可进阶`），一眼就能看出是在“蓄力进化”，绝不会和金卡混淆。

### 2. 在炫卡收藏册（`HoloCard`）上展示探索蓝卡的充能进度
- `getAllUnlockedCards()` 返回的 `UnlockedCard` 已经包含 `reviewStage`，请将其从 `CampView.tsx` 透传给 `HoloCard.tsx`。
- 当卡片 `status === 'scanned'` 且 `reviewStage === 1` 时：
  - 卡片正面徽章升级为 **「⚡ 充能 1/2」**（或保留探索卡标签并在卡片角落/底部加一条小巧的半满发光能量条），视觉上明显区分于刚扫出来的 `0/2` 探索蓝卡，让 Scott 直观看到“已经充好一半电，快变钻石卡啦”。

### 3. 充能站顶部标明待充能频道来源（消除跨频道困惑）
- 当某个词在 A 频道已是金卡、但在 B 频道曾扫描为蓝卡而进入充能站时，在 `GameView.tsx` 顶部标签展示具体充能频道与阶段（例如 `⚡ 认读充能 · 1/2` 或 `⚡ 听音+认读充能 · 0/2`），一眼就能明白这张卡是在补哪个维度的能量。

## 验收要求
- 零存档破坏，Scott 现有所有进度与炫卡 100% 保留。
- 运行 `npm run build` 确保 TypeScript 与构建零报错，并在浏览器预览验证充能站第 1 阶结算样式与炫卡册 `1/2` 徽章效果。
- 在 `PROGRESS.md` 追加 V3.1 修复记录。
