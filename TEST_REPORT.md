# 测试记录

## 2026-12-24 Supabase 迁移本地验证

- 构建（TypeScript + Vite多入口）通过；Edge入口仅完成TypeScript语法转译检查，未运行真实Deno/云端部署。
- Vitest 15项通过：原房间逻辑、轮询节流、Edge请求处理器身份/来源/成员权限、凭证清理、通知与上报分离。
- Chrome 2个场景执行通过：创建忙碌态/禁止重复提交/模拟503错误可见，以及真实本地SQLite双用户并发、刷新恢复、权限403、手机无横向溢出。503为明确标识的自动化测试注入，不作为真实云端结果。
- npm audit --omit=dev：0已知漏洞。
- 真实Supabase匿名Auth、数据库迁移、Realtime RLS、PostgreSQL TLS、Edge运行时与官方YouTube播放：尚未验证，必须配置后联调。Netlify上的旧站尚未修改。
- PS4旧浏览器模块/SDK兼容性待真机，不沿用旧版ES5兼容性描述。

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
