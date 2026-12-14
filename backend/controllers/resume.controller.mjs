/* ============================================================
   简历控制器：读取 / 保存当前登录用户的简历
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { yswFindResumeByUser, yswInsertResume, yswUpdateResume } from '../models/resume.model.mjs';
import { yswOk, yswFail } from './common.mjs';

// 读取当前登录用户简历：取 req.user.id 最新一条，无记录返回 data=null 与「暂无简历」
export async function yswGetResume(req, res) {
  const row = await yswFindResumeByUser(req.user.id);
  if (!row) return yswOk(res, null, '暂无简历');
  return yswOk(res, {
    id: row.id,
    name: row.name,
    job: row.job,
    phone: row.phone,
    email: row.email,
    education: row.education || '',
    experience: row.experience || '',
    skills: row.skills || '',
    summary: row.summary || '',
    updatedAt: row.updated_at || row.created_at
  });
}

// 保存简历：body.name/job 必填（缺失 4011/4013，超 20 字 4012）；已存在则更新，否则新建，返回 id
export async function yswSaveResume(req, res) {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const job = String(b.job || '').trim();
  if (!name) return yswFail(res, 4011, '姓名不能为空');
  if (name.length > 20) return yswFail(res, 4012, '姓名不能超过 20 个字符');
  if (!job) return yswFail(res, 4013, '请填写求职意向');

  const d = {
    name,
    job,
    phone: String(b.phone || '').trim(),
    email: String(b.email || '').trim(),
    education: String(b.education || '').trim(),
    experience: String(b.experience || '').trim(),
    skills: String(b.skills || '').trim(),
    summary: String(b.summary || '').trim(),
    createdAt: new Date().toISOString()
  };

  const exist = await yswFindResumeByUser(req.user.id);
  if (exist) {
    await yswUpdateResume(exist.id, d);
    return yswOk(res, { id: exist.id }, '简历已更新');
  }
  const id = await yswInsertResume(req.user.id, d);
  return yswOk(res, { id }, '简历已创建');
}
