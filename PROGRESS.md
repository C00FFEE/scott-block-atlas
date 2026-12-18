# 《方块炫卡图鉴》（Scott's Block Atlas）阶段性总结与续接指南

> **最后更新**：2026-12-08  
> **当前版本**：**V3.1 充能视觉优化版**（528 词双语例句 + 三频道探险 + 蓝卡充能独立视觉与频道标识 + 钻石进化 + 全套 10 级 16-bit 像素营地原画）  
> **适用对象**：Scott（派派，小学二年级，英语积累源自《我的世界》视频与日常阅读；兴趣点：Minecraft、炫卡斗士/机甲、动物科普、小提琴）。  
> **当前构建状态**：`tsc -b && vite build` 零报错通过；PWA 离线预缓存 **35 个条目（2007.18 KiB）**；已完成桌面端/iPad 视口浏览器端到端实测。

---

## 一、全阶段已完成里程碑（V1 → V3.1）

### V1：工程化重构与小学分级校准
1. **工程架构**：从单文件原型升级为 `Vite 6 + React 18 + TypeScript + Tailwind CSS v4 + vite-plugin-pwa`。
2. **核心去考试化红线（后续迭代不可妥协）**：
   - 严禁倒计时、红叉、刺耳错误音、生命值扣血、排名或断签惩罚。
   - 点击 `🔍 图鉴扫描仪` 激光扫描解锁为「探索蓝卡」，首次独立选对解锁为「熟练金卡」；已获得的金卡/钻石卡永不降级。
3. **日常学词定位**：默认单局 **15 张卡（约 3 分钟）**，词库封顶在小学毕业 / KET 实用水平。

### V2：词库扩充至 528 词 + 例句朗读 + 智能起步
1. **模块化词库（合计 528 词，0 重复 `id`/英文/中文释义，100% 配齐英文例句 + 中文双语翻译）**：
   - `src/data/packs/core_v1.json`：**288 词**（L1–L6 每级 48 词；基础核心 + MC + 动物 + 音乐）
   - `src/data/packs/interests_v2.json`：**120 词**（L2 `14` / L3 `28` / L4 `38` / L5 `28` / L6 `12`；炫卡机甲 `mecha` 32 词、MC 进阶 32 词、动物科普 28 词、小提琴音乐 28 词）
   - `src/data/packs/ket_core_v2.json`：**120 词**（L3 `37` / L4 `44` / L5 `27` / L6 `12`；高频抽象形容词、核心动词、情绪性格与校园日常）
   - 家长面板 `TIER_META` 估算刻度覆盖 **0–2500 词**（L1 `0–200` → L6 `1800–2500`）。
2. **例句整句朗读**：`src/utils/speech.ts` 提供 `speakWord()` 与 `speakText()`（基于 Web Speech API，兼容 iPad Safari）；揭晓区与炫卡背面均配备独立「🔊 听例句」按钮，且卡片背面点例句朗读不会误翻转。
3. **防排除法干扰项与智能起步**：
   - `buildOptions()` 按 **同级同主题 → 同级同类别 → 同级其他 → 相邻级** 分层抽干扰项。
   - 某频道历史 L1 与 L2 均已测 `≥ 5` 词且掌握率 `≥ 85%` 时，新开局自动从 **L3** 起步（前 2 题用 L2–L3 兴趣词暖场），连对 2 题升 1 级，连错/连扫 2 题降级熔断并插播保底词。

### V3：日常提高版（语境双语修补 + 蓝卡充能钻石进化 + 全套 10 级像素营地）
1. **🗺️ 剧情语境修补（语境填空 + 双语留白提示）**：
   - `src/utils/contextSentence.ts` 自动将 528 句例句目标词（兼容大小写与常见词形变化）挖空为发光空格 `____`。
   - 全库 528 词均配有 `exampleZh`（完整中文翻译）与 `exampleZhBlank`（留白中文翻译）：答题时默认显示不剧透答案词的留白中文句（支持 `🙈 隐藏翻译 / 📖 显示翻译` 切换），L1–L3 选项带图标、L4–L6 纯英文选项去拐杖；揭晓后及炫卡背面均呈现完整双语对照。
   - 独立记录于 `store.records.context`，不干扰听/读双频道词汇估算。
