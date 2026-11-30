/* ============================================================
   数据库层：SQLite 建库建表、种子数据导入
   项目：高级网页设计I 三级项目 · BOSS直聘移动端
   作者：24001010802 尹松旺
   时间：2026-11-30
   ============================================================ */
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { yswHashPassword } from './security.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
export const YSW_DB_PATH = path.join(__dirname, 'app.db');

mkdirSync(__dirname, { recursive: true });
export const yswDb = new DatabaseSync(YSW_DB_PATH);

/* ---------- 1. 建表（按依赖顺序） ---------- */
export function yswInitSchema() {
  yswDb.exec(`
    CREATE TABLE IF NOT EXISTS ysw_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      nickname TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      city TEXT DEFAULT '',
      job TEXT DEFAULT '',
      salary TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ysw_companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      logo TEXT DEFAULT '',
      industry TEXT DEFAULT '',
      scale TEXT DEFAULT '',
      stage TEXT DEFAULT '',
      city TEXT DEFAULT '',
      address TEXT DEFAULT '',
      intro TEXT DEFAULT '',
      tags TEXT DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ysw_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      salary TEXT DEFAULT '',
      salary_low INTEGER DEFAULT 0,
      city TEXT DEFAULT '',
      area TEXT DEFAULT '',
      exp TEXT DEFAULT '',
      edu TEXT DEFAULT '',
      category TEXT DEFAULT '',
      company_id INTEGER DEFAULT 0,
      tags TEXT DEFAULT '[]',
      welfare TEXT DEFAULT '[]',
      description TEXT DEFAULT '',
      address TEXT DEFAULT '',
      hr_name TEXT DEFAULT '',
      hr_role TEXT DEFAULT 'HR',
      hr_active TEXT DEFAULT '在线',
      status INTEGER NOT NULL DEFAULT 1,
      date TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ysw_chats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER DEFAULT 0,
      job_name TEXT DEFAULT '',
      salary TEXT DEFAULT '',
      name TEXT DEFAULT '',
      role TEXT DEFAULT 'HR',
      company_id INTEGER DEFAULT 0,
      company_name TEXT DEFAULT '',
      unread INTEGER DEFAULT 0,
      time TEXT DEFAULT '',
      last_msg TEXT DEFAULT '',
      messages TEXT DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ysw_resumes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      job TEXT DEFAULT '',
      time TEXT DEFAULT '',
      status TEXT DEFAULT '待查看',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ysw_daily_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL,
      chat_count INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS ysw_tokens (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS ysw_idx_jobs_company ON ysw_jobs(company_id);
    CREATE INDEX IF NOT EXISTS ysw_idx_jobs_category ON ysw_jobs(category);
    CREATE INDEX IF NOT EXISTS ysw_idx_chats_job ON ysw_chats(job_id);
  `);
}

/* ---------- 2. 读取原始 JSON 种子 ---------- */
function yswReadSeed(name) {
  const file = path.join(ROOT, 'data', `${name}.json`);
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')).data;
}

/* ---------- 3. 首次启动导入种子数据 ---------- */
export function yswSeedIfEmpty() {
  const count = yswDb.prepare('SELECT COUNT(*) AS c FROM ysw_jobs').get().c;
  if (count > 0) return false;

  const now = new Date().toISOString();
  const jobs = yswReadSeed('jobs') || [];
  const companies = yswReadSeed('companies') || [];
  const chats = yswReadSeed('chats') || [];
  const stats = yswReadSeed('stats') || {};

  // 3.1 企业
  const insCompany = yswDb.prepare(`
    INSERT INTO ysw_companies (id, name, logo, industry, scale, stage, city, address, intro, tags, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const c of companies) {
    insCompany.run(c.id, c.name, c.logo, c.industry, c.scale, c.stage, c.city,
      c.address, c.intro, JSON.stringify(c.tags || []), now);
  }

  // 3.2 职位
  const insJob = yswDb.prepare(`
    INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id,
      tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const j of jobs) {
    insJob.run(j.id, j.name, j.salary, j.salaryLow || 0, j.city, j.area, j.exp, j.edu,
      j.category, j.companyId, JSON.stringify(j.tags || []), JSON.stringify(j.welfare || []),
      j.desc, j.address, (j.hr || {}).name || '', (j.hr || {}).role || 'HR',
      (j.hr || {}).active || '在线', 1, j.date, now);
  }

  // 3.3 会话
  const insChat = yswDb.prepare(`
    INSERT INTO ysw_chats (id, job_id, job_name, salary, name, role, company_id, company_name,
      unread, time, last_msg, messages, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const c of chats) {
    insChat.run(c.id, c.jobId, c.jobName, c.salary, c.name, c.role, c.companyId, c.companyName,
      c.unread || 0, c.time, c.lastMsg, JSON.stringify(c.messages || []), now);
  }

  // 3.4 简历投递
  const insResume = yswDb.prepare(`
    INSERT INTO ysw_resumes (name, job, time, status, created_at) VALUES (?, ?, ?, ?, ?)
  `);
  for (const r of stats.latestResumes || []) {
    insResume.run(r.name, r.job, r.time, r.status, now);
  }

  // 3.5 近 7 天沟通量
  const insDaily = yswDb.prepare('INSERT INTO ysw_daily_stats (day, chat_count) VALUES (?, ?)');
  for (const d of stats.weeklyLine || []) {
    insDaily.run(d.day, d.value);
  }

  // 3.6 内置账号（密码均为 scrypt 加盐哈希）
  const insUser = yswDb.prepare(`
    INSERT INTO ysw_users (phone, password, nickname, role, city, job, salary, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insUser.run('13800000000', yswHashPassword('admin123'), '平台管理员', 'admin', '大连', '运营管理', '', now);
  insUser.run('13812340000', yswHashPassword('123456'), '杨同学', 'user', '大连', '前端开发工程师', '10-15K', now);

  console.log(`[db] 种子数据导入完成：企业 ${companies.length} 家，职位 ${jobs.length} 条，会话 ${chats.length} 条`);
  return true;
}

/** 初始化数据库（建表 + 种子） */
export function yswInitDb() {
  yswInitSchema();
  yswSeedIfEmpty();
}
