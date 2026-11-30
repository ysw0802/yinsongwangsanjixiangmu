/* ============================================================
   后端服务：静态资源托管 + RESTful 接口 + Token 鉴权 + AI 代理
   项目：高级网页设计I 三级项目 · BOSS直聘移动端
   作者：24001010802 尹松旺
   时间：2026-11-30
   启动：node backend/server.mjs  （或 npm start）
   ============================================================ */
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { yswDb, yswInitDb } from './db.mjs';
import { yswHashPassword, yswVerifyPassword, yswCreateTokenValue } from './security.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 3000);
const TOKEN_TTL = 7 * 24 * 60 * 60 * 1000;

/* ---------- 1. 通用响应 ---------- */
function yswSend(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}
const yswOk = (res, data, message = 'ok') => yswSend(res, 200, { code: 0, message, data });
const yswFail = (res, code, message, status = 200) => yswSend(res, status, { code, message, data: null });

/* ---------- 2. 请求体与鉴权 ---------- */
async function yswReadBody(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1e6) throw new Error('请求体过大');
  }
  if (!raw) return {};
  return JSON.parse(raw);
}

function yswGetUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return null;
  const row = yswDb.prepare(`
    SELECT u.id, u.phone, u.nickname, u.role, u.city, u.job, u.salary, t.expires_at
    FROM ysw_tokens t JOIN ysw_users u ON u.id = t.user_id WHERE t.token = ?
  `).get(token);
  if (!row) return null;
  if (Number(row.expires_at) < Date.now()) {
    yswDb.prepare('DELETE FROM ysw_tokens WHERE token = ?').run(token);
    return null;
  }
  return row;
}

function yswIssueToken(user) {
  const token = yswCreateTokenValue();
  yswDb.prepare('INSERT INTO ysw_tokens (token, user_id, role, expires_at) VALUES (?, ?, ?, ?)')
    .run(token, user.id, user.role, Date.now() + TOKEN_TTL);
  return token;
}

/* ---------- 3. 行映射（数据库字段 -> 前端驼峰结构） ---------- */
const yswParseJson = (text, fallback) => {
  try { return JSON.parse(text); } catch { return fallback; }
};

function yswMapUser(row) {
  return {
    id: row.id, phone: row.phone, nickname: row.nickname, role: row.role,
    city: row.city || '', job: row.job || '', salary: row.salary || '', createdAt: row.created_at
  };
}

function yswMapCompany(row) {
  return {
    id: row.id, name: row.name, logo: row.logo, industry: row.industry,
    scale: row.scale, stage: row.stage, city: row.city, address: row.address,
    intro: row.intro, tags: yswParseJson(row.tags, []), jobsCount: row.jobs_count || 0
  };
}

function yswMapJob(row) {
  return {
    id: row.id, name: row.name, salary: row.salary, salaryLow: row.salary_low,
    city: row.city, area: row.area, exp: row.exp, edu: row.edu, category: row.category,
    companyId: row.company_id, tags: yswParseJson(row.tags, []), welfare: yswParseJson(row.welfare, []),
    desc: row.description, address: row.address,
    hr: { name: row.hr_name, role: row.hr_role, active: row.hr_active },
    off: !row.status, date: row.date,
    companyName: row.company_name || '', company: row.company_name ? {
      id: row.company_id, name: row.company_name, logo: row.company_logo,
      industry: row.company_industry, scale: row.company_scale
    } : null
  };
}

function yswMapChat(row) {
  return {
    id: row.id, jobId: row.job_id, jobName: row.job_name, salary: row.salary,
    name: row.name, role: row.role, companyId: row.company_id, companyName: row.company_name,
    unread: row.unread, time: row.time, lastMsg: row.last_msg,
    messages: yswParseJson(row.messages, []), createdAt: row.created_at
  };
}

