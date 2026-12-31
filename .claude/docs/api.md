# API 层

## 请求方式

- **`xhrSubmit()`** — 带登录信息的表单提交，超时为 `FETCH_TIMEOUT`。HTTP 200 返回原始响应文本（含空字符串），其他状态码或同步发送异常返回 `null`。超时、网络错误或中止时抛出 `SubmitInterruptedError`，保留草稿并提示先刷新确认。仅 iOS 的帖子回复、日志回复和吐槽提交额外校验 JSON 的 `status === 'ok'`，编辑回复和短信只判断 HTTP 结果。
- **`fetchAPI()`** — JSON API 调用，自动附加 Authorization header，支持重试。非 2xx JSON 返回错误体，仅当前请求所用令牌仍有效时标记授权过期。`preserveNull: true` 保留 HTTP 200 的顶层 JSON `null`，用于区分无进度与请求失败。
- **`fetchHTML()`** — HTML 页面抓取，携带 cookies，支持代理，cheerio 解析

## HTML 解析引擎

- 生产代码经 `src/utils/thirdParty/html` 的 `cParse` / `cFind` / `cMap` / `cText` 使用（直引引擎包由 `no-restricted-imports` 拦截）
- 底层引擎固定为 `cheerio/slim`（1.0，纯 htmlparser2），`engines/slim.ts` 构造单例适配层，由 `resolveEngine()` 懒加载
- 旧引擎 legacy（cheerio-without-node-native 0.20）仅测试对照用，生产代码不引用（不进 bundle）；双引擎基线稳定后删除
- 根 `devDependencies` 的 `htmlparser2@^3.9.0` 供 legacy 引擎占住 3.x 槽位，cheerio 1.x 所需 v9 嵌套在自身目录下；`npm run lint:deps` 校验该槽位（缺失、版本偏离或 `resolutions` 固定 htmlparser2 即失败）
- formhash 提取统一用 `getFormhash(html)`（正则实现，引擎无关），不要再写 cheerio 选择器

## API 常量位置

- REST API: `src/constants/api/index.ts`（`API_SUBJECT()`, `API_USER_INFO()` 等）
- HTML 页面: `src/constants/html/`
- CDN: `src/constants/cdn/`
- 第三方: MAL、AniDB、Pixiv、Anitabi
