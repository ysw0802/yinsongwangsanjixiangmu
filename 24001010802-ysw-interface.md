# 接口文档

> 项目：求职直聘（移动端招聘网站）
> 作者：24001010802 尹松旺
> 时间：2026-11-30
> 基础地址：`http://localhost:3000`
> 统一响应：`{ "code": 0, "message": "ok", "data": ... }`
> 鉴权：管理接口需请求头 `Authorization: Bearer <token>`

## 一、状态码约定

| code | 含义 |
| --- | --- |
| 0 | 成功 |
| 4001~4010 | 业务参数错误（手机号、密码、重复注册等） |
| 401 | 未登录或 Token 过期（HTTP 401） |
| 403 | 无管理员权限（HTTP 403） |
| 404 | 资源不存在（HTTP 404） |
| 500 | 服务器内部错误 |

---

## 二、认证与用户

### 1. 注册

- 方法：`POST /api/auth/register`
- 请求体：

```json
{ "phone": "13900001111", "password": "123456", "nickname": "小明" }
```

- 响应：

```json
{
  "code": 0,
  "message": "注册成功",
  "data": {
    "token": "f3c1...9ab2",
    "user": { "id": 3, "phone": "13900001111", "nickname": "小明", "role": "user", "city": "", "job": "", "salary": "" }
  }
}
```

### 2. 登录

- 方法：`POST /api/auth/login`
- 请求体：`{ "phone": "13812340000", "password": "123456" }`
- 响应：同注册（`message` 为“登录成功”）
- 失败：`{ "code": 4005, "message": "手机号或密码错误" }`

### 3. 退出登录

- 方法：`POST /api/auth/logout`
- 请求头：`Authorization: Bearer <token>`
- 响应：`{ "code": 0, "message": "已退出登录", "data": null }`

### 4. 获取个人资料

- 方法：`GET /api/user/profile`
- 请求头：`Authorization: Bearer <token>`
- 响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": { "id": 2, "phone": "13812340000", "nickname": "杨同学", "role": "user", "city": "大连", "job": "前端开发工程师", "salary": "10-15K" }
}
```

### 5. 修改个人资料

- 方法：`PUT /api/user/profile`
- 请求体：`{ "nickname": "杨同学", "city": "大连", "job": "前端开发工程师", "salary": "12-18K" }`
- 响应：返回更新后的用户对象；`message` 为“资料已更新”

---

## 三、前台公开接口

### 6. 职位列表

- 方法：`GET /api/jobs/list?page=1&size=10&category=技术&companyId=1&sort=new`
- 参数说明：`page` 页码、`size` 每页条数、`category` 分类、`companyId` 公司、`sort` 排序（`new` / `salary`）
- 响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 14,
    "page": 1,
    "size": 10,
    "list": [
      {
        "id": 1,
        "name": "高级前端工程师",
        "salary": "15-25K·14薪",
        "salaryLow": 15,
        "city": "大连",
        "area": "高新园区",
        "exp": "3-5年",
        "edu": "本科",
        "category": "技术",
        "companyId": 1,
        "tags": ["JavaScript", "Vue3", "小程序", "性能优化"],
        "welfare": ["五险一金", "年终奖", "弹性工作", "免费班车"],
        "desc": "负责公司核心SaaS产品的前端架构设计与开发……",
        "address": "大连市高新园区腾飞软件园3号楼",
        "hr": { "name": "王女士", "role": "HR", "active": "在线" },
        "off": false,
        "date": "2026-10-12",
        "company": { "id": 1, "name": "蓝芯科技", "logo": "images/company1.jpg", "industry": "互联网", "scale": "1000-9999人" }
      }
    ]
  }
}
```

### 7. 职位搜索

- 方法：`GET /api/jobs/search?kw=前端&page=1&size=10&category=技术`
- 响应结构同职位列表，额外返回 `keyword` 字段

### 8. 职位详情（URL 传参）