2. **⚡ 蓝卡能量充能站（间隔复习 + 💎 钻石炫卡进化）**：
   - `src/engine/review.ts` 管理待充能蓝卡队列（每局最多 10 张，间隔 **1 天 → 3 天 → 7 天**；同日可热身练习，跨不同日期独立答对才推进 `reviewStage`）。
   - `reviewStage >= 2` 进化为最高阶 **「💎 钻石炫卡（diamond）」**，炫卡册支持 `.holo-diamond` 棱镜边框与筛选标签。
3. **⛺ 10 级方块营地建造进化（全套 10 张 16-bit 像素原画）+ 温柔篝火**：
   - `src/data/campLevels.ts` 配置 10 级宽幅度门槛（面向 1,500–2,000+ 词长期成长）：
     `Lv.1 草地小帐篷(0)` → `Lv.2 橡木小木屋(150)` → `Lv.3 农场与动物园(450)` → `Lv.4 红石机关工坊(900)` → `Lv.5 石砖城堡营地(1500)` → `Lv.6 钻石生态基地(2400)` → `Lv.7 下界传送要塞(3600)` → `Lv.8 末地星空塔(5500)` → `Lv.9 悬浮天空之城(8200)` → `Lv.10 传奇方块王国(12000+，满级后每 +1000 能量点亮 1 颗「王国奇观星徽」)`。
   - `public/images/camp/lv1.jpg`–`lv10.jpg` **全套 10 张 16-bit 像素全景原画（960×536）已 100% 生成配齐**并纳入 PWA 预缓存；首页右侧实时展示当前等级基地，点击可打开 16:9 画廊级 `📐 方块营地 10 级建造蓝图` 弹窗并支持已解锁大图全屏放大欣赏。
   - 公平能量规则：解锁新卡无论金卡还是蓝卡均 `+10` 能量，老存档首次升级自动折算初始能量。
   - **今日营地篝火**：完成 1 局探险或今日满 10 点探索能量即点亮篝火并弹出温柔收手提示；只记「累计探险天数」，绝无连签/断签惩罚。

### V3.1：蓝卡充能独立视觉状态与进度透明化（2026-12-08）
1. **独立蓝卡充能结算态（彻底区别于金卡）**：
   - 将 `lastOutcome` 扩展为 `'mastered' | 'assisted' | 'scanned' | 'charged' | 'diamond' | null`。在充能站答对但尚未进化钻石时设为 `'charged'`，舞台框使用全新电光青紫发光态 `.charge-glow`（正确选项按钮同步改用电光青蓝高亮，不再使用金卡 `.gold-glow` 样式）。
   - 结算区展示明确的两格能量进度胶囊（`1/2` 或 `0/2`）与对应提示：跨天推进第 1 阶显示 `⚡ 蓝卡充能 1/2 · 再跨天巩固 1 次进化 💎 钻石卡`，同日热身显示 `⚡ 今日热身充能完成 · 明天再来即可进阶`。
2. **炫卡册探索蓝卡充能进度展示**：
   - `CampView.tsx` 将 `UnlockedCard.reviewStage` 透传给 `HoloCard.tsx`。当 `status === 'scanned'` 且 `reviewStage === 1` 时，卡片正面徽章升级为 **「⚡ 充能 1/2」**，并在卡片底部增加两格半满发光能量条，与 `0/2` 刚扫探索卡一目了然地区分开来。
3. **充能站顶部待充能频道来源标注**：
   - 在 `GameView.tsx` 充能模式右上角动态标注具体待充能频道与阶段（如 `⚡ 认读充能 · 0/2`、`⚡ 听音+认读充能 · 0/2`），结算推进后实时更新为 `1/2`，消除跨频道金卡/蓝卡困惑。
4. **存档兼容与验证**：100% 兼容现有 `localStorage["scott_block_atlas_v1"]` 存档；已完成 `npm run build` 零报错构建与浏览器端到端实测（0 控制台报错）。

---

## 二、核心目录与文件索引

