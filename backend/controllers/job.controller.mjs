/* ============================================================
   职位控制器（前台）
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import {
  yswQueryJobs, yswFindJobById, yswFindSimilarJobs, yswFindChatIdByJob
} from '../models/job.model.mjs';
import { yswFindCompanyById } from '../models/company.model.mjs';
import { yswOk, yswFail, yswMapJob, yswMapCompany, yswPager } from './common.mjs';

export async function yswListJobs(req, res) {
  const pager = yswPager(req.query);
  const result = await yswQueryJobs({
    ...pager,
    keyword: req.query.keyword || '',
    category: req.query.category || '',
    companyId: Number(req.query.companyId || 0),
    sort: req.query.sort || ''
  });
  return yswOk(res, { total: result.total, page: pager.page, size: pager.size, list: result.list.map(yswMapJob) });
}

export async function yswSearchJobs(req, res) {
  const pager = yswPager(req.query);
  const keyword = String(req.query.kw || '').trim();
  const result = await yswQueryJobs({ ...pager, keyword, category: req.query.category || '' });
  return yswOk(res, {
    total: result.total, page: pager.page, size: pager.size,
    list: result.list.map(yswMapJob), keyword
  });
}

export async function yswJobDetail(req, res) {
  const id = Number(req.query.id || 0);
  const row = await yswFindJobById(id);
  if (!row) return yswFail(res, 404, '职位不存在', 404);
  const companyRow = await yswFindCompanyById(row.company_id);
  const similar = await yswFindSimilarJobs(row.category, id);
  const chatId = await yswFindChatIdByJob(id);
  return yswOk(res, {
    job: yswMapJob(row),
    company: companyRow ? yswMapCompany(companyRow) : null,
    similar: similar.map(yswMapJob),
    chatId
  });
}