/* ---------- 4. 查询辅助 ---------- */
function yswPager(url) {
  const page = Math.max(1, Number(url.searchParams.get('page') || 1));
  const size = Math.min(200, Math.max(1, Number(url.searchParams.get('size') || 10)));
  return { page, size, offset: (page - 1) * size };
}

const yswJobSelect = `
  SELECT j.*, c.name AS company_name, c.logo AS company_logo,
         c.industry AS company_industry, c.scale AS company_scale
  FROM ysw_jobs j LEFT JOIN ysw_companies c ON c.id = j.company_id
`;

function yswQueryJobs({ page, size, offset, keyword = '', category = '', companyId = 0, sort = '' }) {
  const where = ['j.status = 1'];
  const params = [];
  if (keyword) {
    where.push('(j.name LIKE ? OR j.city LIKE ? OR j.area LIKE ? OR j.category LIKE ? OR j.tags LIKE ? OR c.name LIKE ?)');
    const like = `%${keyword}%`;
    params.push(like, like, like, like, like, like);
  }
  if (category && category !== '全部') { where.push('j.category = ?'); params.push(category); }
  if (companyId) { where.push('j.company_id = ?'); params.push(companyId); }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const total = yswDb.prepare(`SELECT COUNT(*) AS c FROM ysw_jobs j LEFT JOIN ysw_companies c ON c.id = j.company_id ${whereSql}`)
    .get(...params).c;
  let order = 'ORDER BY j.id ASC';
  if (sort === 'new') order = 'ORDER BY j.date DESC, j.id DESC';
  if (sort === 'salary') order = 'ORDER BY j.salary_low DESC, j.id DESC';
  const rows = yswDb.prepare(`${yswJobSelect} ${whereSql} ${order} LIMIT ? OFFSET ?`)
    .all(...params, size, offset);
  return { total, list: rows.map(yswMapJob) };
}

/* ---------- 5. AI 演示回复（未配置密钥时使用） ---------- */
function yswDemoAiReply(message) {
  const text = String(message || '');
  if (/简历|优化|诊断/.test(text)) {
    return '【演示模式】简历诊断建议：\n1. 用「动词 + 对象 + 量化结果」写项目经历，例如“主导首页改版，首屏耗时降低 38%”。\n2. 技术栈只保留与目标岗位强相关的 6–8 项。\n3. 增加一段 3 行以内的个人优势摘要，突出可迁移能力。\n4. 教育经历放在最后，实习/项目放在最前。\n配置大模型密钥后，此处将返回真实 AI 诊断结果。';
  }
  if (/面试|问题|准备/.test(text)) {
    return '【演示模式】面试准备建议：\n1. 准备 2 个 STARK 结构项目案例，覆盖“难点—方案—结果”。\n2. 复习前端高频题：事件循环、闭包、盒模型、HTTP 缓存、Flex/Grid。\n3. 针对岗位 JD 准备 3 个反问，体现你对业务的思考。\n配置大模型密钥后，此处将返回真实 AI 回答。';
  }
  if (/薪资|offer|谈薪/.test(text)) {
    return '【演示模式】谈薪建议：先确认岗位薪资区间与结构（基本工资 / 绩效 / 年终），用市场区间和你的可量化产出作为依据，给出期望区间而不是单点数字，并保留 10% 谈判空间。配置大模型密钥后，此处将返回真实 AI 回答。';
  }
  if (/岗位|匹配|适合/.test(text)) {
    return '【演示模式】岗位匹配思路：把 JD 拆成“硬技能 / 业务经验 / 软素质”三类，逐条对照你的项目证据；匹配度低于 60% 时优先补 1 个可展示的作品，而不是海投。配置大模型密钥后，此处将返回真实 AI 分析。';
  }
  return '【演示模式】我是 AI 求职助手，可以帮你做简历诊断、岗位匹配分析、面试问题准备和谈薪建议。当前未配置大模型密钥，正在返回本地演示内容。';
}