```text
scott-block-atlas/
├── PRD.md                           # 初始产品原则（零压力红线）
├── ANTIGRAVITY_PROMPT.md            # V1 需求文档
├── ANTIGRAVITY_V2_PROMPT.md         # V2 需求文档
├── ANTIGRAVITY_V3_PROMPT.md         # V3 需求文档
├── PROGRESS.md                      # 本阶段总结（新对话/压缩后请先读此文件）
├── README.md                        # 线上部署与离线 TTS 说明
├── scripts/generate-audio.py        # 可选：Edge-TTS 批量生成离线单词 MP3
├── public/
│   ├── icons/                       # PWA 图标 (192 / 512 / apple-touch-icon)
│   └── images/
│       ├── camp-hero.jpg            # 初始营地插画
│       ├── mode-reading.jpg         # 铭文解码插画
│       └── camp/lv1.jpg ~ lv10.jpg  # 全套 10 级 16-bit 像素营地全景原画
└── src/
    ├── types/atlas.ts               # WordEntry / WordRecord / AtlasStore 类型定义
    ├── data/
    │   ├── campLevels.ts            # 10 级营地门槛、星徽延伸与今日篝火状态
    │   └── packs/
    │       ├── index.ts             # 词包注册入口 + TIER_META + TOPIC_META
    │       ├── core_v1.json         # 基础核心词包 (288 词，含双语例句)
    │       ├── interests_v2.json    # 兴趣高阶拓展包 (120 词，含双语例句)
    │       └── ket_core_v2.json     # KET 核心词包 (120 词，含双语例句)
    ├── engine/
    │   ├── adaptive.ts              # 智能起步、抽词、三频道/充能模式、防排除干扰项、熔断
    │   ├── estimator.ts             # 听/读双频道独立词汇量估算与 Markdown 报告
    │   ├── review.ts                # 蓝卡能量充能站间隔复习与钻石炫卡进化
    │   └── storage.ts               # localStorage 持久化、V2->V3迁移折算与 JSON 备份恢复
    ├── utils/
    │   ├── contextSentence.ts       # 例句挖空 ____ 与词形匹配还原
    │   ├── speech.ts                # speakWord（单词）+ speakText（例句）
    │   └── soundEffects.ts          # 柔和 8-bit Web Audio 音效
    └── components/
        ├── TopBar.tsx               # 顶部导航、音效开关、图鉴与家长隐蔽入口
        ├── HomeView.tsx             # 营地横幅、三频道入口、充能站入口与收集条
        ├── CampSceneArtwork.tsx     # 当前等级实景像素画布与篝火状态徽标
        ├── CampBlueprintModal.tsx   # 10 级 16:9 建造蓝图画廊与大图灯箱预览
        ├── GameView.tsx             # 四模式主舞台（含双语语境修补与激光扫描）
        ├── CampView.tsx             # 炫卡收藏册（含钻石/熟练/探索及主题筛选）
        ├── HoloCard.tsx             # 3D 翻转全息炫卡（支持钻石/金/蓝卡与双语例句朗读）
        ├── PixelArtwork.tsx         # 像素 Logo / 耳机 / 地图与代表词 SVG
        ├── ParentGateModal.tsx      # 家长乘法验证弹窗
        └── ParentDashboard.tsx      # 家长洞察面板、报告导出与 JSON 备份恢复
```

---

## 三、本机开发环境与存档安全规则

1. **本机工具链**：
   - Node.js `v22.23.5` 安装于 `~/.local/node`（软链至 `~/.local/bin/node|npm|npx`）；
   - Python 包管理器 `uv` 位于 `~/.local/bin/uv`。
2. **存档兼容铁律**：
   - `STORAGE_KEY = "scott_block_atlas_v1"` 保持不变。
   - **绝不修改或删除已发布 528 词的 `id`**；扩充词库一律追加新词包 JSON（每条须含 `id`、`word`、`zh`、`icon`、`level`、`category`、`topic`、`pack`、`example`、`exampleZh`、`exampleZhBlank`）并在 `src/data/packs/index.ts` 注册。
   - 跨网址 / 换设备迁移：旧页面 **⚙️ → 导出 JSON 备份**，新页面 **⚙️ → 导入 JSON 恢复**。
3. **日常重启局域网预览（供 iPad 访问）**：
   ```bash
   cd /Users/0xc00ffee/Documents/Scott的英语角/scott-block-atlas
   npm run build && npm run preview -- --host
   ```

---

## 四、后续 V4 可选演进方向

1. **公网固定 `https://` 上线**：推送至 GitHub 并绑定 Cloudflare Pages / GitHub Pages（参考 `README.md`），上线后通过 JSON 备份迁移 iPad 存档，彻底脱离 Mac 局域网并激活 iPad 离线 PWA 缓存。
2. **词库继续扩充（528 → 1,000+ 词）**：按 Scott 后续兴趣新增词包（如自然科学科普、数学英语、学校日常进阶、炫卡进阶等）。
3. **可选离线语音包**：若后续需要无网环境一致美音，可运行 `uv run --with edge-tts python3 scripts/generate-audio.py` 生成离线 MP3。
