# 《方块炫卡图鉴》（Scott's Block Atlas）

专为 **Scott（派派）** 打造的零压力 Minecraft 像素风格英语词汇探索与全息炫卡收集 PWA 应用：
- **双频道独立评估**：`🎧 听音召唤`（听力词汇）+ `📜 铭文解码`（认读词汇），后台按 L1–L6 梯度独立采样并随局数收窄估算置信区间。
- **彻底去考试化**：无倒计时、无红叉、无扣分或生命值；不认识的词用 `🔍 图鉴扫描仪` 激光扫描解锁为探索蓝卡，独立选对解锁为熟练金卡。
- **离线 PWA**：支持 iPad Safari 添加到主屏幕全屏离线运行，本地 `localStorage` 持久化进度，支持家长后台 JSON 备份导出/导入与 Markdown 报告生成。

---

## 本地开发

```bash
npm install
npm run dev
```

生产构建验证：

```bash
npm run build
npm run preview
```

---

## 3 步上线部署（获得固定 `https://` 网址）

### 方案 A：Cloudflare Pages（推荐，国内直连访问稳定）
1. 将 `scott-block-atlas` 目录推送到 GitHub 仓库。
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选择该仓库。
3. 构建设置填入：
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   点击 **Save and Deploy**，部署完成后把生成的 `https://*.pages.dev` 链接发到 iPad Safari，点 **分享 → 添加到主屏幕** 即可全屏离线使用。

### 方案 B：GitHub Pages（已内置自动工作流）
1. 将 `scott-block-atlas` 作为仓库根目录推送到 GitHub `main` 分支。
2. 打开仓库 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
3. 每次推送到 `main` 分支会自动触发 [.github/workflows/deploy.yml](.github/workflows/deploy.yml) 构建并发布到 `https://<用户名>.github.io/<仓库名>/`。

### 方案 C：Netlify
1. 在 Netlify 导入该仓库，设置 Build command 为 `npm run build`，Publish directory 为 `dist`，一键部署即可。

---

## 内容扩充指南

### 1. 新增主题词包（无需改业务代码）
1. 在 `src/data/packs/` 下新建词包 JSON（可参考 `core_v1.json`，每个词条支持可选 `imageUrl`、`audioUrl`、`phonetic`、`example` 字段）。
2. 在 `src/data/packs/index.ts` 的 `REGISTERED_PACKS` 数组中导入并加入新词包即可自动合并生效。

### 2. 批量预生成离线真人感 MP3 语音（可选）
应用默认优先加载 `public/audio/{id}.mp3`，找不到时会自动无缝降级到浏览器内置 `Web Speech API`。如果希望在 iPad 离线时也拥有统一且标准的儿童美音朗读，可运行内置 Edge-TTS 脚本一键生成全部 MP3：

```bash
uv run --with edge-tts python3 scripts/generate-audio.py
```

生成的音频会自动写入 `public/audio/`，并在 `npm run build` 后自动纳入 PWA 离线缓存。
