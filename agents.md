# agents.md —— 项目开发规则

> 项目：求职直聘（移动端招聘网站）
> 作者：24001010802 尹松旺
> 课程：高级网页设计I · 三级项目
> 时间：2026-11-30

本文件用于约束本人与 AI 编程工具在本项目中的协作方式，所有新增代码必须遵守以下约定。

## 1. 命名约定

| 类型 | 规则 | 示例 |
| --- | --- | --- |
| CSS 类名 | 统一以姓名拼音首字母 `ysw-` 开头，采用 BEM 风格 | `.ysw-job-card`、`.ysw-job-card__name`、`.ysw-tabbar__item--active` |
| JS 全局变量/函数 | 以 `ysw` 开头，小驼峰，语义化 | `yswFetch`、`yswRenderJobs`、`yswAdminState` |
| JS 常量 | 全大写 + 下划线 | `YSW_GRID_ITEMS`、`YSW_API_BASE` |
| 页面私有变量 | 同样使用 `ysw` 前缀，避免全局污染 | `yswCurTab`、`yswCaptchaCode` |
| 数据库表 | 小写复数，下划线分隔 | `ysw_users`、`ysw_companies`、`ysw_jobs`、`ysw_daily_stats` |
| 数据库字段 | 小写，下划线分隔 | `salary_low`、`company_id`、`created_at` |
| 文件名 | 全英文小写，短横线分隔 | `company-detail.html`、`reset-db.mjs` |
| 接口路径 | RESTful 风格，小写复数 | `/api/jobs/detail?id=1`、`/api/admin/companies/3` |

## 2. 目录约定

```
├── *.html              # 前台页面（首页/列表/详情/登录/注册/我的/AI/关于）
├── admin.html          # 后台管理页（不计入前台 8 页）
├── css/yinsongwang.css       # 唯一样式文件，手写 CSS
├── js/                 # 公共脚本 + 各页面脚本
│   ├── common.js       # 图标库、Token、接口封装、tabbar
│   └── *.js            # 页面脚本
├── data/*.json         # 离线兜底数据（后端不可用时使用）
├── images/             # 本地图片资源
├── backend/
│   ├── server.mjs      # HTTP 服务 + REST 接口
│   ├── db.mjs          # SQLite 建表与种子数据
│   ├── security.mjs    # scrypt 密码哈希
│   ├── reset-db.mjs    # 重建数据库
│   └── export-sql.mjs  # 导出 SQL
├── agents.md           # 本文件
└── README.md           # 项目说明与运行步骤
```

## 3. 代码风格

1. 使用 ES6+ 语法：`const`/`let`、箭头函数、模板字符串、`async/await`、可选链。
2. 缩进 2 个空格，语句必须带分号；字符串统一使用单引号。
3. 每个 JS 文件头部注释写明：文件作用、作者、学号、时间。
4. 渲染用户或接口数据到 `innerHTML` 前必须经过 `yswEsc()` 转义，防止 XSS。
5. 事件统一使用 `addEventListener`，列表操作使用事件委托，不写内联 `onclick`（模态框取消按钮除外）。
6. 接口统一返回 `{ code, message, data }`：`code === 0` 表示成功，`401` 表示未登录，`403` 表示无权限。
7. 前台读取数据统一走 `yswApiRequest` / `yswFetch`，不直接散落 `fetch`。
8. 不引入 Vue、React、jQuery、Bootstrap 等框架，不使用 CDN；所有资源本地化。
9. 不使用 `float` 布局，统一使用 Flex / Grid；移动端使用相对单位与 `env(safe-area-inset-*)`。
10. 新增页面必须包含：正确的 viewport、页头、主体、页脚（或底部导航）、公共 CSS 引用。

## 4. 提交约定（Conventional Commits）

- `feat:` 新功能
- `fix:` 缺陷修复
- `docs:` 文档
- `style:` 样式调整
- `refactor:` 重构
- `chore:` 构建/配置

提交粒度与功能对应，禁止一次性提交全部代码。

## 5. AI 协作约定

1. 每次向 AI 提问后，将时间、模型、提示词、产出与人工修改记录到 `24001010802-ysw-prompt.md`。
2. AI 生成的代码必须逐行理解、实际运行验证后再合并。
3. 涉及密码、Token、API Key 的逻辑不得交由前端硬编码；大模型密钥只放在服务端环境变量中。