async function yswCallLlm(message, scene) {
  const key = process.env.YSW_LLM_API_KEY || process.env.DEEPSEEK_API_KEY || process.env.OPENAI_API_KEY || '';
  if (!key) return { mode: 'demo', reply: yswDemoAiReply(message), model: 'local-demo' };

  const base = (process.env.YSW_LLM_BASE || 'https://api.deepseek.com').replace(/\/$/, '');
  const model = process.env.YSW_LLM_MODEL || 'deepseek-chat';
  const system = scene === 'resume'
    ? '你是资深互联网HR与前端技术面试官，请用中文给出具体、可执行的简历优化建议，分点作答，控制在300字以内。'
    : '你是BOSS直聘的AI求职助手，请用中文、简洁、分点回答求职相关问题，控制在300字以内。';

  const resp = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: message }
      ],
      temperature: 0.7
    }),
    signal: AbortSignal.timeout(20000)
  });
  if (!resp.ok) throw new Error(`大模型接口返回 ${resp.status}`);
  const json = await resp.json();
  const reply = json.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error('大模型未返回内容');
  return { mode: 'live', reply, model };
}

/* ---------- 6. 管理端字段组装 ---------- */
function yswJobPayload(body, isAdd) {
  const salary = String(body.salary || '').trim();
  const low = Number(body.salaryLow || (salary.match(/\d+/) || [0])[0]) || 0;
  return {
    name: String(body.name || '').trim(),
    salary,
    salary_low: low,
    city: String(body.city || '').trim(),
    area: String(body.area || '').trim(),
    exp: String(body.exp || '1-3年').trim(),
    edu: String(body.edu || '本科').trim(),
    category: String(body.category || '技术').trim(),
    company_id: Number(body.companyId || 1),
    tags: JSON.stringify(Array.isArray(body.tags) ? body.tags : String(body.tags || '').split(/[,，]/).filter(Boolean)),
    welfare: JSON.stringify(Array.isArray(body.welfare) ? body.welfare : String(body.welfare || '').split(/[,，]/).filter(Boolean)),
    description: String(body.desc || body.description || '').trim(),
    address: String(body.address || '').trim(),
    hr_name: String(body.hrName || '王女士').trim(),
    hr_role: String(body.hrRole || 'HR').trim(),
    hr_active: String(body.hrActive || '在线').trim(),
    status: body.status === 0 || body.status === '0' ? 0 : 1,
    date: body.date || new Date().toISOString().slice(0, 10),
    _isAdd: isAdd
  };
}

