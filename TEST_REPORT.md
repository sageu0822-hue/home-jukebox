# 测试记录

日期：2026-12-23；Windows / Node 26.13.0。

| 检查 | 结果 | 范围 |
|---|---|---|
| TypeScript + Vite build | PASSED | 生产 bundle |
| Vitest | PASSED | 10 项；URL 校验、房间隔离、权限、重复点歌、幂等、并发切歌、租约、结束去重、凭证不泄露、关房 |
| Playwright / 已安装 Chrome | PASSED | 1 个完整双用户场景，含 API 并发、刷新、403、移动溢出 |
| 截图人工查看 | PASSED | test-results/desktop.png 与 mobile.png，测试文件不提交 |
| npm audit | PASSED | 升级 Vitest 后 0 漏洞 |
| YouTube 真实搜索 | WAITING_USER | 无 API Key |
| YouTube 真实音视频、手机驱动 | WAITING_USER | 未实际验证，不能仅凭测试代码宣称成功 |
| Supabase/PostgreSQL 与 Netlify 部署 | WAITING_USER | 未获得免费项目配置 |
| PS4 / iPad / Mac 真机 | WAITING_USER | Chrome 手机视口不等于真机 |

修复记录：Vitest 原先混入 Playwright 测试，添加 include 隔离；esbuild 配置加载受目录权限影响，使用 native config loader；开发依赖扫描发现问题，升级至当前 Vitest 清除；浏览器自动下载停滞，改用本机 Chrome；E2E 菜单定位包含装饰符，修复定位并重新通过；凭证输出递归清理；添加终端标识校验和成员自有属性校验。

该报告只对已覆盖的本地行为有效，不代表全部需求通过。剩余范围见 PROGRESS.md。
