/* ============================================================
   公司控制器（前台）
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import {
  yswListCompanies, yswFindCompanyById, yswCountCompanyJobs
} from '../models/company.model.mjs';
import { yswFindJobsByCompany } from '../models/job.model.mjs';
import { yswOk, yswFail, yswMapCompany, yswMapJob, yswPager } from './common.mjs';

// 公司列表：query.page/size/industry/keyword 分页，逐家公司统计在招职位数；返回 total + 列表
export async function yswCompanyList(req, res) {
  const pager = yswPager(req.query);
  const result = await yswListCompanies({
    ...pager,
    industry: String(req.query.industry || ''),
    keyword: String(req.query.keyword || '')
  });
  const list = [];
  for (const row of result.list) {
    const jobsCount = await yswCountCompanyJobs(row.id, true);
    list.push(yswMapCompany({ ...row, jobs_count: jobsCount }));
  }
  return yswOk(res, { total: result.total, page: pager.page, size: pager.size, list });
}

// 公司详情：query.id 查公司及其在招职位；查不到返回 404
export async function yswCompanyDetail(req, res) {
  const id = Number(req.query.id || 0);
  const row = await yswFindCompanyById(id);
  if (!row) return yswFail(res, 404, '公司不存在', 404);
  const jobs = await yswFindJobsByCompany(id);
  return yswOk(res, {
    company: yswMapCompany({ ...row, jobs_count: jobs.length }),
    jobs: jobs.map(yswMapJob)
  });
}