- 方法：`GET /api/jobs/detail?id=1`
- 响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "job": { "id": 1, "name": "高级前端工程师" },
    "company": { "id": 1, "name": "蓝芯科技", "industry": "互联网", "scale": "1000-9999人", "stage": "D轮及以上" },
    "similar": [{ "id": 6, "name": "前端开发工程师" }],
    "chatId": 1
  }
}
```

### 9. 公司列表

- 方法：`GET /api/companies/list?page=1&size=20&industry=互联网&keyword=科技`
- 响应：`{ "code": 0, "data": { "total": 8, "page": 1, "size": 20, "list": [...] } }`
- 公司字段：`id, name, logo, industry, scale, stage, city, address, intro, tags, jobsCount`

### 10. 公司详情

- 方法：`GET /api/companies/detail?id=1`
- 响应：`{ "code": 0, "data": { "company": {...}, "jobs": [...] } }`

### 11. 会话列表

- 方法：`GET /api/chats/list`
- 响应：`{ "code": 0, "data": { "total": 6, "list": [ { "id": 1, "jobName": "高级前端工程师", "name": "王女士", "unread": 2, "lastMsg": "...", "messages": [...] } ] } }`

### 12. 会话详情

- 方法：`GET /api/chats/detail?id=1`
- 响应：`{ "code": 0, "data": { "id": 1, "messages": [ { "from": "hr", "text": "...", "time": "09:58" } ] } }`

### 13. AI 对话

- 方法：`POST /api/ai/chat`
- 请求体：`{ "message": "帮我诊断简历", "scene": "chat" }`
- 响应（未配置密钥）：

```json
{ "code": 0, "message": "ok", "data": { "mode": "demo", "reply": "【演示模式】简历诊断建议：……", "model": "local-demo" } }
```

- 响应（已配置密钥）：`mode` 为 `live`，`model` 为真实模型名
- 说明：密钥只读取服务端环境变量 `YSW_LLM_API_KEY` / `DEEPSEEK_API_KEY` / `OPENAI_API_KEY`

---

## 四、后台管理接口（需管理员 Token）

### 14. 数据看板

- 方法：`GET /api/admin/stats/overview`
- 响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "overview": [
      { "label": "在线职位", "value": 14, "unit": "个", "trend": "实时" },
      { "label": "入驻企业", "value": 8, "unit": "家", "trend": "实时" },
      { "label": "注册用户", "value": 2, "unit": "人", "trend": "实时" },
      { "label": "沟通会话", "value": 6, "unit": "条", "trend": "实时" }
    ],
    "categoryChart": [{ "category": "技术", "count": 6 }],
    "weeklyLine": [{ "day": "周一", "value": 120 }],
    "latestResumes": [{ "name": "杨同学", "job": "前端开发实习生", "time": "2026-10-15 09:42", "status": "待查看" }]
  }
}
```

### 15. 职位管理

| 操作 | 方法与路径 | 请求参数 |
| --- | --- | --- |
| 列表 | `GET /api/admin/jobs?page=1&size=5&keyword=前端` | 分页 + 关键词 |
| 新增 | `POST /api/admin/jobs` | `name, salary, city, area, category, companyId, exp, edu, desc, status` |
| 修改 | `PUT /api/admin/jobs/:id` | 同上 |
| 删除 | `DELETE /api/admin/jobs/:id` | 路径 id |

新增示例请求体：

```json
{
  "name": "前端开发工程师",
  "salary": "12-18K",
  "city": "大连",
  "area": "高新园区",
  "category": "技术",
  "companyId": 1,
  "exp": "1-3年",
  "edu": "本科",
  "desc": "负责移动端页面开发与性能优化。",
  "status": 1
}
```

统一响应：`{ "code": 0, "message": "新增职位成功", "data": { "id": 15 } }`

### 16. 公司管理

| 操作 | 方法与路径 | 请求参数 |
| --- | --- | --- |
| 列表 | `GET /api/admin/companies?page=1&size=5&keyword=科技` | 分页 + 关键词 |
| 新增 | `POST /api/admin/companies` | `name, industry, scale, stage, city, address, intro, tags, logo` |
| 修改 | `PUT /api/admin/companies/:id` | 同上 |
| 删除 | `DELETE /api/admin/companies/:id` | 路径 id |

### 17. 用户管理

| 操作 | 方法与路径 | 请求参数 |
| --- | --- | --- |
| 列表 | `GET /api/admin/users?page=1&size=5&keyword=138` | 分页 + 关键词 |
| 新增 | `POST /api/admin/users` | `phone, password, nickname, role, city, job, salary` |
| 修改 | `PUT /api/admin/users/:id` | `nickname, role, city, job, salary, password`（密码可留空） |
| 删除 | `DELETE /api/admin/users/:id` | 路径 id（不能删除当前登录账号） |

---

## 五、接口测试记录建议

使用 Apifox / Postman 逐个测试并截图，重点保留：

1. 登录成功返回 token 的请求与响应
2. 不带 token 访问 `/api/admin/jobs` 返回 401 的响应
3. 职位新增 / 修改 / 删除各一张
4. 职位详情按 id 返回的响应
5. 数据看板接口返回的统计 JSON
