/* ============================================================
   公司数据访问层（Model）
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { yswPool } from '../config/db.mjs';

export async function yswFindCompanyById(id) {
  const [rows] = await yswPool.query('SELECT * FROM ysw_companies WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

export async function yswListCompanies({ industry = '', keyword = '', size = 10, offset = 0 }) {
  const where = [];
  const params = [];
  if (industry && industry !== '全部') { where.push('industry = ?'); params.push(industry); }
  if (keyword) {
    where.push('(name LIKE ? OR industry LIKE ? OR city LIKE ?)');
    params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [[cnt]] = await yswPool.query(`SELECT COUNT(*) AS c FROM ysw_companies ${whereSql}`, params);
  const [rows] = await yswPool.query(
    `SELECT * FROM ysw_companies ${whereSql} ORDER BY id ASC LIMIT ${Number(size)} OFFSET ${Number(offset)}`,
    params
  );
  return { total: cnt.c, list: rows };
}

export async function yswCountCompanyJobs(companyId, onlyOnline = false) {
  const sql = onlyOnline
    ? 'SELECT COUNT(*) AS c FROM ysw_jobs WHERE company_id = ? AND status = 1'
    : 'SELECT COUNT(*) AS c FROM ysw_jobs WHERE company_id = ?';
  const [[row]] = await yswPool.query(sql, [companyId]);
  return row.c;
}

export async function yswCreateCompany(d) {
  const [res] = await yswPool.query(
    `INSERT INTO ysw_companies (name, logo, industry, scale, stage, city, address, intro, tags, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [d.name, d.logo, d.industry, d.scale, d.stage, d.city, d.address, d.intro, d.tags, d.createdAt]
  );
  return res.insertId;
}

export async function yswUpdateCompany(id, d) {
  await yswPool.query(
    `UPDATE ysw_companies SET name = ?, logo = ?, industry = ?, scale = ?, stage = ?,
       city = ?, address = ?, intro = ?, tags = ? WHERE id = ?`,
    [d.name, d.logo, d.industry, d.scale, d.stage, d.city, d.address, d.intro, d.tags, id]
  );
}

export async function yswDeleteCompany(id) {
  await yswPool.query('DELETE FROM ysw_companies WHERE id = ?', [id]);
}
