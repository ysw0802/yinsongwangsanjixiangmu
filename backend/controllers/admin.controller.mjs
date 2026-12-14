/* ============================================================
   后台管理控制器：统计 / 职位 / 公司 / 用户 CRUD
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { yswStatsOverview } from '../models/chat.model.mjs';
import {
  yswQueryJobs, yswFindJobById, yswCreateJob, yswUpdateJob, yswDeleteJob
} from '../models/job.model.mjs';
import {
  yswListCompanies, yswFindCompanyById, yswCountCompanyJobs,
  yswCreateCompany, yswUpdateCompany, yswDeleteCompany
} from '../models/company.model.mjs';
import {
  yswFindUserByPhone, yswFindUserById, yswCreateUser, yswUpdateUser, yswDeleteUser, yswListUsers
} from '../models/user.model.mjs';
import {
  yswAdminQueryResumes, yswFindResumeById, yswAdminDeleteResume, yswAdminUpdateResumeStatus
} from '../models/resume.model.mjs';
import { yswHashPassword } from '../config/security.mjs';
import {
  yswOk, yswFail, yswMapJob, yswMapCompany, yswMapUser, yswPager
} from './common.mjs';

/* ---------- 统计看板 ---------- */
// 统计看板：无入参，返回数量指标、职位分类占比、沟通趋势、最新简历
export async function yswAdminStats(req, res) {
  return yswOk(res, await yswStatsOverview());
}

/* ---------- 职位 ---------- */
function yswJobPayload(body) {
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
    createdAt: new Date().toISOString()
  };
}

// 后台职位列表：query.page/size/keyword，含下线职位（onlyOnline=false），返回 total + 列表
export async function yswAdminJobList(req, res) {
  const pager = yswPager(req.query);
  const keyword = String(req.query.keyword || '');
  const result = await yswQueryJobs({ ...pager, keyword, onlyOnline: false });
  return yswOk(res, { total: result.total, page: pager.page, size: pager.size, list: result.list.map(yswMapJob) });
}

// 新增职位：body 经 yswJobPayload 归一化，名称/薪资/城市缺失返回 4008；成功返回新 id
export async function yswAdminJobCreate(req, res) {
  const d = yswJobPayload(req.body);
  if (!d.name || !d.salary || !d.city) return yswFail(res, 4008, '职位名称、薪资、城市不能为空');
  const id = await yswCreateJob(d);
  return yswOk(res, { id }, '新增职位成功');
}

// 更新职位：params.id 不存在返回 404，名称/薪资/城市缺失返回 4008；成功返回 id
export async function yswAdminJobUpdate(req, res) {
  const id = Number(req.params.id);
  if (!(await yswFindJobById(id))) return yswFail(res, 404, '职位不存在', 404);
  const d = yswJobPayload(req.body);
  if (!d.name || !d.salary || !d.city) return yswFail(res, 4008, '职位名称、薪资、城市不能为空');
  await yswUpdateJob(id, d);
  return yswOk(res, { id }, '职位已更新');
}

// 删除职位：params.id 不存在返回 404；成功返回空 data
export async function yswAdminJobDelete(req, res) {
  const id = Number(req.params.id);
  if (!(await yswFindJobById(id))) return yswFail(res, 404, '职位不存在', 404);
  await yswDeleteJob(id);
  return yswOk(res, null, '职位已删除');
}

/* ---------- 公司 ---------- */
function yswCompanyPayload(body) {
  return {
    name: String(body.name || '').trim(),
    logo: String(body.logo || 'images/company1.jpg'),
    industry: String(body.industry || '互联网'),
    scale: String(body.scale || '100-499人'),
    stage: String(body.stage || '未融资'),
    city: String(body.city || '北京'),
    address: String(body.address || ''),
    intro: String(body.intro || ''),
    tags: JSON.stringify(Array.isArray(body.tags) ? body.tags : String(body.tags || '').split(/[,，]/).filter(Boolean)),
    createdAt: new Date().toISOString()
  };
}

// 后台公司列表：query.page/size/keyword 分页，逐条统计职位总数（含下线），返回 total + 列表
export async function yswAdminCompanyList(req, res) {
  const pager = yswPager(req.query);
  const result = await yswListCompanies({ ...pager, keyword: String(req.query.keyword || '') });
  const list = [];
  for (const row of result.list) {
    list.push(yswMapCompany({ ...row, jobs_count: await yswCountCompanyJobs(row.id) }));
  }
  return yswOk(res, { total: result.total, page: pager.page, size: pager.size, list });
}

// 新增公司：body 经 yswCompanyPayload 归一化并补默认值，名称缺失返回 4009；成功返回新 id
export async function yswAdminCompanyCreate(req, res) {
  const d = yswCompanyPayload(req.body);
  if (!d.name) return yswFail(res, 4009, '公司名称不能为空');
  const id = await yswCreateCompany(d);
  return yswOk(res, { id }, '新增公司成功');
}

// 更新公司：params.id 不存在返回 404，名称缺失返回 4009；成功返回 id
export async function yswAdminCompanyUpdate(req, res) {
  const id = Number(req.params.id);
  if (!(await yswFindCompanyById(id))) return yswFail(res, 404, '公司不存在', 404);
  const d = yswCompanyPayload(req.body);
  if (!d.name) return yswFail(res, 4009, '公司名称不能为空');
  await yswUpdateCompany(id, d);
  return yswOk(res, { id }, '公司已更新');
}

