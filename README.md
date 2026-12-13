# 求职直聘 —— 移动端招聘网站

> 高级网页设计I · 三级项目
> 作者：24001010802 尹松旺
> 时间：2026-12-10

## 一、项目概况

本项目在四级项目「BOSS直聘移动端仿制」的基础上，按三级项目实验指导书要求升级为**前后端分离的完整网站**：前台 13 个页面 + 后台管理，主数据由 MySQL 数据库经 RESTful 接口提供，支持登录注册、Token 鉴权、三实体 CRUD、分页搜索、数据看板与 AI 求职助手。

- 选题：招聘求职类移动端网站（参考 BOSS直聘 App，原创布局与配色）
- 端：移动端（不要求响应式，桌面端以手机壳形式居中展示）
- 后端路径：**路径 A（Node.js + Express + MySQL 真实数据库）**
- 原型/参考：`report-assets/reference/` 保留参考截图，`report-assets/implementation/` 与 `report-assets/ui/` 保留实现截图；首页高精度还原参考站的导航、轮播与职位卡片结构

## 二、技术架构

| 层次 | 技术 |
| --- | --- |
| 结构 | HTML5（语义化标签、viewport、页头/主体/页脚完整） |
| 样式 | CSS3（Flex / Grid、变量、transition、animation、渐变） |
| 行为 | 原生 JavaScript（ES6+、fetch、async/await、Canvas、localStorage） |
| 后端 | Node.js + Express（RESTful + MVC，端口 8802，cors 开放跨域） |
| 数据库 | MySQL（`recruit_db`，首次启动自动建库建表并导入测试数据） |
| 鉴权 | scrypt 加盐密码哈希 + 随机会话 Token（服务端存储、7 天有效） |
| 图表 | 手写 SVG 折线图 + CSS 柱状图，数据来自统计接口 |
| AI | 服务端代理大模型（OpenAI 兼容协议），未配置密钥时返回本地演示内容 |

> 未使用 Vue / React / jQuery / Bootstrap / 任何 UI 组件库 / CDN 资源。

## 三、页面清单（前台 13 页 + 后台 1 页）

| 序号 | 页面文件 | 页面名称 | 层级 | 主要功能 |
| --- | --- | --- | --- | --- |
| 1 | index.html | 首页 | 一级 | 轮播、分类宫格、职位推荐、tab 切换、触底加载 |
| 2 | company.html | 公司列表 | 二级 | 行业筛选、公司卡片 |
| 3 | job.html | 职位详情 | 三级 | URL 传参 `?id=`、职位/公司/福利、收藏、相似职位 |
| 4 | company-detail.html | 公司详情 | 三级 | URL 传参 `?id=`、公司简介、在招职位 |
| 5 | search.html | 搜索页 | 二级 | 关键词实时搜索、分类筛选、历史记录 |
| 6 | login.html | 登录页 | — | 密码登录、Canvas 验证码、协议勾选、登录态保持 |
| 7 | register.html | 注册页 | — | 昵称/手机号/密码校验、注册即登录 |
| 8 | my.html | 个人中心 | — | 资料、求职意向、收藏、设置入口 |
| 9 | settings.html | 个人设置 | — | 资料编辑、开关持久化、清除缓存 |
| 10 | chat.html | 消息列表 | 二级 | 会话列表、未读红点 |
| 11 | chat-detail.html | 聊天详情 | 三级 | 消息气泡、发送消息、模拟回复 |
| 12 | ai.html | AI 求职助手 | — | 大模型问答、快捷问题、Canvas 粒子动画 |
| 13 | about.html | 关于与帮助 | — | 项目信息、功能导航、FAQ |
| 14 | admin.html | 后台管理 | 后台 | 仪表盘、职位/公司/用户 CRUD、搜索、分页、鉴权 |

## 四、核心功能

### 1. JavaScript 效果（≥6 个）
轮播图、tab 选项卡、滚动监听返回顶部、搜索防抖与历史记录、表单校验、收藏/登录态 localStorage、分页、模态框、验证码倒计时（Canvas）。

### 2. 动画（≥3 处，覆盖 canvas / transition / animation）
- Canvas：登录/注册图形验证码、AI 页粒子背景（requestAnimationFrame）
- transition：卡片悬停、柱状图宽度过渡、简历完整度圆环
- animation：轮播指示点、柱状图入场、AI 输入中呼吸点、折线描边

