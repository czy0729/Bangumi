# Cloudflare Workers (`workers/cf`)

两个独立 Worker 共用目录与公共模块，各自保留顶层入口供 Wrangler 引用：

- `index.js` → `src/proxy/`：通用 API 代理（`cheerio`，密钥 `WORKER_SECRET`）
- `lain.js` → `src/lain/`：图片与年鉴资源代理（`bgm-lain`，密钥 `LAIN_SECRET`）

## 目录结构

```
workers/cf/
├── index.js                 # 通用代理入口
├── lain.js                  # 图片代理入口
├── wrangler*.toml           # 部署配置
└── src/
    ├── proxy/               # 通用 API 代理
    │   ├── index.js         # 协议检查 / 鉴权 / 转发编排
    │   ├── constants.js     # 上游白名单 / IP 封禁 / 密钥名
    │   ├── request.js       # 上游请求构造与请求头清理
    │   └── response.js      # 重定向拦截 / CORS / Set-Cookie 透传
    ├── lain/                # 图片与年鉴资源代理
    │   ├── index.js         # 路由分派
    │   ├── constants.js     # 密钥名
    │   └── routes/          # 根路径 / wrapped / Live2D / 2025 年鉴
    └── shared/              # 两个 Worker 共用
        ├── cors.js          # 资源代理与 API 代理两套 CORS
        ├── proxy.js         # Cache API 代理 / Accept 分桶
        ├── scoped-proxy.js  # 路径作用域签名代理工厂
        ├── sign.js          # HMAC 签名 / 恒定时间比较
        └── whitelist.js     # 上游资源路径白名单
```

## 本地检查

```bash
npx jest workers/cf --silent
npx prettier --check 'workers/cf/{index,lain}.js' 'workers/cf/src/**/*.js'
```

## 部署

```bash
cd workers/cf
npx wrangler deploy --config wrangler.toml
npx wrangler deploy --config lain.wrangler.toml
```

`wrangler.local.toml`、`lain.wrangler.toml` 为本地私有部署配置，不入库。