/* ---------- 7. 路由处理 ---------- */
async function yswHandleApi(req, res, url) {
  const p = url.pathname;
  const method = req.method;

  /* ---- 7.1 认证 ---- */
  if (p === '/api/auth/register' && method === 'POST') {
    const body = await yswReadBody(req);
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    const nickname = String(body.nickname || '').trim();
    if (!/^1[3-9]\d{9}$/.test(phone)) return yswFail(res, 4001, '手机号格式不正确');
    if (!/^.{6,20}$/.test(password)) return yswFail(res, 4002, '密码长度需为 6-20 位');
    if (!nickname || nickname.length > 12) return yswFail(res, 4003, '昵称需为 1-12 个字符');
    if (yswDb.prepare('SELECT id FROM ysw_users WHERE phone = ?').get(phone)) {
      return yswFail(res, 4004, '该手机号已注册');
    }
    const now = new Date().toISOString();
    const info = yswDb.prepare(`
      INSERT INTO ysw_users (phone, password, nickname, role, created_at) VALUES (?, ?, ?, 'user', ?)
    `).run(phone, yswHashPassword(password), nickname, now);
    const user = yswDb.prepare('SELECT * FROM ysw_users WHERE id = ?').get(info.lastInsertRowid);
    return yswOk(res, { token: yswIssueToken(user), user: yswMapUser(user) }, '注册成功');
  }

  if (p === '/api/auth/login' && method === 'POST') {
    const body = await yswReadBody(req);
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    const user = yswDb.prepare('SELECT * FROM ysw_users WHERE phone = ?').get(phone);
    if (!user || !yswVerifyPassword(password, user.password)) {
      return yswFail(res, 4005, '手机号或密码错误', 400);
    }
    return yswOk(res, { token: yswIssueToken(user), user: yswMapUser(user) }, '登录成功');
  }

  if (p === '/api/auth/logout' && method === 'POST') {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
      yswDb.prepare('DELETE FROM ysw_tokens WHERE token = ?').run(header.slice(7));
    }
    return yswOk(res, null, '已退出登录');
  }

  if (p === '/api/user/profile' && method === 'GET') {
    const user = yswGetUser(req);
    if (!user) return yswFail(res, 401, '未登录', 401);
    return yswOk(res, yswMapUser(user));
  }

  if (p === '/api/user/profile' && method === 'PUT') {
    const user = yswGetUser(req);
    if (!user) return yswFail(res, 401, '未登录', 401);
    const body = await yswReadBody(req);
    const nickname = String(body.nickname ?? user.nickname).trim().slice(0, 12);
    const city = String(body.city ?? user.city ?? '').trim();
    const job = String(body.job ?? user.job ?? '').trim();
    const salary = String(body.salary ?? user.salary ?? '').trim();
    if (!nickname) return yswFail(res, 4006, '昵称不能为空');
    yswDb.prepare('UPDATE ysw_users SET nickname = ?, city = ?, job = ?, salary = ? WHERE id = ?')
      .run(nickname, city, job, salary, user.id);
    const fresh = yswDb.prepare('SELECT * FROM ysw_users WHERE id = ?').get(user.id);
    return yswOk(res, yswMapUser(fresh), '资料已更新');
  }

  /* ---- 7.2 前台公开接口 ---- */
  if (p === '/api/jobs/list' && method === 'GET') {
    const pager = yswPager(url);
    const result = yswQueryJobs({
      ...pager,
      keyword: url.searchParams.get('keyword') || '',
      category: url.searchParams.get('category') || '',
      companyId: Number(url.searchParams.get('companyId') || 0),
      sort: url.searchParams.get('sort') || ''
    });
    return yswOk(res, { total: result.total, page: pager.page, size: pager.size, list: result.list });
  }

  if (p === '/api/jobs/search' && method === 'GET') {
    const pager = yswPager(url);
    const keyword = String(url.searchParams.get('kw') || '').trim();
    const result = yswQueryJobs({
      ...pager,
      keyword,
      category: url.searchParams.get('category') || ''
    });
    return yswOk(res, { total: result.total, page: pager.page, size: pager.size, list: result.list, keyword });
  }

  if (p === '/api/jobs/detail' && method === 'GET') {
    const id = Number(url.searchParams.get('id') || 0);
    const row = yswDb.prepare(`${yswJobSelect} WHERE j.id = ?`).get(id);
    if (!row) return yswFail(res, 404, '职位不存在', 404);
    const job = yswMapJob(row);
    const companyRow = yswDb.prepare('SELECT * FROM ysw_companies WHERE id = ?').get(row.company_id);
    const similar = yswDb.prepare(`${yswJobSelect} WHERE j.category = ? AND j.id <> ? AND j.status = 1 LIMIT 3`)
      .all(row.category, id).map(yswMapJob);
    const chat = yswDb.prepare('SELECT id FROM ysw_chats WHERE job_id = ? LIMIT 1').get(id);
    return yswOk(res, {
      job,
      company: companyRow ? yswMapCompany(companyRow) : null,
      similar,
      chatId: chat ? chat.id : 0
    });
  }

  if (p === '/api/companies/list' && method === 'GET') {
    const pager = yswPager(url);
    const industry = String(url.searchParams.get('industry') || '');
    const keyword = String(url.searchParams.get('keyword') || '');
    const where = [];
    const params = [];
    if (industry && industry !== '全部') { where.push('industry = ?'); params.push(industry); }
    if (keyword) { where.push('(name LIKE ? OR industry LIKE ? OR city LIKE ?)'); params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`); }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = yswDb.prepare(`SELECT COUNT(*) AS c FROM ysw_companies ${whereSql}`).get(...params).c;
    const rows = yswDb.prepare(`SELECT * FROM ysw_companies ${whereSql} ORDER BY id ASC LIMIT ? OFFSET ?`)
      .all(...params, pager.size, pager.offset);
    const list = rows.map(r => {
      const jobsCount = yswDb.prepare('SELECT COUNT(*) AS c FROM ysw_jobs WHERE company_id = ? AND status = 1').get(r.id).c;
      return yswMapCompany({ ...r, jobs_count: jobsCount });
    });
    return yswOk(res, { total, page: pager.page, size: pager.size, list });
  }

  if (p === '/api/companies/detail' && method === 'GET') {
    const id = Number(url.searchParams.get('id') || 0);
    const row = yswDb.prepare('SELECT * FROM ysw_companies WHERE id = ?').get(id);
    if (!row) return yswFail(res, 404, '公司不存在', 404);
    const jobs = yswDb.prepare(`${yswJobSelect} WHERE j.company_id = ? AND j.status = 1 ORDER BY j.id ASC`)
      .all(id).map(yswMapJob);
    const company = yswMapCompany({ ...row, jobs_count: jobs.length });
    return yswOk(res, { company, jobs });
  }

  if (p === '/api/chats/list' && method === 'GET') {
    const rows = yswDb.prepare('SELECT * FROM ysw_chats ORDER BY id ASC').all();
    return yswOk(res, { total: rows.length, list: rows.map(yswMapChat) });
  }

  if (p === '/api/chats/detail' && method === 'GET') {
    const id = Number(url.searchParams.get('id') || 0);
    const row = yswDb.prepare('SELECT * FROM ysw_chats WHERE id = ?').get(id);
    if (!row) return yswFail(res, 404, '会话不存在', 404);
    return yswOk(res, yswMapChat(row));
  }

  /* ---- 7.3 AI 代理（密钥仅保存在服务端环境变量） ---- */
  if (p === '/api/ai/chat' && method === 'POST') {
    const body = await yswReadBody(req);
    const message = String(body.message || '').trim();
    if (!message) return yswFail(res, 4007, '请输入问题内容');
    try {
      const result = await yswCallLlm(message, body.scene || 'chat');
      return yswOk(res, result);
    } catch (err) {
      return yswOk(res, { mode: 'demo', reply: yswDemoAiReply(message), model: 'local-demo', error: err.message });
    }
  }

  /* ---- 7.4 后台管理接口（需管理员 Token） ---- */
  if (p.startsWith('/api/admin/')) {
    const user = yswGetUser(req);
    if (!user) return yswFail(res, 401, '未登录或登录已过期', 401);
    if (user.role !== 'admin') return yswFail(res, 403, '无管理员权限', 403);

    if (p === '/api/admin/stats/overview' && method === 'GET') {
      const count = (sql) => yswDb.prepare(sql).get().c;
      const overview = [
        { label: '在线职位', value: count('SELECT COUNT(*) AS c FROM ysw_jobs WHERE status = 1'), unit: '个', trend: '实时' },
        { label: '入驻企业', value: count('SELECT COUNT(*) AS c FROM ysw_companies'), unit: '家', trend: '实时' },
        { label: '注册用户', value: count('SELECT COUNT(*) AS c FROM ysw_users'), unit: '人', trend: '实时' },
        { label: '沟通会话', value: count('SELECT COUNT(*) AS c FROM ysw_chats'), unit: '条', trend: '实时' }
      ];
      const categoryChart = yswDb.prepare(`
        SELECT category, COUNT(*) AS count FROM ysw_jobs WHERE status = 1 GROUP BY category ORDER BY count DESC
      `).all();
      const weeklyLine = yswDb.prepare('SELECT day, chat_count AS value FROM ysw_daily_stats ORDER BY id ASC').all();
      const latestResumes = yswDb.prepare('SELECT name, job, time, status FROM ysw_resumes ORDER BY id DESC LIMIT 5').all();
      return yswOk(res, { overview, categoryChart, weeklyLine, latestResumes });
    }

    /* 职位管理 */
    if (p === '/api/admin/jobs' && method === 'GET') {
      const pager = yswPager(url);
      const keyword = String(url.searchParams.get('keyword') || '');
      const where = [];
      const params = [];
      if (keyword) {
        where.push('(j.name LIKE ? OR j.city LIKE ? OR j.category LIKE ? OR c.name LIKE ?)');
        params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
      }
      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const total = yswDb.prepare(`SELECT COUNT(*) AS c FROM ysw_jobs j LEFT JOIN ysw_companies c ON c.id = j.company_id ${whereSql}`).get(...params).c;
      const rows = yswDb.prepare(`${yswJobSelect} ${whereSql} ORDER BY j.id DESC LIMIT ? OFFSET ?`).all(...params, pager.size, pager.offset);
      return yswOk(res, { total, page: pager.page, size: pager.size, list: rows.map(yswMapJob) });
    }

    if (p === '/api/admin/jobs' && method === 'POST') {
      const d = yswJobPayload(await yswReadBody(req), true);
      if (!d.name || !d.salary || !d.city) return yswFail(res, 4008, '职位名称、薪资、城市不能为空');
      const info = yswDb.prepare(`
        INSERT INTO ysw_jobs (name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare,
          description, address, hr_name, hr_role, hr_active, status, date, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(d.name, d.salary, d.salary_low, d.city, d.area, d.exp, d.edu, d.category, d.company_id,
        d.tags, d.welfare, d.description, d.address, d.hr_name, d.hr_role, d.hr_active,
        d.status, d.date, new Date().toISOString());
      return yswOk(res, { id: info.lastInsertRowid }, '新增职位成功');
    }

    const jobMatch = p.match(/^\/api\/admin\/jobs\/(\d+)$/);
    if (jobMatch && (method === 'PUT' || method === 'DELETE')) {
      const id = Number(jobMatch[1]);
      const exists = yswDb.prepare('SELECT id FROM ysw_jobs WHERE id = ?').get(id);
      if (!exists) return yswFail(res, 404, '职位不存在', 404);
      if (method === 'DELETE') {
        yswDb.prepare('DELETE FROM ysw_jobs WHERE id = ?').run(id);
        return yswOk(res, null, '职位已删除');
      }
      const d = yswJobPayload(await yswReadBody(req), false);
      if (!d.name || !d.salary || !d.city) return yswFail(res, 4008, '职位名称、薪资、城市不能为空');
      yswDb.prepare(`
        UPDATE ysw_jobs SET name = ?, salary = ?, salary_low = ?, city = ?, area = ?, exp = ?, edu = ?,
          category = ?, company_id = ?, tags = ?, welfare = ?, description = ?, address = ?,
          hr_name = ?, hr_role = ?, hr_active = ?, status = ?, date = ?
        WHERE id = ?
      `).run(d.name, d.salary, d.salary_low, d.city, d.area, d.exp, d.edu, d.category, d.company_id,
        d.tags, d.welfare, d.description, d.address, d.hr_name, d.hr_role, d.hr_active, d.status, d.date, id);
      return yswOk(res, { id }, '职位已更新');
    }

    /* 公司管理 */
    if (p === '/api/admin/companies' && method === 'GET') {
      const pager = yswPager(url);
      const keyword = String(url.searchParams.get('keyword') || '');
      const where = [];
      const params = [];
      if (keyword) {
        where.push('(name LIKE ? OR industry LIKE ? OR city LIKE ?)');
        params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
      }
      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const total = yswDb.prepare(`SELECT COUNT(*) AS c FROM ysw_companies ${whereSql}`).get(...params).c;
      const rows = yswDb.prepare(`SELECT * FROM ysw_companies ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...params, pager.size, pager.offset);
      const list = rows.map(r => yswMapCompany({
        ...r,
        jobs_count: yswDb.prepare('SELECT COUNT(*) AS c FROM ysw_jobs WHERE company_id = ?').get(r.id).c
      }));
      return yswOk(res, { total, page: pager.page, size: pager.size, list });
    }

    if (p === '/api/admin/companies' && method === 'POST') {
      const b = await yswReadBody(req);
      const name = String(b.name || '').trim();
      if (!name) return yswFail(res, 4009, '公司名称不能为空');
      const info = yswDb.prepare(`
        INSERT INTO ysw_companies (name, logo, industry, scale, stage, city, address, intro, tags, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(name, String(b.logo || 'images/company1.jpg'), String(b.industry || '互联网'),
        String(b.scale || '100-499人'), String(b.stage || '未融资'), String(b.city || '大连'),
        String(b.address || ''), String(b.intro || ''),
        JSON.stringify(Array.isArray(b.tags) ? b.tags : String(b.tags || '').split(/[,，]/).filter(Boolean)),
        new Date().toISOString());
      return yswOk(res, { id: info.lastInsertRowid }, '新增公司成功');
    }

    const companyMatch = p.match(/^\/api\/admin\/companies\/(\d+)$/);
    if (companyMatch && (method === 'PUT' || method === 'DELETE')) {
      const id = Number(companyMatch[1]);
      if (!yswDb.prepare('SELECT id FROM ysw_companies WHERE id = ?').get(id)) {
        return yswFail(res, 404, '公司不存在', 404);
      }
      if (method === 'DELETE') {
        yswDb.prepare('DELETE FROM ysw_companies WHERE id = ?').run(id);
        return yswOk(res, null, '公司已删除');
      }
      const b = await yswReadBody(req);
      const name = String(b.name || '').trim();
      if (!name) return yswFail(res, 4009, '公司名称不能为空');
      yswDb.prepare(`
        UPDATE ysw_companies SET name = ?, logo = ?, industry = ?, scale = ?, stage = ?, city = ?,
          address = ?, intro = ?, tags = ? WHERE id = ?
      `).run(name, String(b.logo || 'images/company1.jpg'), String(b.industry || '互联网'),
        String(b.scale || '100-499人'), String(b.stage || '未融资'), String(b.city || '大连'),
        String(b.address || ''), String(b.intro || ''),
        JSON.stringify(Array.isArray(b.tags) ? b.tags : String(b.tags || '').split(/[,，]/).filter(Boolean)),
        id);
      return yswOk(res, { id }, '公司已更新');
    }

    /* 用户管理 */
    if (p === '/api/admin/users' && method === 'GET') {
      const pager = yswPager(url);
      const keyword = String(url.searchParams.get('keyword') || '');
      const where = [];
      const params = [];
      if (keyword) {
        where.push('(phone LIKE ? OR nickname LIKE ? OR job LIKE ?)');
        params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
      }
      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const total = yswDb.prepare(`SELECT COUNT(*) AS c FROM ysw_users ${whereSql}`).get(...params).c;
      const rows = yswDb.prepare(`SELECT * FROM ysw_users ${whereSql} ORDER BY id ASC LIMIT ? OFFSET ?`).all(...params, pager.size, pager.offset);
      return yswOk(res, { total, page: pager.page, size: pager.size, list: rows.map(yswMapUser) });
    }

    if (p === '/api/admin/users' && method === 'POST') {
      const b = await yswReadBody(req);
      const phone = String(b.phone || '').trim();
      const password = String(b.password || '');
      const nickname = String(b.nickname || '').trim();
      if (!/^1[3-9]\d{9}$/.test(phone)) return yswFail(res, 4001, '手机号格式不正确');
      if (!/^.{6,20}$/.test(password)) return yswFail(res, 4002, '密码长度需为 6-20 位');
      if (!nickname) return yswFail(res, 4003, '昵称不能为空');
      if (yswDb.prepare('SELECT id FROM ysw_users WHERE phone = ?').get(phone)) return yswFail(res, 4004, '该手机号已注册');
      const info = yswDb.prepare(`
        INSERT INTO ysw_users (phone, password, nickname, role, city, job, salary, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(phone, yswHashPassword(password), nickname, b.role === 'admin' ? 'admin' : 'user',
        String(b.city || ''), String(b.job || ''), String(b.salary || ''), new Date().toISOString());
      return yswOk(res, { id: info.lastInsertRowid }, '新增用户成功');
    }

    const userMatch = p.match(/^\/api\/admin\/users\/(\d+)$/);
    if (userMatch && (method === 'PUT' || method === 'DELETE')) {
      const id = Number(userMatch[1]);
      const target = yswDb.prepare('SELECT * FROM ysw_users WHERE id = ?').get(id);
      if (!target) return yswFail(res, 404, '用户不存在', 404);
      if (method === 'DELETE') {
        if (id === user.id) return yswFail(res, 4010, '不能删除当前登录账号');
        yswDb.prepare('DELETE FROM ysw_users WHERE id = ?').run(id);
        return yswOk(res, null, '用户已删除');
      }
      const b = await yswReadBody(req);
      const nickname = String(b.nickname || target.nickname).trim();
      if (!nickname) return yswFail(res, 4003, '昵称不能为空');
      const role = b.role === 'admin' ? 'admin' : 'user';
      const password = String(b.password || '');
      if (password && !/^.{6,20}$/.test(password)) return yswFail(res, 4002, '密码长度需为 6-20 位');
      if (password) {
        yswDb.prepare('UPDATE ysw_users SET nickname = ?, role = ?, city = ?, job = ?, salary = ?, password = ? WHERE id = ?')
          .run(nickname, role, String(b.city || target.city || ''), String(b.job || target.job || ''),
            String(b.salary || target.salary || ''), yswHashPassword(password), id);
      } else {
        yswDb.prepare('UPDATE ysw_users SET nickname = ?, role = ?, city = ?, job = ?, salary = ? WHERE id = ?')
          .run(nickname, role, String(b.city || target.city || ''), String(b.job || target.job || ''),
            String(b.salary || target.salary || ''), id);
      }
      return yswOk(res, { id }, '用户已更新');
    }

    return yswFail(res, 404, '管理接口不存在', 404);
  }

  return yswFail(res, 404, '接口不存在', 404);
}

/* ---------- 8. 静态资源 ---------- */
const YSW_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

async function yswServeStatic(req, res, url) {
  let filePath = path.join(ROOT, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname));
  if (!filePath.startsWith(ROOT)) { res.writeHead(403).end('Forbidden'); return; }
  const stat = await fs.stat(filePath).catch(() => null);
  if (!stat) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
    return;
  }
  if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');
  const body = await fs.readFile(filePath);
  res.writeHead(200, {
    'Content-Type': YSW_MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

/* ---------- 9. 启动 ---------- */
yswInitDb();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    });
    return res.end();
  }
  try {
    if (url.pathname.startsWith('/api/')) {
      await yswHandleApi(req, res, url);
      return;
    }
    await yswServeStatic(req, res, url);
  } catch (err) {
    console.error('[server]', err);
    if (!res.headersSent) yswFail(res, 500, err.message || '服务器内部错误', 500);
    else res.end();
  }
});

server.listen(PORT, () => {
  console.log(`[server] 求职直聘已启动：http://localhost:${PORT}`);
  console.log(`[server] 后台管理：http://localhost:${PORT}/admin.html（管理员 13800000000 / admin123）`);
  console.log(`[server] AI 密钥：${process.env.YSW_LLM_API_KEY || process.env.DEEPSEEK_API_KEY ? '已配置' : '未配置（演示模式）'}`);
});