### 3. 数据与接口
- 前台接口 ≥8 个：职位列表 / 详情 / 搜索、公司列表 / 详情、会话列表 / 详情、AI 对话
- 后台接口 ≥12 个：登录注册、资料、统计看板、三实体增删改查
- 统一响应：`{ "code": 0, "msg": "ok", "data": ... }`
- 详情页均通过 `URLSearchParams` 取 `id` 后调用详情接口

### 4. 登录与安全
- 密码使用 `scrypt + 随机盐` 哈希后入库，数据库不存明文
- 登录成功签发 32 字节随机 Token，前端存 `localStorage`，请求头 `Authorization: Bearer <token>`
- 管理接口未登录返回 401、非管理员返回 403，前端统一拦截并跳转登录页
- 图形验证码由 Canvas 本地绘制，不依赖任何在线服务

### 5. AI 调用
- 前端 `ai.html` → 后端 `POST /api/ai/chat` → 大模型（OpenAI 兼容协议）
- 密钥仅存在服务端环境变量，前端不可见
- 未配置密钥时自动进入演示模式，保证功能可运行、可演示

## 五、目录结构

```
├── frontend/                  # 前端静态资源（express.static 托管）
│   ├── *.html                 # 14 个页面（13 前台 + admin.html）
│   ├── css/yinsongwang.css    # 唯一样式文件
│   ├── js/                    # common.js + 各页面脚本
│   ├── fonts/                 # iconfont 图标文件（如有）
│   ├── images/                # 本地图片
│   └── data/*.json            # 离线兜底数据
├── backend/                   # Express + MVC
│   ├── app.mjs                # 入口（端口 8802）
│   ├── config/                # db.mjs（MySQL 连接池）、security.mjs
│   ├── models/                # 数据访问层
│   ├── controllers/           # 控制器层
│   ├── routes/                # 路由层（统一 /api 前缀）
│   ├── .env                   # 数据库凭据（不入库）
│   ├── ysw_interface.md       # 接口记录
│   └── ysw_database.md        # 建库建表与测试数据 SQL
├── AGENTS.md                  # 项目规则
├── yinsongwang_prompt.md      # AI 提示词记录
└── README.md
```

## 六、本地运行

环境要求：Node.js 18+、MySQL 8.x（默认 127.0.0.1:3306）。依赖：express / cors / dotenv / mysql2。

```bash
# 1. 安装依赖（npm 源已切换为 https://registry.npmmirror.com）
npm install

# 2. 配置数据库凭据：编辑 backend/.env
#    DB_USER=root
#    DB_PASSWORD=你的MySQL密码
#    DB_HOST=127.0.0.1
#    DB_NAME=recruit_db

# 3. 启动服务（首次启动自动建库、建表并导入测试数据）
npm start

# 4. 浏览器访问
http://localhost:8802
```

### 测试账号

| 角色 | 手机号 | 密码 |
| --- | --- | --- |
| 求职者 | 13812340000 | 123456 |
| 管理员 | 13800000000 | admin123 |

### 配置真实大模型（可选）

```powershell
# PowerShell
$env:LLM_API_KEY="你的密钥"
$env:LLM_BASE="https://api.deepseek.com"
$env:LLM_MODEL="deepseek-chat"
npm start
```

未配置时 AI 页面显示「演示」模式，返回本地求职建议。

## 七、接口与数据库

- 接口清单与请求/响应示例：[backend/ysw_interface.md](backend/ysw_interface.md)
- 建表说明与测试数据：[backend/ysw_database.md](backend/ysw_database.md)

## 八、Git 与发布

```bash
git init
git add .
git commit -m "feat: 完成职位浏览与详情接口"
# 推送到 GitHub / Gitee 公开仓库
```

建议按功能拆分提交：基础页面、后端接口、登录注册、后台管理、AI 助手、文档。发布地址请写入本文件与项目报告。

## 九、说明

- 图片、图标、字体全部本地；图标使用内联 SVG symbol（`js/common.js`），不少于 3 处自定义图标。
- 未使用任何带文字的截图充当页面图片，所有文字均由 HTML + CSS 渲染。
- 页面为移动端设计，桌面浏览器以 480px 手机壳居中展示，便于演示。
- `data/*.json` 仅作为后端未启动时的离线兜底，正常演示请以 `npm start` 的接口数据为准。
