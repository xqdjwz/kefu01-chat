<div align="center">
  <img src="docs/logo.svg" width="112" alt="在线客服系统 Logo">

  <h1>在线客服聊天系统</h1>

  <p>基于 <b>Cloudflare Workers + D1</b> 的轻量在线客服 · 中英双语 · 外贸询盘 · 免费额度即可跑</p>

  <p>
    <a href="https://github.com/xqdjwz/kefu01-chat/stargazers"><img src="https://img.shields.io/github/stars/xqdjwz/kefu01-chat?style=social" alt="Stars"></a>
    <img src="https://img.shields.io/badge/license-MIT-blue" alt="License">
    <img src="https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white" alt="Cloudflare Workers">
    <img src="https://img.shields.io/badge/数据库-D1-003B57?logo=sqlite&logoColor=white" alt="D1">
    <img src="https://img.shields.io/badge/对象存储-R2-12b8c8" alt="R2">
    <img src="https://img.shields.io/badge/版本-v4.0-4f7cff" alt="Version">
  </p>

  <p>
    <b>零服务器</b> · <b>零数据库费用</b> · <b>一条网址同时是访客端和客服端</b> · <b>中英双语 / 自动翻译</b>
  </p>

  <p>
    <a href="./Cloudflare部署完整教程.md"><b>📘 中文部署教程</b></a> ·
    <a href="./DEPLOY-en.md"><b>🌍 English Deployment Guide</b></a> ·
    <a href="#功能">功能</a> ·
    <a href="#部署">部署</a> ·
    <a href="#常见问题">常见问题</a>
  </p>
</div>

---

> ⭐ **如果这个项目帮到你，点个 Star 支持一下。** 不用装软件、不用命令行，**Fork 仓库 + Cloudflare 导入仓库**就能部署，详细步骤见 [Cloudflare 部署完整教程（Fork 版）](./Cloudflare部署完整教程.md)。

> ⚠️ **项目声明**：本项目为开源的在线客服系统，仅供学习、研究与合法业务使用。请遵守所在地法律法规；项目作者及贡献者不对使用本项目开展的业务内容或服务承担责任。遇到问题请通过 GitHub 提交 issue，请勿将开源项目用于违法违规用途。

## 📸 界面预览

| 访客端（中文）`/` | 访客端（English）`/?lang=en` | 客服工作台 `/agent` |
| :---: | :---: | :---: |
| ![访客端](docs/preview-visitor.png) | ![访客端英文](docs/preview-visitor-en.png) | ![客服工作台](docs/preview-agent.png) |

> 更多当前版本实拍截图（后台登录、设置面板-外贸多语言、设置面板-推送通知、备注弹窗）在 `预览/` 目录。

