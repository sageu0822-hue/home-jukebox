# 技术决策

- 2026-12-24 用户确认PS4无法联网，取消PS4作为目标播放终端。后续优先iPad点歌与播放，保留手机扫码加入和Mac备用路径；原PS4兼容性任务延期，不再为其投入适配。iPad真实Safari官方播放器及可访问YouTube的网络仍需实测，本次仅更新产品目标，不触发Netlify部署。

- 2026-12-23：遵循用户再次强调的零支出。不自动创建账单、不买域名、不升级、不绑卡、不启用自动充值。
- 保留 React + TS + Vite 和 Netlify Functions。未选择 ChatGPT 私有 Sites 托管：家庭扫码需要无需登录的公开入口以及服务端持久化，按原部署目标准备。
- 使用 Supabase PostgreSQL 服务端连接，单房间 JSON 状态与事务锁实现等效权限策略；本地 SQLite 供无密钥真实调试。没有虚构搜索或前端模拟多人。
- 低并发采用 2.5 秒 HTTP 轮询，兼容旧电视浏览器，免费上限可能因访问频率触及。关闭不用的标签页，免费上限暂停可用性优先于产生费用。
- 服务商政策核实日期 2026-12-23。Netlify Free 300 credits/month 硬上限，无自动充值：https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/
- Supabase Free 有 500 MB 数据库，可能暂停不活跃项目，免费无自动备份保证：https://supabase.com/pricing
- YouTube 查询配额规则已变，默认数值以 Cloud 控制台为准：https://developers.google.com/youtube/data/determine_quota_cost
- 不绕过广告、版权、登录或地区限制，不下载影音。版本只是标题推断，不保证伴奏。
- PS4 播放端使用独立无 React 的 ES5 脚本。URLSearchParams 等平台能力仍需真机检测；不声称获得 PS4 实测通过。
