# ysw_interface.md —— 接口记录

> 姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
> 基础地址：http://localhost:8802 ，所有接口以 `/api` 为前缀，跨域已通过 cors 全部开放。
> 统一响应：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 成功，非 0 失败。

## 1. 认证与用户（2026-12-10）

| 接口路径 | 方法 | 请求参数（示例） | 响应格式（示例） | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/auth/register | POST | `{"phone":"13812340007","password":"123456","nickname":"新用户"}` | `{"code":0,"msg":"注册成功","data":{"token":"...","user":{...}}}` | 2026-12-10 |
| /api/auth/login | POST | `{"phone":"13800000000","password":"admin123"}` | `{"code":0,"msg":"登录成功","data":{"token":"...","user":{"id":1,"role":"admin"}}}` | 2026-12-10 |
| /api/auth/logout | POST | Header: `Authorization: Bearer <token>` | `{"code":0,"msg":"已退出登录","data":null}` | 2026-12-10 |
| /api/user/profile | GET | Header: `Authorization: Bearer <token>` | `{"code":0,"msg":"ok","data":{"id":2,"nickname":"尹同学",...}}` | 2026-12-10 |
| /api/user/profile | PUT | `{"nickname":"尹同学","city":"北京","job":"前端开发工程师","salary":"15-25K"}` | `{"code":0,"msg":"资料已更新","data":{...}}` | 2026-12-10 |

> 管理员入口：`/api/auth/login` 请求体可追加 `"expectRole":"admin"`；若账号非管理员，返回 HTTP 403、`code=4014`，前端禁止进入后台。

## 2. 职位（2026-12-10）

| 接口路径 | 方法 | 请求参数（示例） | 响应格式（示例） | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/jobs/list | GET | `?page=1&size=10&keyword=前端&category=技术&sort=salary` | `{"code":0,"msg":"ok","data":{"total":9,"list":[{...}]}}` | 2026-12-10 |
| /api/jobs/search | GET | `?kw=前端&page=1&size=10` | `{"code":0,"msg":"ok","data":{"total":2,"keyword":"前端","list":[...]}}` | 2026-12-10 |
| /api/jobs/detail | GET | `?id=1` | `{"code":0,"msg":"ok","data":{"job":{...},"company":{...},"similar":[...],"chatId":1}}` | 2026-12-10 |

## 3. 公司与会话（2026-12-10）

| 接口路径 | 方法 | 请求参数（示例） | 响应格式（示例） | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/companies/list | GET | `?page=1&size=10&industry=互联网` | `{"code":0,"msg":"ok","data":{"total":8,"list":[{...}]}}` | 2026-12-10 |
| /api/companies/detail | GET | `?id=1` | `{"code":0,"msg":"ok","data":{"company":{...},"jobs":[...]}}` | 2026-12-10 |
| /api/chats/list | GET | 无 | `{"code":0,"msg":"ok","data":{"total":8,"list":[...]}}` | 2026-12-10 |
| /api/chats/detail | GET | `?id=1` | `{"code":0,"msg":"ok","data":{"id":1,"messages":[...]}}` | 2026-12-10 |

## 4. AI 代理（2026-12-10）

| 接口路径 | 方法 | 请求参数（示例） | 响应格式（示例） | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/ai/chat | POST | `{"message":"帮我优化简历","scene":"resume"}` | `{"code":0,"msg":"ok","data":{"mode":"demo","reply":"...","model":"local-demo"}}` | 2026-12-10 |

## 5. 后台管理（需管理员 Token，2026-12-10）

| 接口路径 | 方法 | 请求参数（示例） | 响应格式（示例） | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/admin/stats/overview | GET | Header 带管理员 Token | `{"code":0,"msg":"ok","data":{"overview":[...],"categoryChart":[...],"weeklyLine":[...],"latestResumes":[...]}}` | 2026-12-10 |
| /api/admin/jobs | GET | `?page=1&size=10&keyword=前端` | `{"code":0,"msg":"ok","data":{"total":9,"list":[...]}}` | 2026-12-10 |
| /api/admin/jobs | POST | `{"name":"前端工程师","salary":"15-25K","city":"北京","companyId":1}` | `{"code":0,"msg":"新增职位成功","data":{"id":10}}` | 2026-12-10 |
| /api/admin/jobs/:id | PUT | `{"name":"高级前端工程师","salary":"25-50K","city":"北京"}` | `{"code":0,"msg":"职位已更新","data":{"id":1}}` | 2026-12-10 |
| /api/admin/jobs/:id | DELETE | 路径参数 id | `{"code":0,"msg":"职位已删除","data":null}` | 2026-12-10 |
| /api/admin/companies | GET | `?page=1&size=10&keyword=字节` | `{"code":0,"msg":"ok","data":{"total":8,"list":[...]}}` | 2026-12-10 |
| /api/admin/companies | POST | `{"name":"新公司","industry":"互联网","city":"北京"}` | `{"code":0,"msg":"新增公司成功","data":{"id":9}}` | 2026-12-10 |
| /api/admin/companies/:id | PUT | `{"name":"字节跳动","industry":"互联网"}` | `{"code":0,"msg":"公司已更新","data":{"id":1}}` | 2026-12-10 |
| /api/admin/companies/:id | DELETE | 路径参数 id | `{"code":0,"msg":"公司已删除","data":null}` | 2026-12-10 |
| /api/admin/users | GET | `?page=1&size=10&keyword=138` | `{"code":0,"msg":"ok","data":{"total":8,"list":[...]}}` | 2026-12-10 |
| /api/admin/users | POST | `{"phone":"13812340009","password":"123456","nickname":"新用户","role":"user"}` | `{"code":0,"msg":"新增用户成功","data":{"id":9}}` | 2026-12-10 |
| /api/admin/users/:id | PUT | `{"nickname":"改名","role":"user"}` | `{"code":0,"msg":"用户已更新","data":{"id":2}}` | 2026-12-10 |
| /api/admin/users/:id | DELETE | 路径参数 id | `{"code":0,"msg":"用户已删除","data":null}` | 2026-12-10 |

