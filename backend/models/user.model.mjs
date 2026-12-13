/* ============================================================
   用户与令牌数据访问层（Model）
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { yswPool } from '../config/db.mjs';

export async function yswFindUserByPhone(phone) {
  const [rows] = await yswPool.query('SELECT * FROM ysw_users WHERE phone = ? LIMIT 1', [phone]);
  return rows[0] || null;
}

export async function yswFindUserById(id) {
  const [rows] = await yswPool.query('SELECT * FROM ysw_users WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

export async function yswCreateUser({ phone, password, nickname, role = 'user', city = '', job = '', salary = '', createdAt }) {
  const [res] = await yswPool.query(
    `INSERT INTO ysw_users (phone, password, nickname, role, city, job, salary, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [phone, password, nickname, role, city, job, salary, createdAt]
  );
  return res.insertId;
}

export async function yswUpdateUser(id, { nickname, role, city, job, salary, password }) {
  if (password) {
    await yswPool.query(
      'UPDATE ysw_users SET nickname = ?, role = ?, city = ?, job = ?, salary = ?, password = ? WHERE id = ?',
      [nickname, role, city, job, salary, password, id]
    );
  } else {
    await yswPool.query(
      'UPDATE ysw_users SET nickname = ?, role = ?, city = ?, job = ?, salary = ? WHERE id = ?',
      [nickname, role, city, job, salary, id]
    );
  }
}

export async function yswUpdateUserProfile(id, { nickname, city, job, salary }) {
  await yswPool.query(
    'UPDATE ysw_users SET nickname = ?, city = ?, job = ?, salary = ? WHERE id = ?',
    [nickname, city, job, salary, id]
  );
}

export async function yswDeleteUser(id) {
  await yswPool.query('DELETE FROM ysw_users WHERE id = ?', [id]);
}

export async function yswListUsers({ keyword = '', size = 10, offset = 0 }) {
  const where = [];
  const params = [];
  if (keyword) {
    where.push('(phone LIKE ? OR nickname LIKE ? OR job LIKE ?)');
    params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [[cnt]] = await yswPool.query(`SELECT COUNT(*) AS c FROM ysw_users ${whereSql}`, params);
  const [rows] = await yswPool.query(
    `SELECT * FROM ysw_users ${whereSql} ORDER BY id ASC LIMIT ${Number(size)} OFFSET ${Number(offset)}`,
    params
  );
  return { total: cnt.c, list: rows };
}

/* ---------- 令牌 ---------- */
export async function yswInsertToken(token, userId, role, expiresAt) {
  await yswPool.query(
    'INSERT INTO ysw_tokens (token, user_id, role, expires_at) VALUES (?, ?, ?, ?)',
    [token, userId, role, expiresAt]
  );
}

export async function yswFindSessionByToken(token) {
  const [rows] = await yswPool.query(
    `SELECT u.id, u.phone, u.nickname, u.role, u.city, u.job, u.salary, t.expires_at
     FROM ysw_tokens t JOIN ysw_users u ON u.id = t.user_id WHERE t.token = ? LIMIT 1`,
    [token]
  );
  return rows[0] || null;
}

export async function yswDeleteToken(token) {
  await yswPool.query('DELETE FROM ysw_tokens WHERE token = ?', [token]);
}
