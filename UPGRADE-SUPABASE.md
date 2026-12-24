# 2026-12-24 Supabase 后台与实时同步迁移

## 当前状态与费用

代码已本地修改，未推送 GitHub，未触发 Netlify 发布。没有申请付费资源。只选免费套餐，不启用额外收费项目。旧站点不会自动变更。

新版：Netlify 仅静态前端；Supabase Edge Functions 负责房间与搜索，PostgreSQL 原子事务保存队列，Realtime 只推送房间 revision。房主密钥、队列凭证不进入 Realtime 发布。匿名 Auth 用户只可订阅已通过有效邀请/成员凭证加入的房间。

Supabase 仍有资源上限，不承诺免费额度无限。控制端采用变化通知刷新，正常连接时另有每60秒低频状态校准；隐藏/长时间闲置停止读取。电视端暂为5秒一次读取和一次上报，均请求 Supabase，不走 Netlify。停止使用后关闭网页。视频流量由 YouTube 提供。

## 用户需要准备（只操作点歌台项目）

1. 在 Supabase 点歌台项目的 SQL Editor 执行 `supabase/migrations/002_realtime.sql`。保留已执行的001和旧表，不删除旧数据。
2. Authentication → Sign In / Providers（名称可能随控制台变动）启用 Anonymous Sign-ins。无需邮箱、手机号或付费登录服务。保留默认匿名登录频率限制。
3. Supabase 项目设置/API Keys 中取得项目 URL 和 **Publishable Key**。这两项是公开客户端配置；绝不能使用 service_role、Secret key 或数据库密码。
4. Supabase Edge Functions → Secrets 配置：
   - `JUKEBOX_DATABASE_URL`：之前的 Transaction pooler 完整连接串（含正确密码，仅在后台保存）。
   - `PUBLIC_ORIGIN`：填写最终正式网站的完整来源地址（例如 `https://your-app.netlify.app`，须替换为你自己的实际域名；可用逗号列出多个明确允许域名）。不要用通配符。
   - `SEARCH_DAILY_BUDGET`：`60`。
   - `YOUTUBE_API_KEY`：可稍后设置，没配置时使用手动视频链接。
5. 部署 Supabase 函数。推荐在解压后的项目目录用终端执行下面命令；登录和数据库密码由用户自己输入，不发聊天：

```sh
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase functions deploy jukebox
```

`YOUR_PROJECT_REF` 是 Supabase 项目的 Reference ID，不是项目名称。Supabase CLI 可通过 npx 免费使用，不需要 Docker 来执行云端函数部署。不要运行任何数据库 reset 命令。配置 `verify_jwt=false` 是为了兼容当前平台的用户令牌验证方式，函数代码会逐请求调用 Auth `/user` 验证真实用户身份，再验证房间私有凭证；不是匿名开放数据库接口。

6. Netlify 环境变量添加（构建前）：
   - `VITE_SUPABASE_URL`：项目 URL，如 `https://项目ID.supabase.co`。
   - `VITE_SUPABASE_PUBLISHABLE_KEY`：公开 Publishable Key（或 legacy anon key）。
   - Netlify 的旧 DATABASE_URL、YOUTUBE_API_KEY 新架构不再使用。确认新版正式运行前可以保留，之后移除；绝不能改成 VITE_ 前缀。
7. 函数、SQL 和环境变量都完成后，一次性更新 GitHub 源码并正式发布。**务必删除仓库旧 `netlify/functions/api.mjs`**，否则只拖拽覆盖新增文件不会移除旧函数。旧 `public/player.html` 也要删除，新版播放端 HTML 位于项目根目录。发布前确认发布分支和网站域名没有改变。

## 点击无反应的排查和修复范围

旧版缺少请求超时和创建等待状态，因此数据库连接慢或失败时容易看起来没有反应；截图不足以确认旧站实际后台故障原因。新版显示“正在连接”、15秒请求超时、阻止重复提交、显示非JSON响应/权限/服务错误。缺少公开配置时让 Netlify 构建直接失败，避免再上线明显无法工作的页面。仅本地 localhost 允许 SQLite API 回退；公网不回退旧 Netlify Functions。

如果配置正确却仍出错，打开正式域名（不是 Netlify 编辑/私有预览），把页面错误文字反馈。不要截图函数 Secrets。当前“private”网站访问限制仍需在 Netlify 发布设置中单独调整，不能通过应用代码绕过。

## 验收

- 创建房间、第二台手机邀请加入、两人点歌，队列同步；在浏览器 Network 中云端 API 应指向 Supabase，不能指向 Netlify `/api` 或 `.netlify/functions`。
- 未加入房间的匿名用户不能订阅其事件；普通成员不能管理房主权限或清空队列。
- 电视端点击首次播放，手机暂停/切歌；结束自动下一首；刷新恢复。
- 隐藏控制端后不继续轮询，回到前台重新获取状态。实时失败时为每60秒低频同步，遥控可能有延迟，不无限快速重试。
- 关闭本地服务器后再次验证，才算云端通过。官方 YouTube、PS4/iPad、实际 Supabase RLS/Realtime/Edge 联调目前仍待验证。
- 播放端现在共用 SDK 模块入口，旧 PS4 浏览器是否支持需真机测试，不能继续声称完整 ES5 兼容。保留 Mac/iPad 为优先路径。

本地旧命令仍可用：`npm ci --cache .npm-cache`、`npm run build`、`npm run dev`。新版配置会在构建时生成公开 runtime-config.js；不能把后台密钥写入此文件。
