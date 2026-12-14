/* ============================================================
   简历数据访问层（Model）
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { yswPool } from '../config/db.mjs';

// 查某用户最新一条简历（一人一份，取 id 最大）
export async function yswFindResumeByUser(userId) {
  const [rows] = await yswPool.query(
    'SELECT * FROM ysw_resumes WHERE user_id = ? ORDER BY id DESC LIMIT 1',
    [userId]
  );
  return rows[0] || null;
}

// 新建简历：初始状态固定「待查看」，返回自增 id
export async function yswInsertResume(userId, d) {
  const [res] = await yswPool.query(
    `INSERT INTO ysw_resumes (name, job, time, status, created_at, user_id, phone, email,
       education, experience, skills, summary, updated_at)
     VALUES (?, ?, ?, '待查看', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [d.name, d.job, '刚刚', d.createdAt, userId, d.phone, d.email,
      d.education, d.experience, d.skills, d.summary, d.createdAt]
  );
  return res.insertId;
}

// 更新简历内容，刷新 time 与 updated_at
export async function yswUpdateResume(id, d) {
  await yswPool.query(
    `UPDATE ysw_resumes SET name = ?, job = ?, time = '刚刚', phone = ?, email = ?,
       education = ?, experience = ?, skills = ?, summary = ?, updated_at = ? WHERE id = ?`,
    [d.name, d.job, d.phone, d.email, d.education, d.experience, d.skills, d.summary, d.createdAt, id]
  );
}

/* ---------- 后台简历管理 ---------- */
// 后台简历分页：keyword 匹配姓名/职位/手机/邮箱 + COUNT 总数 + LIMIT/OFFSET
export async function yswAdminQueryResumes({ page, size, keyword }) {
  const offset = (page - 1) * size;
  const kw = `%${keyword}%`;
  const where = keyword ? 'WHERE name LIKE ? OR job LIKE ? OR phone LIKE ? OR email LIKE ?' : '';
  const params = keyword ? [kw, kw, kw, kw] : [];
  const [[cnt]] = await yswPool.query(`SELECT COUNT(*) AS total FROM ysw_resumes ${where}`, params);
  const [rows] = await yswPool.query(
    `SELECT * FROM ysw_resumes ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  return { total: cnt.total, list: rows };
}

// 按 id 查简历详情
export async function yswFindResumeById(id) {
  const [rows] = await yswPool.query('SELECT * FROM ysw_resumes WHERE id = ?', [id]);
  return rows[0] || null;
}

// 后台删除简历
export async function yswAdminDeleteResume(id) {
  await yswPool.query('DELETE FROM ysw_resumes WHERE id = ?', [id]);
}

// 后台更新简历状态（待查看/已查看/已邀约/不合适）
export async function yswAdminUpdateResumeStatus(id, status, updatedAt) {
  await yswPool.query('UPDATE ysw_resumes SET status = ?, updated_at = ? WHERE id = ?', [status, updatedAt, id]);
}
