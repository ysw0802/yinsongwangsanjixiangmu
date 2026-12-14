# AI 提示词记录（yinsongwang_prompt.md）

> 规则：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称。禁止覆盖已有内容。

---

## 2026-12-10 14:05 | DeepSeek-V4.1-Flash

**提示词全文：**

在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8802）。
- 使用 express.static 托管 frontend/ 静态资源目录。
- 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
- 后端依赖安装：预先将 npm 源切换为国内镜像：
  npm config set registry https://registry.npmmirror.com
- 后端依赖安装： npm i 包名
- 数据库：MySQL（用户名 root、密码：123456）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），
  不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 ysw_ 开头
- 每个文件头部包含注释块：
  姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash

## 记录文件（一律追加写入，禁止覆盖已有内容）
- yinsongwang_prompt.md（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称
- backend/ysw_interface.md：每次创建或修改接口后，追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
- backend/ysw_database.md：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，code=0 表示成功，非 0 表示失败

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
- 文件名包含 detail 的页面除（原文截断，待补充）

---

## 2026-12-10 14:20 | DeepSeek-V4.1-Flash

**提示词全文：**

按新规则重构项目架构

---

## 2026-12-10 14:50 | DeepSeek-V4.1-Flash

**提示词全文：**

在当前项目根目录创建 AGENTS.md，写入以下规则（最新版，命名前缀为 ysw_）……（规则同上，略）

---

## 2026-12-10 16:40 | DeepSeek-V4.1-Flash

**提示词全文：**

好的，开始开发简历编辑页

---

## 2026-12-10 17:10 | DeepSeek-V4.1-Flash

**提示词全文：**

好的，开始开发简历预览页

---

## 2026-12-10 17:40 | DeepSeek-V4.1-Flash

**提示词全文：**

我需要区分开用户和管理员界面，无权限禁止登录管理员账户，并且管理员登录直接看到后台管理页面，但是二者还是在一个系统下

---

## 2026-12-10 18:20 | DeepSeek-V4.1-Flash

**提示词全文：**

好的，开始开发后台管理页面（新增简历管理：列表、搜索、分页、详情、状态流转、删除）

---

## 2026-12-10 19:00 | DeepSeek-V4.1-Flash

**提示词全文：**

在登录注册界面，添加区分用户登录和管理员登录

---

## 2026-12-13 10:30 | DeepSeek-V4.1-Flash

**提示词全文：**

https://spontaneous-valkyrie-4e4229.netlify.app/skill-github-pages-guide 我需要把项目像这个网址的要求上传到github

（补充确认：沿用现有仓库 ysw0802/yinsongwang；用 GitHub Actions 发布 frontend/ 到 Pages）

---

## 2026-12-13 21:35 | DeepSeek-V4.1-Flash

**提示词全文：**

https://spontaneous-valkyrie-4e4229.netlify.app/supabase-lesson 我需要把后端像这个网页要求一样上传到这个网址 https://supabase.com/dashboard/org/rqhqarutqkworrizmjsw

（补充确认：授权好了，全部用 ysw_ 完成，不要用 wy_）

---

## 2026-12-14 10:20 | DeepSeek-V4.1-Flash

**提示词全文：**

把后端改成网页版，不要仿手机版

（补充确认：范围＝只改后台管理页 admin.html，改成桌面宽屏；求职者端 15 个页面保持手机版）

---

## 2026-12-14 14:30 | DeepSeek-V4.1-Flash

**提示词全文：**

检查代码是否符合要求，以及和之前是否相同

（补充确认：恢复被回退的后台文件到 GitHub 最新提交，并在首页补「消息中心」入口使页面入口规则合规）

---

## 2026-12-14 16:00 | DeepSeek-V4.1-Flash

**提示词全文：**

以注释的形式添加到代码里面

（补充确认：为后端 13 个接口相关文件补充 98 行中文注释，仅新增注释行、不改动任何逻辑）

---