## 6. 错误码约定

| code | 含义 |
| --- | --- |
| 0 | 成功 |
| 4001~4009 | 参数校验失败（手机号/密码/昵称/重复注册等） |
| 401 | 未登录或登录过期（HTTP 401） |
| 403 | 无管理员权限（HTTP 403） |
| 404 | 资源不存在（HTTP 404） |
| 4010 | 不能删除当前登录账号 |
| 4014 | 账号无管理员权限（HTTP 403） |
| 500 | 服务器内部错误（HTTP 500） |

## 7. 简历（2026-12-10 新增，需登录）

| 接口路径 | 方法 | 请求参数（示例） | 响应格式（示例） | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/resume/detail | GET | Header: `Authorization: Bearer <token>` | `{"code":0,"msg":"ok","data":{"name":"尹同学","job":"高级前端工程师","skills":"Vue,React",...}}`；无简历时 `data` 为 null | 2026-12-10 |
| /api/resume/save | PUT | `{"name":"尹同学","job":"前端开发工程师","phone":"13812340000","email":"a@b.com","education":"...","experience":"...","skills":"Vue,React","summary":"..."}` | `{"code":0,"msg":"简历已创建","data":{"id":9}}`；已存在时返回 `msg":"简历已更新"` | 2026-12-10 |

新增错误码：4011 姓名不能为空、4012 姓名超长、4013 求职意向为空；未登录返回 HTTP 401。

## 8. 后台简历管理（2026-12-10 新增，需管理员）

| 接口路径 | 方法 | 请求参数（示例） | 响应格式（示例） | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/admin/resumes | GET | Query: `page=1&size=5&keyword=尹` | `{"code":0,"msg":"ok","data":{"total":9,"page":1,"size":5,"list":[{"id":9,"name":"尹同学","job":"高级前端工程师","status":"已查看",...}]}}` | 2026-12-10 |
| /api/admin/resumes/detail | GET | Query: `id=9` | `{"code":0,"msg":"ok","data":{"id":9,"name":"...","education":"...","experience":"...","skills":"...","summary":"..."}}`；不存在返回 HTTP 404 | 2026-12-10 |
| /api/admin/resumes/:id/status | PUT | `{"status":"已查看"}`（可选值：待查看 / 已查看 / 已邀约 / 不合适） | `{"code":0,"msg":"简历状态已更新","data":{"id":9,"status":"已查看"}}` | 2026-12-10 |
| /api/admin/resumes/:id | DELETE | Path: `id` | `{"code":0,"msg":"简历已删除","data":null}`；不存在返回 HTTP 404 | 2026-12-10 |

新增错误码：4015 无效的简历状态；无 Token 返回 HTTP 401，非管理员返回 HTTP 403。

## 9. Supabase 云端 REST（2026-12-13 新增，前端直连）

基础地址：`https://lpgagfskiwuknedcadbn.supabase.co`
公共请求头：`apikey: <publishable key>` 与 `Authorization: Bearer <publishable key>`（前端只用 publishable/anon key，service_role 不落地前端）
响应格式：直接返回 JSON 数组（PostgREST 规范），字段为下划线命名，前端在 `common.js` 中映射为驼峰。

| 接口路径 | 方法 | 请求参数（示例） | 响应格式（示例） | 修改时间 |
| --- | --- | --- | --- | --- |
| /rest/v1/ysw_jobs | GET | `?select=*&order=id.asc` | `[{"id":1,"name":"高级前端工程师","salary":"25-50K·15薪","salary_low":25,"company_id":1,"tags":["Vue","React","TypeScript"],...}]`（9 条） | 2026-12-13 |
| /rest/v1/ysw_companies | GET | `?select=*&order=id.asc` | `[{"id":1,"name":"字节跳动","industry":"互联网","scale":"10000人以上","tags":["大厂",...]}]`（8 条） | 2026-12-13 |
| /rest/v1/ysw_chats | GET | `?select=*&order=id.asc` | `[{"id":1,"job_id":1,"job_name":"高级前端工程师","messages":[{"from":"hr","text":"...","time":"10:24"}]}]`（8 条） | 2026-12-13 |

> 前端数据优先级：Supabase REST → 本地 `/api/*` → `data/*.json` 兜底；三者返回结构经统一映射后一致。
> 权限：三张表均开启 RLS，仅配置 `select to anon, authenticated using (true)`，匿名请求只能读、不能写。
