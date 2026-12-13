/* ============================================================
   控制器公共工具：统一响应、行映射、Token 鉴权
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { yswFindSessionByToken, yswDeleteToken } from '../models/user.model.mjs';

/** 成功响应：{ code: 0, msg, data } */
export function yswOk(res, data = null, msg = 'ok') {
  return res.json({ code: 0, msg, data });
}

/** 失败响应：{ code: 非0, msg, data: null } */
export function yswFail(res, code, msg, status = 200) {
  return res.status(status).json({ code, msg, data: null });
}

export const yswParseJson = (text, fallback) => {
  try { return JSON.parse(text); } catch { return fallback; }
};

export function yswMapUser(row) {
  return {
    id: row.id, phone: row.phone, nickname: row.nickname, role: row.role,
    city: row.city || '', job: row.job || '', salary: row.salary || '', createdAt: row.created_at
  };
}

export function yswMapCompany(row) {
  return {
    id: row.id, name: row.name, logo: row.logo, industry: row.industry,
    scale: row.scale, stage: row.stage, city: row.city, address: row.address,
    intro: row.intro, tags: yswParseJson(row.tags, []), jobsCount: row.jobs_count || 0
  };
}

export function yswMapJob(row) {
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

export function yswMapChat(row) {
  return {
    id: row.id, jobId: row.job_id, jobName: row.job_name, salary: row.salary,
    name: row.name, role: row.role, companyId: row.company_id, companyName: row.company_name,
    unread: row.unread, time: row.time, lastMsg: row.last_msg,
    messages: yswParseJson(row.messages, []), createdAt: row.created_at
  };
}

export function yswPager(query) {
  const page = Math.max(1, Number(query.page || 1));
  const size = Math.min(200, Math.max(1, Number(query.size || 10)));
  return { page, size, offset: (page - 1) * size };
}

/** 从请求头解析 Bearer Token 并返回登录用户（失败返回 null） */
export async function yswGetSession(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return null;
  const row = await yswFindSessionByToken(token);
  if (!row) return null;
  if (Number(row.expires_at) < Date.now()) {
    await yswDeleteToken(token);
    return null;
  }
  return row;
}

/** 管理员鉴权中间件 */
export async function yswRequireAdmin(req, res, next) {
  const user = await yswGetSession(req);
  if (!user) return yswFail(res, 401, '未登录或登录已过期', 401);
  if (user.role !== 'admin') return yswFail(res, 403, '无管理员权限', 403);
  req.user = user;
  next();
}

/** 登录鉴权中间件 */
export async function yswRequireLogin(req, res, next) {
  const user = await yswGetSession(req);
  if (!user) return yswFail(res, 401, '未登录', 401);
  req.user = user;
  next();
}