| 需求 | 现在的实现 |
| --- | --- |
| 前台打开域名就能对话 | `/` 直接进聊天，不用注册；身份存在浏览器本地，刷新不丢记录 |
| 后台输入口令登录 | `/agent` 输入「客服名称 + 口令」进入；**第一次登录时输入的口令，自动成为系统口令** |
| 互相实时聊天 | 双方 2 秒内自动同步（页面在后台时降到 8 秒，回到前台立即补拉） |
| 文字 / 表情 / 图片 | 输入框右侧有表情面板；图片选完自动压缩再上传 |
| 撤回 | 120 秒内可撤回，只有发送方能撤，双方都显示"撤回了一条消息" |
| 删除 | 只对自己隐藏，对方那边不受影响 |
| 备注顾客 | 会话右上角铅笔按钮，备注只在自己工作台显示 |
| 修改客服名称 | 工作台「设置」里改，对方消息上方显示完整名称（不再只显示首字）；名称下方还可上传客服头像，不上传时用首字圆框 |
| 自动欢迎语 | 「设置」里可开关、改内容、改署名；新访客进来自动发一条；英文访客可单独填英文欢迎语 |
| 已读 / 未读 | 自己发的消息下方显示「已读 / 未读」；会话列表有未读数字角标 |
| 空间用量 | 「设置」里直接显示已用多少 / 共 5GB / 剩余多少、还能发多少条，可设自动清理 |
| 访客 IP / 归属地 / 来源 / 设备 | 自动记录（Cloudflare 边缘数据，免费），会话列表和会话顶部都能看到；设备形如「iPhone · 微信」「Windows · Edge」 |
| 拉黑客户 | 会话顶部「拉黑」按钮，拉黑后对方发不了消息、不能留联系方式，记录都保留；再点一次可撤销 |
| 关键词自动回复 | 在线、离线两套规则，预置好常用词（含 hello / price / shipping 等英文词条）；一行一条 `关键词=回复`，后台随时改 |
| 消息提示音 | 内置"叮—咚"三音（约 1 秒），**响铃次数可设 1～5 次**，可试听，**可上传自己的提示音**（MP3/M4A/OGG/WAV，≤400KB），可一键恢复默认；**不打开那个会话也会响**，同时弹「新消息 · 某某」提示 |
| 访客留联系方式 | 访客端「留联系方式 / Contact info」按钮；表单按语言自动切换：国内访客填手机号 / 微信 / QQ / 邮箱，外贸访客填 Email / WhatsApp / Telegram；后台会话顶部、导出 CSV、推送同步显示 |
| 消息推送 | **6 个渠道可任选、可同时开**：Server酱、PushPlus（微信）、钉钉群机器人、企业微信群机器人、Bark（iPhone）、**Telegram 机器人（外贸推荐）**；同一会话 5 秒内最多一条 |
| 删除会话 | 会话顶部「删除会话」，二次确认后永久删除该访客的会话 + 全部消息 + 图片，释放 D1 空间（删前建议先导出） |
| 导出聊天记录 | 会话标题栏「导出」，下载 CSV，Excel 手机都能直接打开 |
| 对话结束语 | 会话顶部「结束对话」：自动发一条可自定义的收尾消息并标记结束；访客再发消息自动重新开始；可设「沉默 N 分钟自动结束」 |
| 同一 IP 不再新起会话 | 同一 IP 再次进入接着原会话聊，欢迎语不重发；可在设置里开关、设合并窗口，支持一键「合并历史重复会话」 |
| 嵌到自己网站 | 项目自带 `public/embed.js`，一行配置出右下角悬浮客服；也可用 iframe 直接嵌 |
| 🌍 中英双语界面 | 访客端按浏览器语言自动切换中文 / 英文，也可网址加 `?lang=en` 或 `?lang=zh` 强制指定；英文欢迎语、结束语可单独填写 |
| 🌍 自动翻译（英 ⇄ 中） | 接入 Cloudflare Workers AI：英文访客消息自动译成中文给客服看，客服中文回复自动译成英文给访客看；气泡下方可「查看原文 / 查看译文」切换；未绑定 AI 时自动跳过，不影响聊天 |

<a id="功能"></a>

## ✨ 功能

**访客端**
- 打开网址直接聊天，**不需要注册登录**，身份存在浏览器本地，刷新不丢记录
- 文字、表情、图片（上传前自动压缩）
- 撤回（默认 120 秒内，仅发送方可撤回，双方都看到撤回提示）
- 删除（只对自己隐藏，不影响对方）
- 自己发出的消息显示 **已读 / 未读**
- 图片点击全屏查看，消息上方显示完整客服名称和头像
- 「留联系方式」按钮：国内表单（手机号 / 微信 / QQ / 邮箱）或外贸表单（Email / WhatsApp / Telegram），可不填
- 命中关键词自动收到回复（带「自动回复」标签）
- 中英双语：按浏览器语言自动切换，`?lang=en` / `?lang=zh` 可强制指定

**客服工作台**
- 口令登录，首次登录输入的口令即成为系统口令，可自定义客服名称
- 会话列表按最新消息排序，带**未读角标**、对方**在线小绿点**、最后一条消息预览
- 备注顾客（仅自己可见）、**导出聊天记录 CSV**
- **对话结束语**：一键「结束对话」自动发出收尾消息并标记结束，访客再发消息自动重新开始；也能设置沉默 N 分钟自动结束
- **同一 IP 复用会话**：清缓存 / 换浏览器再进来接着原会话聊，不重复发欢迎语；支持一键合并历史重复会话
- 设置面板：店铺名称、客服名称、头像、自动欢迎语、修改口令
- 设置面板：**接待状态（在线 / 离线）**、新消息提示音、两套关键词自动回复、6 个消息推送渠道
- 设置面板：**存储用量面板 + 自动清理 + 立即清理**
- 会话信息显示**访客 IP / 归属地 / 来源网站 / 设备 / 联系方式（含 Email、WhatsApp、Telegram）**
- 窄屏自动切换「会话列表 → 聊天」单栏布局

