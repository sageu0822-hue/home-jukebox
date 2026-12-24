# 家庭点歌台 HOME JUKEBOX

> **2026-12-24 架构更新：请先读 [UPGRADE-SUPABASE.md](UPGRADE-SUPABASE.md)。新版云端后台与实时同步已经改为 Supabase，下面旧 Netlify Functions 部署步骤仅供历史参考，不再执行。迁移尚未云端验收。**

独立项目，免费优先，未修改其他网站。当前为本地可测试版本，**尚未完成云端上线与真实设备验收**。不会购买服务、绑定信用卡或开启自动充值。

## 本地运行

使用 Node 22.13+（本机验证 Node 26）。

```sh
npm ci --cache .npm-cache
npm run build
npm run dev
```

打开 http://localhost:4173。创建房间后，设置中可查看加入二维码与打开电视播放端。手机须与电脑同一局域网，并使用电脑局域网 IP 访问后创建房间，不能扫 localhost 链接。局域网 HTTP 上部分手机浏览器不支持安全上下文随机 UUID，目前远程手机最终使用需 HTTPS 云端。

`npm run dev` 为构建产物与真实 API 的本地服务器，改源码后重新 build。数据库保存于 `data/jukebox.sqlite`，勿提交到仓库。不要删除 data。服务停止时本地房间不可访问。

## 使用

1. 创建房间，输入昵称；房主保存在该浏览器的私有成员凭证中。
2. 分享加入链接或二维码。任何持有加入链接的人都能加入，请勿公开发布。
3. 搜索页手动粘贴 YouTube URL 或 11 位 ID 点歌。未配置 API Key 时在线搜索明确不可用。
4. 房主在设置中打开电视播放端，点击启用官方播放器，并按浏览器要求点击首次播放。
5. 手机在队列或遥控页操作。普通成员默认不能切歌、删除别人的歌或调音量；房主可授权。
6. 正常结束事件自动推进；终端租约每 2.5 秒续约，断线 15 秒后可由新终端接管。

电视页必须由房主的同一浏览器打开；在新 PS4/iPad 上应先创建房间，再用其房主凭证打开电视页。手机只需要邀请链接。播放器官方标识、控件及广告保留。

## 免费 Netlify + Supabase 部署

需要用户持有免费账号，当前没有可用授权。以下为配置步骤，尚未实测部署：

1. 在 Supabase 创建 **Free** 项目，不添加信用卡或升级。SQL Editor 执行 `migrations/001.sql`。此表启用 RLS，无浏览器访问权限；成员授权由服务端执行。
2. 在 Supabase Connect 复制 Transaction pooler PostgreSQL 连接串到 Netlify 服务端环境变量 `DATABASE_URL`，替换数据库密码。不要粘贴到聊天或提交到源码。
3. 在 Netlify 选择 **Free**，从此项目 Git 仓库导入，使用 `netlify.toml` 的 build 与 functions 配置。不要使用纯拖拽 dist 部署，这样不会部署服务端函数。
4. 设置 `PUBLIC_ORIGIN=https://你的站点.netlify.app`；可选配置 `YOUTUBE_API_KEY` 与 `SEARCH_DAILY_BUDGET=60`。
5. 部署后验证 `/api/health`、两台设备加入、扫码、权限、播放与自动切歌，关闭本地服务再测。只启用正式域名；其他部署预览域名的写请求会被来源校验拒绝。

数据库凭据只由服务端读取。云端没有数据库时禁止回落到临时磁盘，避免假持久化。当前单行 JSON 房间状态通过 PostgreSQL advisory transaction lock 原子更新；这符合等效服务端权限策略，而非浏览器直连 Supabase。当前 HTTP 轮询 2.5 秒，无 WebSocket；适合低并发家庭场景，但长时间开启仍消耗函数与数据库额度。

## YouTube API Key 安全配置

打开 https://console.cloud.google.com/ ，创建免费项目，API Library 启用 **YouTube Data API v3**，Credentials 创建 API Key。在 Key 的 API restrictions 仅允许 YouTube Data API v3。不要绑定账单。Netlify 动态出口不适合随意配置固定 IP 限制；密钥仅放 Netlify 环境变量，不使用 VITE_ 前缀，不写聊天、源码或客户端。

在 Google Cloud Quotas 页面确认实际 Search Queries 限额，并下调服务端预算。查询规则可能变化：目前官方页面列出 search.list 默认每日 100 次，项目实际控制台为准。服务默认预算 60 次/UTC 日、每成员 5 秒间隔、缓存 1 小时；缓存按天整体失效，不永久存储 API 搜索元数据。预算耗尽不会调用搜索接口。历史只记录用户选择的视频 ID/标题，不保存影音和歌词。生产部署前还需完成 YouTube API 政策与隐私说明复核。

## 检测与维护

`npm test`、`npm run test:e2e`、`npm audit`。Playwright 浏览器首次安装为免费软件，可用 `npx playwright install chromium`，需可用网络。设备检测入口 `/compat.html`，电视入口 `/player.html?room=房间ID`。真实设备测试未完成，PS4 的旧浏览器能力与官方 YouTube 支持不能保证；若平台不支持，使用 Mac/iPad 官方播放器，不绕过限制。

升级前备份 SQLite 文件（停服务后复制）或使用 Supabase 免费允许的手工导出。免费 Supabase 不包含自动备份保证。依赖锁定于 package-lock.json。不要直接暴露本地服务到公网。详见 BLOCKERS.md、TEST_REPORT.md、DECISIONS.md。
