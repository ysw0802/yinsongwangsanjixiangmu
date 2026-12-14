/* ============================================================
   会话 / 简历 / 统计数据访问层（Model）
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { yswPool } from '../config/db.mjs';

// 查询全部会话（按 id 升序）
export async function yswListChats() {
  const [rows] = await yswPool.query('SELECT * FROM ysw_chats ORDER BY id ASC');
  return rows;
}

// 按 id 查单条会话
export async function yswFindChatById(id) {
  const [rows] = await yswPool.query('SELECT * FROM ysw_chats WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

/* ---------- 后台统计看板 ---------- */
async function yswCount(sql) {
  const [[row]] = await yswPool.query(sql);
  return row.c;
}

// 后台统计概览：四项计数 + 职位分类分布 + 每日沟通趋势 + 最新 5 条简历
export async function yswStatsOverview() {
  const overview = [
    { label: '在线职位', value: await yswCount('SELECT COUNT(*) AS c FROM ysw_jobs WHERE status = 1'), unit: '个', trend: '实时' },
    { label: '入驻企业', value: await yswCount('SELECT COUNT(*) AS c FROM ysw_companies'), unit: '家', trend: '实时' },
    { label: '注册用户', value: await yswCount('SELECT COUNT(*) AS c FROM ysw_users'), unit: '人', trend: '实时' },
    { label: '沟通会话', value: await yswCount('SELECT COUNT(*) AS c FROM ysw_chats'), unit: '条', trend: '实时' }
  ];
  const [categoryChart] = await yswPool.query(
    'SELECT category, COUNT(*) AS count FROM ysw_jobs WHERE status = 1 GROUP BY category ORDER BY count DESC'
  );
  const [weeklyLine] = await yswPool.query('SELECT day, chat_count AS value FROM ysw_daily_stats ORDER BY id ASC');
  const [latestResumes] = await yswPool.query('SELECT name, job, time, status FROM ysw_resumes ORDER BY id DESC LIMIT 5');
  return { overview, categoryChart, weeklyLine, latestResumes };
}