**国际版 / 外贸（v4.0 新增）**
- 访客端中英双语，英文界面下默认店铺名显示 Online Support、客服名 Support
- 后台可单独填写「英文欢迎语」「英文结束语」；留空时开启翻译会自动翻译中文文案
- 「联系方式表单」可选：自动（按访客语言）/ 国内 / 外贸
- 自动翻译（Workers AI `@cf/meta/m2m100-1.2b`）：客服后台看到中文译文，英文访客看到英文译文，可随时看原文
- Telegram 机器人推送：外贸询盘直接推到手机 Telegram

**其他**
- `public/embed.js`：一行配置给任意网站加右下角悬浮客服按钮（也支持 iframe 直接嵌）
- 图片默认存 D1；开通 R2 后自动优先走 R2，单张上限放宽到 5MB

## 二、需要准备什么

1. 一个 Cloudflare 账号（免费注册，不要信用卡）
2. 一个 GitHub 账号（免费）
3. 电脑浏览器（Chrome / Edge 都行）
4. 没有GitHub的话，这里获取 https://shop.xqdj.site/product/github-du-xiang-cheng-pin-zhang-hao
5. 推荐开通R2，不开通也能部署，这里获取 https://shop.xqdj.site/product/cloudflare-r2-cun-chu-tong-kai-tong

D1 数据库、Workers、Workers AI 都在免费额度里，不用买服务器、不用买数据库。

---

<a id="部署"></a>

## 三、五步部署（Fork + Cloudflare，全程网页操作）