// 删除公司：params.id 不存在返回 404；成功返回空 data
export async function yswAdminCompanyDelete(req, res) {
  const id = Number(req.params.id);
  if (!(await yswFindCompanyById(id))) return yswFail(res, 404, '公司不存在', 404);
  await yswDeleteCompany(id);
  return yswOk(res, null, '公司已删除');
}

/* ---------- 用户 ---------- */
// 后台用户列表：query.page/size/keyword 匹配手机号/昵称/职位，返回 total + 列表
export async function yswAdminUserList(req, res) {
  const pager = yswPager(req.query);
  const result = await yswListUsers({ ...pager, keyword: String(req.query.keyword || '') });
  return yswOk(res, { total: result.total, page: pager.page, size: pager.size, list: result.list.map(yswMapUser) });
}

// 新增用户：body.phone/password/nickname 校验（4001~4004），role=admin 可建管理员；成功返回新 id
export async function yswAdminUserCreate(req, res) {
  const b = req.body;
  const phone = String(b.phone || '').trim();
  const password = String(b.password || '');
  const nickname = String(b.nickname || '').trim();
  if (!/^1[3-9]\d{9}$/.test(phone)) return yswFail(res, 4001, '手机号格式不正确');
  if (!/^.{6,20}$/.test(password)) return yswFail(res, 4002, '密码长度需为 6-20 位');
  if (!nickname) return yswFail(res, 4003, '昵称不能为空');
  if (await yswFindUserByPhone(phone)) return yswFail(res, 4004, '该手机号已注册');
  const id = await yswCreateUser({
    phone, password: yswHashPassword(password), nickname,
    role: b.role === 'admin' ? 'admin' : 'user',
    city: String(b.city || ''), job: String(b.job || ''), salary: String(b.salary || ''),
    createdAt: new Date().toISOString()
  });
  return yswOk(res, { id }, '新增用户成功');
}

// 更新用户：params.id 不存在返回 404，昵称为空 4003、密码长度 4002；未传密码则不改密码
export async function yswAdminUserUpdate(req, res) {
  const id = Number(req.params.id);
  const target = await yswFindUserById(id);
  if (!target) return yswFail(res, 404, '用户不存在', 404);
  const b = req.body;
  const nickname = String(b.nickname || target.nickname).trim();
  if (!nickname) return yswFail(res, 4003, '昵称不能为空');
  const password = String(b.password || '');
  if (password && !/^.{6,20}$/.test(password)) return yswFail(res, 4002, '密码长度需为 6-20 位');
  await yswUpdateUser(id, {
    nickname,
    role: b.role === 'admin' ? 'admin' : 'user',
    city: String(b.city || target.city || ''),
    job: String(b.job || target.job || ''),
    salary: String(b.salary || target.salary || ''),
    password: password ? yswHashPassword(password) : ''
  });
  return yswOk(res, { id }, '用户已更新');
}

// 删除用户：params.id 不存在返回 404，删除自身账号返回 4010
export async function yswAdminUserDelete(req, res) {
  const id = Number(req.params.id);
  if (!(await yswFindUserById(id))) return yswFail(res, 404, '用户不存在', 404);
  if (id === req.user.id) return yswFail(res, 4010, '不能删除当前登录账号');
  await yswDeleteUser(id);
  return yswOk(res, null, '用户已删除');
}

/* ---------- 简历 ---------- */
const YSW_RESUME_STATUS = ['待查看', '已查看', '已邀约', '不合适'];

// 后台简历列表：query.page/size/keyword 匹配姓名/职位/手机/邮箱，返回 total + 列表
export async function yswAdminResumeList(req, res) {
  const pager = yswPager(req.query);
  const result = await yswAdminQueryResumes({ ...pager, keyword: String(req.query.keyword || '').trim() });
  return yswOk(res, { total: result.total, page: pager.page, size: pager.size, list: result.list });
}

// 简历详情：query.id 查单条完整简历；查不到返回 404
export async function yswAdminResumeDetail(req, res) {
  const resume = await yswFindResumeById(Number(req.query.id));
  if (!resume) return yswFail(res, 404, '简历不存在', 404);
  return yswOk(res, resume);
}

// 修改简历状态：params.id + body.status（仅待查看/已查看/已邀约/不合适），状态非法返回 4015，id 不存在 404
export async function yswAdminResumeStatus(req, res) {
  const id = Number(req.params.id);
  const status = String(req.body.status || '');
  if (!YSW_RESUME_STATUS.includes(status)) return yswFail(res, 4015, '无效的简历状态');
  if (!(await yswFindResumeById(id))) return yswFail(res, 404, '简历不存在', 404);
  await yswAdminUpdateResumeStatus(id, status, new Date().toISOString());
  return yswOk(res, { id, status }, '简历状态已更新');
}

// 删除简历：params.id 不存在返回 404；成功返回空 data
export async function yswAdminResumeDelete(req, res) {
  const id = Number(req.params.id);
  if (!(await yswFindResumeById(id))) return yswFail(res, 404, '简历不存在', 404);
  await yswAdminDeleteResume(id);
  return yswOk(res, null, '简历已删除');
}
