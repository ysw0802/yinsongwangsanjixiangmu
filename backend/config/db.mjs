/* ============================================================
   数据库配置：MySQL 连接池 + 建库建表 + 测试数据种子
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { yswHashPassword } from './security.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const yswDbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'recruit_db',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  dateStrings: true,
  multipleStatements: true
};

export let yswPool = null;

/* ---------- 1. 建库 + 连接池 ---------- */
async function yswEnsureDatabase() {
  const conn = await mysql.createConnection({
    host: yswDbConfig.host,
    port: yswDbConfig.port,
    user: yswDbConfig.user,
    password: yswDbConfig.password,
    multipleStatements: true
  });
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${yswDbConfig.database}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci`
  );
  await conn.end();
}

/* ---------- 2. 建表 ---------- */
async function yswCreateTables() {
  await yswPool.query(`
    CREATE TABLE IF NOT EXISTS ysw_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      phone VARCHAR(20) NOT NULL UNIQUE,
      password VARCHAR(200) NOT NULL,
      nickname VARCHAR(50) NOT NULL,
      role VARCHAR(10) NOT NULL DEFAULT 'user',
      city VARCHAR(50) DEFAULT '',
      job VARCHAR(80) DEFAULT '',
      salary VARCHAR(40) DEFAULT '',
      created_at VARCHAR(40) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS ysw_companies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      logo VARCHAR(255) DEFAULT '',
      industry VARCHAR(40) DEFAULT '',
      scale VARCHAR(40) DEFAULT '',
      stage VARCHAR(40) DEFAULT '',
      city VARCHAR(40) DEFAULT '',
      address VARCHAR(255) DEFAULT '',
      intro TEXT,
      tags VARCHAR(500) DEFAULT '[]',
      created_at VARCHAR(40) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS ysw_jobs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      salary VARCHAR(50) DEFAULT '',
      salary_low INT DEFAULT 0,
      city VARCHAR(40) DEFAULT '',
      area VARCHAR(40) DEFAULT '',
      exp VARCHAR(30) DEFAULT '',
      edu VARCHAR(30) DEFAULT '',
      category VARCHAR(40) DEFAULT '',
      company_id INT DEFAULT 0,
      tags VARCHAR(500) DEFAULT '[]',
      welfare VARCHAR(500) DEFAULT '[]',
      description TEXT,
      address VARCHAR(255) DEFAULT '',
      hr_name VARCHAR(40) DEFAULT '',
      hr_role VARCHAR(30) DEFAULT 'HR',
      hr_active VARCHAR(20) DEFAULT '在线',
      status INT NOT NULL DEFAULT 1,
      date VARCHAR(20) DEFAULT '',
      created_at VARCHAR(40) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS ysw_chats (
      id INT AUTO_INCREMENT PRIMARY KEY,
      job_id INT DEFAULT 0,
      job_name VARCHAR(120) DEFAULT '',
      salary VARCHAR(50) DEFAULT '',
      name VARCHAR(40) DEFAULT '',
      role VARCHAR(30) DEFAULT 'HR',
      company_id INT DEFAULT 0,
      company_name VARCHAR(120) DEFAULT '',
      unread INT DEFAULT 0,
      time VARCHAR(40) DEFAULT '',
      last_msg VARCHAR(255) DEFAULT '',
      messages TEXT,
      created_at VARCHAR(40) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS ysw_resumes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(40) NOT NULL,
      job VARCHAR(120) DEFAULT '',
      time VARCHAR(40) DEFAULT '',
      status VARCHAR(30) DEFAULT '待查看',
      created_at VARCHAR(40) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS ysw_daily_stats (
      id INT AUTO_INCREMENT PRIMARY KEY,
      day VARCHAR(20) NOT NULL,
      chat_count INT DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS ysw_tokens (
      token VARCHAR(80) PRIMARY KEY,
      user_id INT NOT NULL,
      role VARCHAR(10) NOT NULL,
      expires_at BIGINT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

  `);

  await yswEnsureIndex('ysw_jobs', 'ysw_idx_jobs_company', 'company_id');
  await yswEnsureIndex('ysw_jobs', 'ysw_idx_jobs_category', 'category');
  await yswEnsureIndex('ysw_chats', 'ysw_idx_chats_job', 'job_id');
  await yswEnsureResumeColumns();
}

/* 简历表扩展字段（幂等：仅缺失时添加） */
async function yswEnsureResumeColumns() {
  const cols = [
    ['user_id', 'INT DEFAULT 0'],
    ['phone', "VARCHAR(20) DEFAULT ''"],
    ['email', "VARCHAR(80) DEFAULT ''"],
    ['education', 'TEXT'],
    ['experience', 'TEXT'],
    ['skills', "VARCHAR(300) DEFAULT ''"],
    ['summary', 'TEXT'],
    ['updated_at', "VARCHAR(40) DEFAULT ''"]
  ];
  for (const [name, type] of cols) {
    const [[row]] = await yswPool.query(
      'SELECT COUNT(*) AS c FROM information_schema.columns WHERE table_schema = ? AND table_name = ? AND column_name = ?',
      [yswDbConfig.database, 'ysw_resumes', name]
    );
    if (row.c === 0) {
      await yswPool.query(`ALTER TABLE ysw_resumes ADD COLUMN ${name} ${type}`);
    }
  }
}

async function yswEnsureIndex(table, name, column) {
  const [[row]] = await yswPool.query(
    'SELECT COUNT(*) AS c FROM information_schema.statistics WHERE table_schema = ? AND table_name = ? AND index_name = ?',
    [yswDbConfig.database, table, name]
  );
  if (row.c === 0) {
    await yswPool.query(`CREATE INDEX ${name} ON ${table} (${column})`);
  }
}

/* ---------- 3. 种子数据（每表 >= 8 条） ---------- */
async function yswSeedIfEmpty() {
  const [[row]] = await yswPool.query('SELECT COUNT(*) AS c FROM ysw_jobs');
  if (row.c > 0) return false;

  const now = '2026-12-10T09:00:00.000Z';

  const companies = [
    [1, '字节跳动', 'images/company1.jpg', '互联网', '10000人以上', '已上市', '北京', '海淀区中关村大街1号', '全球化科技公司，旗下拥有今日头条、抖音等产品。', '["大厂","六险一金","免费三餐"]'],
    [2, '阿里巴巴', 'images/company2.jpg', '电子商务', '10000人以上', '已上市', '杭州', '余杭区文一西路969号', '让天下没有难做的生意，覆盖电商、云计算与本地生活。', '["大厂","股票期权","带薪年假"]'],
    [3, '腾讯科技', 'images/company3.jpg', '互联网', '10000人以上', '已上市', '深圳', '南山区腾讯滨海大厦', '以社交与游戏为核心的互联网科技公司。', '["大厂","弹性工作","班车"]'],
    [4, '美团', 'images/company4.jpg', '本地生活', '10000人以上', '已上市', '北京', '朝阳区望京东路6号', '零售 + 科技，连接消费者与本地商家。', '["大厂","餐补","成长快"]'],
    [5, '京东集团', 'images/company5.jpg', '电子商务', '10000人以上', '已上市', '北京', '大兴区京东总部', '以供应链为基础的技术与服务企业。', '["大厂","五险一金","宿舍"]'],
    [6, '百度', 'images/company6.jpg', '人工智能', '10000人以上', '已上市', '北京', '海淀区上地十街10号', '拥有强大互联网基础的领先 AI 公司。', '["大厂","技术氛围","专利奖励"]'],
    [7, '网易', 'images/company7.jpg', '游戏', '10000人以上', '已上市', '广州', '天河区网易大厦', '游戏、音乐、教育与电商多元发展的科技公司。', '["大厂","包三餐","健身房"]'],
    [8, '小米集团', 'images/company8.jpg', '智能硬件', '10000人以上', '已上市', '北京', '海淀区西二旗中路33号', '手机 × AIoT 双引擎驱动的智能硬件公司。', '["大厂","扁平管理","内购优惠"]']
  ];
  for (const c of companies) {
    await yswPool.query(
      `INSERT INTO ysw_companies (id, name, logo, industry, scale, stage, city, address, intro, tags, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [...c, now]
    );
  }

  const jobs = [
    [1, '高级前端工程师', '25-50K·15薪', 25, '北京', '海淀区', '3-5年', '本科', '技术', 1, '["Vue","React","TypeScript"]', '["六险一金","免费三餐","股票期权"]', '负责核心业务前端架构设计、性能优化与组件库建设，推动前端工程化落地。', '海淀区中关村大街1号', '李女士', '高级招聘经理', '在线', 1, '2026-12-08'],
    [2, 'Java 后端开发工程师', '20-40K·14薪', 20, '杭州', '余杭区', '3-5年', '本科', '技术', 2, '["Java","Spring Boot","MySQL"]', '["六险一金","带薪年假","股票期权"]', '负责交易链路后端服务开发，保障高并发场景下的系统稳定性。', '余杭区文一西路969号', '王先生', '技术负责人', '在线', 1, '2026-12-07'],
    [3, '产品经理（社交方向）', '18-30K·13薪', 18, '深圳', '南山区', '3-5年', '本科', '产品', 3, '["需求分析","数据驱动","B端"]', '["六险一金","弹性工作","班车"]', '负责社交产品的需求规划、版本迭代与数据复盘。', '南山区腾讯滨海大厦', '陈女士', '产品总监', '在线', 1, '2026-12-09'],
    [4, 'UI 视觉设计师', '12-20K·13薪', 12, '北京', '朝阳区', '1-3年', '本科', '设计', 4, '["Figma","Sketch","插画"]', '["六险一金","餐补","下午茶"]', '负责本地生活业务的界面视觉设计与设计规范建设。', '朝阳区望京东路6号', '赵女士', '设计主管', '在线', 1, '2026-12-06'],
    [5, '数据分析师', '15-28K·14薪', 15, '北京', '大兴区', '1-3年', '本科', '数据', 5, '["SQL","Python","Tableau"]', '["五险一金","宿舍","餐补"]', '负责供应链经营数据分析，搭建指标体系并输出决策支持。', '大兴区京东总部', '孙先生', '数据团队负责人', '在线', 1, '2026-12-05'],
    [6, '算法工程师（NLP）', '30-60K·15薪', 30, '北京', '海淀区', '3-5年', '硕士', '技术', 6, '["PyTorch","Transformer","大模型"]', '["六险一金","专利奖励","弹性工作"]', '负责自然语言处理算法研发与大模型应用落地。', '海淀区上地十街10号', '周先生', '算法专家', '在线', 1, '2026-12-09'],
    [7, '游戏运营专员', '10-16K·13薪', 10, '广州', '天河区', '1-3年', '本科', '运营', 7, '["活动策划","用户运营","数据分析"]', '["六险一金","包三餐","健身房"]', '负责游戏产品的活动策划、用户增长与社区运营。', '天河区网易大厦', '吴女士', '运营经理', '在线', 1, '2026-12-04'],
    [8, '嵌入式软件工程师', '18-32K·14薪', 18, '北京', '海淀区', '3-5年', '本科', '技术', 8, '["C","RTOS","Linux"]', '["六险一金","内购优惠","扁平管理"]', '负责智能硬件嵌入式软件的设计、开发与调试。', '海淀区西二旗中路33号', '郑先生', '硬件研发负责人', '在线', 1, '2026-12-03'],
    [9, '测试开发工程师', '15-25K·13薪', 15, '北京', '海淀区', '1-3年', '本科', '技术', 1, '["自动化测试","Python","Selenium"]', '["六险一金","免费三餐","班车"]', '负责质量保障体系建设与自动化测试平台开发。', '海淀区中关村大街1号', '冯女士', '测试负责人', '在线', 1, '2026-12-02']
  ];
  for (const j of jobs) {
    await yswPool.query(
      `INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare,
        description, address, hr_name, hr_role, hr_active, status, date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [...j, now]
    );
  }

  const users = [
    ['13800000000', yswHashPassword('admin123'), '平台管理员', 'admin', '北京', '运营管理', '', now],
    ['13812340000', yswHashPassword('123456'), '尹同学', 'user', '北京', '前端开发工程师', '15-25K', now],
    ['13812340001', yswHashPassword('123456'), '张小明', 'user', '杭州', 'Java 开发工程师', '20-30K', now],
    ['13812340002', yswHashPassword('123456'), '李小红', 'user', '深圳', '产品经理', '18-28K', now],
    ['13812340003', yswHashPassword('123456'), '王小刚', 'user', '北京', 'UI 设计师', '12-20K', now],
    ['13812340004', yswHashPassword('123456'), '赵小丽', 'user', '北京', '数据分析师', '15-28K', now],
    ['13812340005', yswHashPassword('123456'), '孙小强', 'user', '广州', '游戏运营', '10-16K', now],
    ['13812340006', yswHashPassword('123456'), '周小云', 'user', '北京', '算法工程师', '30-60K', now]
  ];
  for (const u of users) {
    await yswPool.query(
      `INSERT INTO ysw_users (phone, password, nickname, role, city, job, salary, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, u
    );
  }

  const chats = [
    [1, 1, '高级前端工程师', '25-50K·15薪', '李女士', '招聘经理', 1, '字节跳动', 2, '10:24', '你好，对你的简历很感兴趣，方便聊聊吗？', '[{"from":"hr","text":"你好，对你的简历很感兴趣，方便聊聊吗？","time":"10:24"},{"from":"me","text":"您好，方便，想了解一下团队情况。","time":"10:26"}]'],
    [2, 2, 'Java 后端开发工程师', '20-40K·14薪', '王先生', '技术负责人', 2, '阿里巴巴', 0, '昨天', '请发送一份最新的简历，谢谢。', '[{"from":"hr","text":"请发送一份最新的简历，谢谢。","time":"昨天"}]'],
    [3, 3, '产品经理（社交方向）', '18-30K·13薪', '陈女士', '产品总监', 3, '腾讯科技', 1, '昨天', '方便约个面试时间吗？', '[{"from":"hr","text":"方便约个面试时间吗？","time":"昨天"}]'],
    [4, 4, 'UI 视觉设计师', '12-20K·13薪', '赵女士', '设计主管', 4, '美团', 0, '前天', '作品集已收到，整体不错。', '[{"from":"hr","text":"作品集已收到，整体不错。","time":"前天"}]'],
    [5, 5, '数据分析师', '15-28K·14薪', '孙先生', '数据负责人', 5, '京东集团', 3, '前天', '请问你熟悉指标体系搭建吗？', '[{"from":"hr","text":"请问你熟悉指标体系搭建吗？","time":"前天"}]'],
    [6, 6, '算法工程师（NLP）', '30-60K·15薪', '周先生', '算法专家', 6, '百度', 0, '3天前', '简历已评估，安排技术面。', '[{"from":"hr","text":"简历已评估，安排技术面。","time":"3天前"}]'],
    [7, 7, '游戏运营专员', '10-16K·13薪', '吴女士', '运营经理', 7, '网易', 1, '3天前', '你对二次元用户运营有经验吗？', '[{"from":"hr","text":"你对二次元用户运营有经验吗？","time":"3天前"}]'],
    [8, 8, '嵌入式软件工程师', '18-32K·14薪', '郑先生', '研发负责人', 8, '小米集团', 0, '4天前', '方便发一下项目经历吗？', '[{"from":"hr","text":"方便发一下项目经历吗？","time":"4天前"}]']
  ];
  for (const c of chats) {
    await yswPool.query(
      `INSERT INTO ysw_chats (id, job_id, job_name, salary, name, role, company_id, company_name, unread, time, last_msg, messages, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [...c, now]
    );
  }

  const resumes = [
    ['张小明', '高级前端工程师', '10分钟前', '待查看'],
    ['李小红', '产品经理（社交方向）', '30分钟前', '已查看'],
    ['王小刚', 'UI 视觉设计师', '1小时前', '已查看'],
    ['赵小丽', '数据分析师', '2小时前', '待查看'],
    ['孙小强', '游戏运营专员', '3小时前', '已查看'],
    ['周小云', '算法工程师（NLP）', '5小时前', '待查看'],
    ['吴小雅', '测试开发工程师', '昨天', '已查看'],
    ['郑小虎', '嵌入式软件工程师', '昨天', '待查看']
  ];
  for (const r of resumes) {
    await yswPool.query(
      `INSERT INTO ysw_resumes (name, job, time, status, created_at) VALUES (?, ?, ?, ?, ?)`, [...r, now]
    );
  }

  const days = [['12-03', 12], ['12-04', 18], ['12-05', 25], ['12-06', 20], ['12-07', 33], ['12-08', 28], ['12-09', 15], ['12-10', 22]];
  for (const d of days) {
    await yswPool.query('INSERT INTO ysw_daily_stats (day, chat_count) VALUES (?, ?)', d);
  }

  const future = Date.now() + 7 * 24 * 60 * 60 * 1000;
  for (let i = 1; i <= 8; i++) {
    await yswPool.query(
      'INSERT INTO ysw_tokens (token, user_id, role, expires_at) VALUES (?, ?, ?, ?)',
      [`ysw_seed_token_000${i}`, i, i === 1 ? 'admin' : 'user', future]
    );
  }

  console.log('[db] 种子数据导入完成：企业 8 家、职位 9 条、用户 8 个、会话 8 条、简历 8 条、统计 8 条、令牌 8 个');
  return true;
}

/* ---------- 4. 初始化入口 ---------- */
export async function yswInitDatabase({ seed = true } = {}) {
  await yswEnsureDatabase();
  yswPool = mysql.createPool(yswDbConfig);
  await yswCreateTables();
  if (seed) await yswSeedIfEmpty();
  return yswPool;
}