先去项目仓库 [xqdjwz/kefu01-chat](https://github.com/xqdjwz/kefu01-chat) 点一下 **Star ⭐**，再点右上角 **Fork**，把仓库复制到你自己账号下。后面所有改动都在**你自己名下的 fork 仓库**里做。

### 第 1 步：在 Cloudflare 建一个 D1 数据库

1. 登录 Cloudflare → 左侧菜单找到 **存储和数据库 / Storage & Databases** → **D1 SQL Database**
2. 点 **Create database / 创建数据库**，名称填 `kefu01_db`（要和 `wrangler.toml` 里的 `database_name` 一致）
3. 创建好进入数据库详情页，复制页面上的 **Database ID**（一串像 `a1b2c3d4-1234-...` 的字符），先记在记事本里

> 建库时**不用**建表、不用执行任何 SQL —— 程序第一次运行会自己把表建好。

### 第 2 步：开通 R2 并创建存储桶（推荐）

R2 用来存聊天图片，开了以后图片不占 D1 空间，能发更大的图；不开也能用，图片会存进 D1（单张约 700KB 以内）。

1. Cloudflare 左侧 **R2 Object Storage**（或 Storage & databases → R2）→ 点 **Enable R2 / 开通 R2**，选 **Free / 免费套餐（$0/月）**
2. 部分账号会要求添加付款方式（信用卡 / PayPal），只是账号验证，**不超额不会扣费**；不想绑卡就跳过这一步，后面 `wrangler.toml` 里 R2 三行保持注释
3. 点 **Create bucket / 创建存储桶**，名称填 `kefu01-files`（必须和 `wrangler.toml` 的 `bucket_name` 完全一致，建完不能改名）
4. Location 选 **Automatic**，点 **Create bucket**

> **不用**开启 Public access（公开访问），也**不用**创建 R2 API Token：本项目通过 Worker 绑定读取图片，桶保持私有即可。

### 第 3 步：改你 fork 里的 `wrangler.toml`

1. 打开你自己 fork 的仓库 → 点开根目录 `wrangler.toml` → 点铅笔图标编辑
2. 找到这一段：

```toml
[[d1_databases]]
binding = "DB"
database_name = "kefu01_db"
database_id = "fb1b57cc-5b47-4439-8ca6-3ca068abb346"
migrations_dir = "migrations"
```

这里的 `database_id` 是作者仓库里的示例值，**不能直接用**。把引号里的内容换成第 1 步你自己复制的 **Database ID**，例如：

```toml
database_id = "a1b2c3d4-1234-5678-9999-abcdefabcdef"
```

3. 如果第 2 步建了 R2 桶，把下面三行前面的 `#` 去掉：

```toml
[[r2_buckets]]
binding = "BUCKET"
bucket_name = "kefu01-files"
```

4. 自动翻译需要 `[ai]` 绑定，仓库里默认已经写好（`[ai]` 换行 `binding = "AI"`），不用改；如果你的账号暂时不支持 Workers AI，把这 `[ai]` 两行前面加 `#` 注释掉也能正常部署，只是「自动翻译」开关不生效
5. 页面下方 **Commit changes** 保存

### 第 4 步：让 Cloudflare 自动部署你的 fork

1. Cloudflare 控制台 → **Workers & Pages** → **Create / 创建**
2. 选 **Workers** → **Import a repository / 导入仓库**（第一次用会让你授权 GitHub，点同意）
3. 选中**你自己名下的** fork（列表里显示 `你的用户名/kefu01-chat`，别选成作者的原始仓库），分支选 `main`
4. 构建命令填：`npm install`
   部署命令填：`npx wrangler deploy`
   （如果页面已有默认值，留着默认的也行，只要最终是 `npx wrangler deploy`）
5. 点 **Save and Deploy / 保存并部署**，等 1～2 分钟

部署成功后页面会给你一个网址，形如：

```
https://cf-kefu-chat.你的子域.workers.dev
```

- 访客端 = 这个网址本身
- 客服工作台 = 网址后面加 `/agent`
- 英文访客端 = 网址后面加 `/?lang=en`（访客浏览器是英文也会自动显示英文）

以后你在 fork 里改任何文件（包括改 `wrangler.toml` 的配置），Cloudflare 都会自动重新部署，不需要手动操作。
作者更新后，在 fork 首页点 **Sync fork → Update branch** 即可；同步时注意保留你自己的 `database_id` 和 `bucket_name`。

### 第 5 步：第一次登录，把口令定下来

1. 手机或电脑打开 `https://xxx.workers.dev/agent`
2. **客服名称**：填你想显示的名字（例如 `小旗`）
3. **客服口令**：随便设一个 ≥ 4 位的口令（**这一次输入的口令就会成为系统口令**，之后所有客服都用它登录）
4. 点「进入工作台」

进去后点左下角 **设置**，可以马上改：店铺名称、我的客服名称、客服头像、欢迎语开关/内容/署名、口令、接待状态（在线/离线）、提示音、联系方式收集、两套关键词自动回复、消息推送（含 Telegram）、**外贸 / 多语言（英文欢迎语、联系方式表单、自动翻译）**、自动清理。

然后把这个访客端网址发给顾客，顾客点开就能聊天，你在工作台就能收到。

> 数据表由 Worker 首次请求自动创建，不需要执行 migrations。
> 逐步图文（含 R2 开通问答、12 项自检、报错排查）：**[Cloudflare 部署完整教程（Fork 版）](./Cloudflare部署完整教程.md)** ｜ **[English Guide](./DEPLOY-en.md)**

---

<a id="国际版"></a>

## 🌍 国际版（外贸）怎么用

1. **开启自动翻译**：部署时 `wrangler.toml` 已带 `[ai] binding = "AI"`；进后台「设置 → 外贸 / 多语言 → 自动翻译（英⇄中）」打开开关并保存。之后英文访客发来的消息，客服端气泡里显示中文译文（下面有「查看原文」）；客服的中文回复会译成英文给访客看（下面有「Show original」）。v4.1 起，即使访客页面是中文界面，只要访客打的是英文也会自动翻译；后台「设置 → 自动翻译」下面有「测试翻译」按钮和最近一次翻译成功/失败记录，详见常见问题。
2. **英文欢迎语 / 结束语**：同一栏里填写英文欢迎语、英文结束语，留空则使用中文文案（开启翻译时自动翻译）。
3. **联系方式表单**：可选「自动（中文访客=国内表单，英文访客=外贸表单）」「国内」「外贸」。外贸表单收集 Email / WhatsApp / Telegram，会话顶部、CSV 导出、消息推送都会带上。
4. **英文访客端**：把 `https://你的域名/?lang=en` 发给海外客户，或直接发主域名（客户浏览器是英文会自动切英文）。
5. **Telegram 推送**（推荐给外贸客服）：
   - 在 Telegram 里搜索 **@BotFather** → 发送 `/newbot` → 按提示起名字，拿到 **Bot Token**（形如 `123456789:AAH...`）
   - 搜索 **@userinfobot** → 发任意消息，拿到你的数字 **Chat ID**
   - 先给你的机器人发一句 `/start`（否则机器人不能主动给你发消息）
   - 进后台「设置 → 消息推送通知」打开「开启推送」，填 ⑥ Telegram 机器人 Token 和 Chat ID，保存
   - 让访客发一条消息测试，手机 Telegram 会收到提醒

---

## 🗂 目录结构

```
kefu01-chat/
├── src/index.js                   # Worker：API + 静态资源路由 + 自动建表
├── public/
│   ├── index.html                 # 访客端（中英双语）
│   ├── agent.html                 # 客服工作台（登录/设置/备注/结束对话/外贸多语言）
│   ├── embed.js                   # 悬浮客服按钮
│   └── assets/                    # 共用样式与聊天核心
├── migrations/                    # 建表 SQL（仅参考，运行时会自动建表）
├── wrangler.toml                  # Cloudflare 配置（database_id、[ai] 绑定）
├── docs/                          # README 用预览图、Logo 与赞赏码（docs/reward）
├── 预览/                          # 当前版本实拍截图
├── Cloudflare部署完整教程.md       # 中文图文部署教程
├── DEPLOY-en.md                   # English deployment guide
├── 部署说明.md / 升级说明.md / CHANGELOG.md
└── README.md
```

## ⚙️ 配置

`wrangler.toml` 的 `[vars]` 只是**初始默认值**，部署后可在「工作台 → 设置」里改并立即生效：

| 变量 | 说明 |
| --- | --- |
| `SHOP_NAME` | 店铺名称 |
| `WELCOME_ENABLED` / `WELCOME_TEXT` | 自动欢迎语开关与内容 |
| `RECALL_WINDOW_SEC` | 撤回时限（秒） |
| `AUTO_DELETE_DAYS` | 消息自动清理天数，0 为不清理 |
| `MAX_IMAGE_MB` | 单张图片上限（D1 模式建议 1，R2 模式可 5） |

国际版相关设置（联系方式表单、英文欢迎语/结束语、自动翻译、Telegram）都在后台「设置」里，不需要改文件。

## 💻 本地开发（可选）

```bash
npm install
npx wrangler dev      # 本地起服务
```

<a id="常见问题"></a>

## ❓ 常见问题

**Q：怎么确认部署的是最新版？**
浏览器打开 `你的域名/api/health`，返回里有 `"version":"v4.3-2026-12-21"`、`"features"` 包含 `i18n`、`intlContact`、`autoTranslate`、`telegramPush` 就是最新版；如果部署了 `[ai]` 绑定还会显示 `"ai":true`。看不到 `"version"` 或版本号更低，说明 Cloudflare 跑的还是旧代码，检查 fork 里的 `src/index.js`、`public/` 是否为新版（作者更新后在 fork 首页点 **Sync fork**）。

**Q：部署完打开是 500，提示"服务暂时不可用"？**
大概率是 `wrangler.toml` 里的 `database_id` 还是作者的示例值（或填错了）。回你的 fork 改成自己第 1 步复制的 Database ID，等它自动重新部署（或到 Cloudflare 的 Deployments 点 Retry）。

**Q：忘记客服口令了怎么办？**
最简单的办法：Cloudflare 控制台 → Storage & Databases → D1 → `kefu01_db` → 打开 Console（SQL 控制台），执行：

```sql
DELETE FROM settings WHERE key = 'passcode_hash';
DELETE FROM agents;
```

执行完再打开 `/agent`，重新输入名称和口令就等于重新设置了系统口令。（旧会话数据都还在。）

**Q：想改店铺名、欢迎语、撤回时限？**
店铺名和欢迎语在「工作台 → 设置」里改，立即生效。撤回时限在 GitHub 上改 `wrangler.toml` 的 `RECALL_WINDOW_SEC`（单位秒），提交后自动部署。

**Q：自动翻译打开了但不生效 / 开关是灰的？**
检查 `wrangler.toml` 里是否有：

```toml
[ai]
binding = "AI"
```

改完提交，等 Cloudflare 重新部署；再打开 `/api/health` 看 `"ai"` 是否为 `true`。如果账号暂时不支持 Workers AI，去掉这两行也不影响其他功能，只是没有自动翻译。

**Q：英文访客端怎么打开？**
直接发主域名即可（访客浏览器是英文会自动显示英文），也可以发 `https://你的域名/?lang=en` 强制英文；`?lang=zh` 强制中文。

**Q：关键词自动回复怎么写？为什么没触发？**
后台「设置」里一行一条，写成 `关键词=回复内容`（例如 `价格=方便说下您要咨询的项目吗？我给你报价~`，英文可用 `price=Could you tell me the size and quantity you need?`）。匹配是"包含匹配"，访客那句话里带这个词就触发。没触发的常见原因：接待状态是离线（走的是离线那套规则）、该套规则的总开关被关掉、或者写的时候漏了等号。

**Q：为什么一定要点开那个会话才响？**
这版已经改掉：后台轮询时对比"每个会话最后一条访客消息时间"，只要有任何新访客消息就响铃并在右下角弹提示，不需要点开会话。唯一前提是后台页面处于打开状态（手机切后台会被系统冻结，建议配合推送）。

**Q：怎么彻底删掉某个客户的聊天记录？**
点开那个会话，顶部右边有红色的「删除会话」，确认后整个会话、消息、里面的图片都会删掉，空间立刻释放；想留底就先点「导出」。删完访客再刷新页面会自动开新会话，不影响他继续咨询。

**Q：拉黑客户后对方还能发消息吗？**
不能。拉黑后访客端会看到"本次对话已被客服关闭"，输入框变灰；联系方式也提交不了，推送也不会再推这个会话。聊天记录、IP、设备、备注全部保留，撤销拉黑后刷新页面就能继续聊。

**Q：提示音太小声、只响一下就没了？**
打开后台「设置」→「新消息提示音」，把**响铃次数**调成 3～5 次再点「试听」。内置铃声已是三音叠加、音量 0.6、时长约 1 秒，每轮间隔 1.25 秒重复。还想更响就上传自己的铃声（2～5 秒的 MP3，≤400KB）。系统媒体音量是上限，浏览器不能超过它。

**Q：为什么来访消息不响提示音？**
浏览器规定页面必须先被点击过一次才允许播放声音。打开后台后随便点一下空白处，之后新消息就会响。手机切到后台时系统可能直接限制声音，这种情况建议开消息推送。

**Q：推送想加到钉钉 / 企业微信 / Telegram / iPhone，怎么弄？**
后台「设置」→「消息推送通知」里有 6 栏：① Server酱 ② PushPlus ③ 钉钉群机器人 ④ 企业微信群机器人 ⑤ Bark ⑥ Telegram 机器人（Bot Token + Chat ID，外贸推荐）。填哪栏就推哪栏，可以同时填多个。钉钉/企微的 Webhook 地址前面必须带官方域名（后台会校验），群里机器人的"自定义关键词"填「访客」或关掉关键词校验，否则会被拒收。Telegram 机器人要先在 @BotFather 创建，并先给机器人发一句 `/start`。

**Q：后台会话顶部的 IP 和位置怎么不准？**
IP 定位本身只到城市，访客用 VPN / 代理 / 苹果隐私中继时会指到别的城市。免费 Cloudflare 提供的就是这个精度，接口不额外花钱。

**Q：怎么把客服窗口放到自己网站上？**
用项目自带的 `embed.js`，在你网站页面底部加两行：

```html
<script>window.cfKefuConfig = { url: "https://你的worker域名", btnText: "在线客服" };</script>
<script src="https://你的worker域名/embed.js"></script>
```

右下角会出现悬浮客服按钮，点开就是聊天窗；

也可以直接嵌入网站。
```html
<iframe src="https://你的worker域名/" style="width:100%;height:640px;border:0"></iframe>
```

**Q：导出的聊天记录是什么格式？**
CSV（Excel / WPS / 手机表格都能直接打开，中文不乱码）。会话标题栏右边「导出」按钮对应单个会话；图片消息导出的是图片链接。

**Q：图片发不出去，提示图片太大？**
没开 R2 时图片存在 D1，单张上限 700KB（前端会自动压缩到 400KB 以内，一般手机截图、商品图都能发）。如果要发大图，可以启用 R2：
1. Cloudflare 控制台 → **R2** → Create bucket，名字 `kefu01-files`（R2 需要在控制台里开通一次，可能要求绑定付款方式，免费额度 10GB）
2. 在你的 fork 打开 `wrangler.toml`，把这三行前面的 `#` 去掉：

```
[[r2_buckets]]
binding = "BUCKET"
bucket_name = "kefu01-files"
```

3. 提交后自动部署，程序会自动优先用 R2 存图，D1 里不再存图。

**Q：自动翻译打开了，但感觉没生效 / 看到的还是中文，是怎么回事？**

先分清您看到的「中文」是哪一种：

- **访客用英文发消息，客服端气泡里显示的是中文** → 这正是翻译成功的样子！中文译文气泡下面会有一个小字按钮「查看原文 / 查看译文」，点一下就能看到访客发来的英文原文。客服直接在下面输入中文回复，英文访客那边会自动收到英文译文（访客端气泡下面有「Show original」）。客服后台界面本身始终是中文的，不会变成英文。
- **访客用英文发消息，客服端气泡里显示的还是英文、下面也没有「查看原文」按钮** → 这才是翻译没生效。按下面顺序检查（v4.1 起后台「设置 → 自动翻译」下面有「测试翻译」按钮，点一下就能判断）：

1. 打开 `https://你的域名/api/health`，确认两件事：`"version"` 是 `v4.3-2026-12-21`（或更高），以及 `"ai": true`。
2. `"ai": false`：说明 Workers AI 没绑定成功。检查你 fork 里的 `wrangler.toml` 是否有这两行（仓库默认就有，别删；前面不能有 `#`）：
   ```toml
   [ai]
   binding = "AI"
   ```
   改完提交，等 Cloudflare 自动重新部署。如果提示账号不支持 Workers AI，换一个 Cloudflare 账号，或在 Cloudflare 控制台 AI → Workers AI 里点一次开通。
3. `"ai": true` 但测试翻译报错：后台设置里会直接显示红色的「最近一次自动翻译失败：原因」。常见是账号还没开通 Workers AI（进 Cloudflare 控制台 → AI → Workers AI → 点启用），或免费额度用完。
4. 确认后台「设置 → 自动翻译（英 ⇄ 中）」开关是**打开并保存**状态，再让访客重发一句英文测试。
5. 以前只有访客页面是英文（`?lang=en` 或英文浏览器）时才会翻译；**v4.1 起只要访客打的字是英文，即使访客页面是中文界面也会自动翻成中文**，并把该会话记为英文客户，后续客服的中文回复也会自动翻成英文给访客。

**Q：上传了客服端头像，但没生效 / 访客那边还是旧头像或首字母？**

v4.1 已修复这个问题：上传后头像会立刻出现在客服聊天窗口和设置预览里，访客端重新打开/刷新页面也能看到新头像（头像地址每次上传都不同，不会再被浏览器缓存旧图挡住）。另外上传前会自动裁成 256×256 的 JPG，手机原图也不用担心太大。如果上传时弹出红色提示，按提示原因处理（图片格式仅支持 JPG / PNG / GIF / WebP）；如果部署的是旧版，请 Sync fork 到 v4.1 再试。

## 🤝 参与贡献

欢迎提 Issue 和 PR，见 [CONTRIBUTING.md](./CONTRIBUTING.md)。如果这个项目对你有用，**Star ⭐** 是最好的支持。

## 赞助与支持
- 如果这套系统为您的店铺经营或日常工作带来了实际帮助，欢迎通过下方二维码自愿赞赏，感谢您的信任与支持，祝您客源广进、生意兴隆。
<img width="230" height="230" alt="图片_20260422112858_1816_2" src="https://github.com/user-attachments/assets/cfa11bcf-0684-4d05-84dc-67377df34626" />
<img width="230" height="230" alt="alipay" src="https://github.com/user-attachments/assets/da181ba3-6416-4351-84f5-0fcf497002a0" />

- This project is developed and maintained independently and released free of charge, with no feature limits and no paid tier. If it is useful to you, a voluntary contribution is welcome and helps cover hosting and maintenance costs. A contribution is not a purchase of services or a license and creates no service obligation; no invoices, custom development or priority support are provided.