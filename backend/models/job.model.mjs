/* ============================================================
   职位数据访问层（Model）
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { yswPool } from '../config/db.mjs';

export const yswJobSelect = `
  SELECT j.*, c.name AS company_name, c.logo AS company_logo,
         c.industry AS company_industry, c.scale AS company_scale
  FROM ysw_jobs j LEFT JOIN ysw_companies c ON c.id = j.company_id
`;

export async function yswQueryJobs({ keyword = '', category = '', companyId = 0, sort = '', size = 10, offset = 0, onlyOnline = true }) {
  const where = [];
  const params = [];
  if (onlyOnline) where.push('j.status = 1');
  if (keyword) {
    where.push('(j.name LIKE ? OR j.city LIKE ? OR j.area LIKE ? OR j.category LIKE ? OR j.tags LIKE ? OR c.name LIKE ?)');
    const like = `%${keyword}%`;
    params.push(like, like, like, like, like, like);
  }
  if (category && category !== '全部') { where.push('j.category = ?'); params.push(category); }
  if (companyId) { where.push('j.company_id = ?'); params.push(companyId); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [[cnt]] = await yswPool.query(
    `SELECT COUNT(*) AS c FROM ysw_jobs j LEFT JOIN ysw_companies c ON c.id = j.company_id ${whereSql}`,
    params
  );

  let order = 'ORDER BY j.id ASC';
  if (sort === 'new') order = 'ORDER BY j.date DESC, j.id DESC';
  if (sort === 'salary') order = 'ORDER BY j.salary_low DESC, j.id DESC';

  const [rows] = await yswPool.query(
    `${yswJobSelect} ${whereSql} ${order} LIMIT ${Number(size)} OFFSET ${Number(offset)}`,
    params
  );
  return { total: cnt.c, list: rows };
}

export async function yswFindJobById(id) {
  const [rows] = await yswPool.query(`${yswJobSelect} WHERE j.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

export async function yswFindSimilarJobs(category, excludeId, limit = 3) {
  const [rows] = await yswPool.query(
    `${yswJobSelect} WHERE j.category = ? AND j.id <> ? AND j.status = 1 LIMIT ${Number(limit)}`,
    [category, excludeId]
  );
  return rows;
}

export async function yswFindJobsByCompany(companyId) {
  const [rows] = await yswPool.query(
    `${yswJobSelect} WHERE j.company_id = ? AND j.status = 1 ORDER BY j.id ASC`,
    [companyId]
  );
  return rows;
}

export async function yswCreateJob(d) {
  const [res] = await yswPool.query(
    `INSERT INTO ysw_jobs (name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare,
       description, address, hr_name, hr_role, hr_active, status, date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [d.name, d.salary, d.salary_low, d.city, d.area, d.exp, d.edu, d.category, d.company_id, d.tags, d.welfare,
      d.description, d.address, d.hr_name, d.hr_role, d.hr_active, d.status, d.date, d.createdAt]
  );
  return res.insertId;
}

export async function yswUpdateJob(id, d) {
  await yswPool.query(
    `UPDATE ysw_jobs SET name = ?, salary = ?, salary_low = ?, city = ?, area = ?, exp = ?, edu = ?,
       category = ?, company_id = ?, tags = ?, welfare = ?, description = ?, address = ?,
       hr_name = ?, hr_role = ?, hr_active = ?, status = ?, date = ? WHERE id = ?`,
    [d.name, d.salary, d.salary_low, d.city, d.area, d.exp, d.edu, d.category, d.company_id, d.tags, d.welfare,
      d.description, d.address, d.hr_name, d.hr_role, d.hr_active, d.status, d.date, id]
  );
}

export async function yswDeleteJob(id) {
  await yswPool.query('DELETE FROM ysw_jobs WHERE id = ?', [id]);
}

export async function yswFindChatIdByJob(jobId) {
  const [rows] = await yswPool.query('SELECT id FROM ysw_chats WHERE job_id = ? LIMIT 1', [jobId]);
  return rows[0] ? rows[0].id : 0;
}
