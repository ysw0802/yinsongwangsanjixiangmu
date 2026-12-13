# ysw_database.md —— 数据库建库与测试数据记录

> 姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
> 说明：本文件按执行顺序记录全部 SQL，仅凭本文件即可在新机器上完整重建数据库。
> 数据库：MySQL 8.x，库名 `recruit_db`，字符集 utf8mb4。

## 1. 建库（2026-12-10）

```sql
CREATE DATABASE IF NOT EXISTS `recruit_db`
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `recruit_db`;
```

## 2. 建表（2026-12-10）

```sql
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

CREATE INDEX ysw_idx_jobs_company ON ysw_jobs (company_id);
CREATE INDEX ysw_idx_jobs_category ON ysw_jobs (category);
CREATE INDEX ysw_idx_chats_job ON ysw_chats (job_id);
```

## 3. 测试数据（2026-12-10，每表均 ≥ 8 条）

### 3.1 ysw_companies（8 条）

```sql
INSERT INTO ysw_companies (id, name, logo, industry, scale, stage, city, address, intro, tags, created_at) VALUES
(1, '字节跳动', 'images/company1.jpg', '互联网', '10000人以上', '已上市', '北京', '海淀区中关村大街1号', '全球化科技公司，旗下拥有今日头条、抖音等产品。', '["大厂","六险一金","免费三餐"]', '2026-12-10T09:00:00.000Z'),
(2, '阿里巴巴', 'images/company2.jpg', '电子商务', '10000人以上', '已上市', '杭州', '余杭区文一西路969号', '让天下没有难做的生意，覆盖电商、云计算与本地生活。', '["大厂","股票期权","带薪年假"]', '2026-12-10T09:00:00.000Z'),
(3, '腾讯科技', 'images/company3.jpg', '互联网', '10000人以上', '已上市', '深圳', '南山区腾讯滨海大厦', '以社交与游戏为核心的互联网科技公司。', '["大厂","弹性工作","班车"]', '2026-12-10T09:00:00.000Z'),
(4, '美团', 'images/company4.jpg', '本地生活', '10000人以上', '已上市', '北京', '朝阳区望京东路6号', '零售 + 科技，连接消费者与本地商家。', '["大厂","餐补","成长快"]', '2026-12-10T09:00:00.000Z'),
(5, '京东集团', 'images/company5.jpg', '电子商务', '10000人以上', '已上市', '北京', '大兴区京东总部', '以供应链为基础的技术与服务企业。', '["大厂","五险一金","宿舍"]', '2026-12-10T09:00:00.000Z'),
(6, '百度', 'images/company6.jpg', '人工智能', '10000人以上', '已上市', '北京', '海淀区上地十街10号', '拥有强大互联网基础的领先 AI 公司。', '["大厂","技术氛围","专利奖励"]', '2026-12-10T09:00:00.000Z'),
(7, '网易', 'images/company7.jpg', '游戏', '10000人以上', '已上市', '广州', '天河区网易大厦', '游戏、音乐、教育与电商多元发展的科技公司。', '["大厂","包三餐","健身房"]', '2026-12-10T09:00:00.000Z'),
(8, '小米集团', 'images/company8.jpg', '智能硬件', '10000人以上', '已上市', '北京', '海淀区西二旗中路33号', '手机 × AIoT 双引擎驱动的智能硬件公司。', '["大厂","扁平管理","内购优惠"]', '2026-12-10T09:00:00.000Z');
```

### 3.2 ysw_jobs（9 条）

```sql
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare,
  description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES
(1, '高级前端工程师', '25-50K·15薪', 25, '北京', '海淀区', '3-5年', '本科', '技术', 1, '["Vue","React","TypeScript"]', '["六险一金","免费三餐","股票期权"]', '负责核心业务前端架构设计、性能优化与组件库建设，推动前端工程化落地。', '海淀区中关村大街1号', '李女士', '高级招聘经理', '在线', 1, '2026-12-08', '2026-12-10T09:00:00.000Z'),
(2, 'Java 后端开发工程师', '20-40K·14薪', 20, '杭州', '余杭区', '3-5年', '本科', '技术', 2, '["Java","Spring Boot","MySQL"]', '["六险一金","带薪年假","股票期权"]', '负责交易链路后端服务开发，保障高并发场景下的系统稳定性。', '余杭区文一西路969号', '王先生', '技术负责人', '在线', 1, '2026-12-07', '2026-12-10T09:00:00.000Z'),
(3, '产品经理（社交方向）', '18-30K·13薪', 18, '深圳', '南山区', '3-5年', '本科', '产品', 3, '["需求分析","数据驱动","B端"]', '["六险一金","弹性工作","班车"]', '负责社交产品的需求规划、版本迭代与数据复盘。', '南山区腾讯滨海大厦', '陈女士', '产品总监', '在线', 1, '2026-12-09', '2026-12-10T09:00:00.000Z'),
(4, 'UI 视觉设计师', '12-20K·13薪', 12, '北京', '朝阳区', '1-3年', '本科', '设计', 4, '["Figma","Sketch","插画"]', '["六险一金","餐补","下午茶"]', '负责本地生活业务的界面视觉设计与设计规范建设。', '朝阳区望京东路6号', '赵女士', '设计主管', '在线', 1, '2026-12-06', '2026-12-10T09:00:00.000Z'),
(5, '数据分析师', '15-28K·14薪', 15, '北京', '大兴区', '1-3年', '本科', '数据', 5, '["SQL","Python","Tableau"]', '["五险一金","宿舍","餐补"]', '负责供应链经营数据分析，搭建指标体系并输出决策支持。', '大兴区京东总部', '孙先生', '数据团队负责人', '在线', 1, '2026-12-05', '2026-12-10T09:00:00.000Z'),
(6, '算法工程师（NLP）', '30-60K·15薪', 30, '北京', '海淀区', '3-5年', '硕士', '技术', 6, '["PyTorch","Transformer","大模型"]', '["六险一金","专利奖励","弹性工作"]', '负责自然语言处理算法研发与大模型应用落地。', '海淀区上地十街10号', '周先生', '算法专家', '在线', 1, '2026-12-09', '2026-12-10T09:00:00.000Z'),
(7, '游戏运营专员', '10-16K·13薪', 10, '广州', '天河区', '1-3年', '本科', '运营', 7, '["活动策划","用户运营","数据分析"]', '["六险一金","包三餐","健身房"]', '负责游戏产品的活动策划、用户增长与社区运营。', '天河区网易大厦', '吴女士', '运营经理', '在线', 1, '2026-12-04', '2026-12-10T09:00:00.000Z'),
(8, '嵌入式软件工程师', '18-32K·14薪', 18, '北京', '海淀区', '3-5年', '本科', '技术', 8, '["C","RTOS","Linux"]', '["六险一金","内购优惠","扁平管理"]', '负责智能硬件嵌入式软件的设计、开发与调试。', '海淀区西二旗中路33号', '郑先生', '硬件研发负责人', '在线', 1, '2026-12-03', '2026-12-10T09:00:00.000Z'),
(9, '测试开发工程师', '15-25K·13薪', 15, '北京', '海淀区', '1-3年', '本科', '技术', 1, '["自动化测试","Python","Selenium"]', '["六险一金","免费三餐","班车"]', '负责质量保障体系建设与自动化测试平台开发。', '海淀区中关村大街1号', '冯女士', '测试负责人', '在线', 1, '2026-12-02', '2026-12-10T09:00:00.000Z');
```

### 3.3 ysw_users（8 条，密码为 scrypt 加盐哈希）

```sql
INSERT INTO ysw_users (phone, password, nickname, role, city, job, salary, created_at) VALUES
('13800000000', '9cc5cd02c5f6a70fa3204b38947702df:a0de403576967ec508c55dcf0bca610c556c2de6597c8b44c9461d76ba7f8863fd4cb381194154f446adaafa12ca94fd62e2124c3a6417d18e44e1b603afd27c', '平台管理员', 'admin', '北京', '运营管理', '', '2026-12-10T09:00:00.000Z'),
('13812340000', '34a6041ecf3c2261d65974529251a7fd:bbb7aff0a30f37e78dde4f690db9141c98a11a43d3b2270feddee4e059c5a61c52c8dcdab3c34ebec5c1194bf86e69f841fcb170430d33498106d000faaeba9a', '尹同学', 'user', '北京', '前端开发工程师', '15-25K', '2026-12-10T09:00:00.000Z'),
('13812340001', '34a6041ecf3c2261d65974529251a7fd:bbb7aff0a30f37e78dde4f690db9141c98a11a43d3b2270feddee4e059c5a61c52c8dcdab3c34ebec5c1194bf86e69f841fcb170430d33498106d000faaeba9a', '张小明', 'user', '杭州', 'Java 开发工程师', '20-30K', '2026-12-10T09:00:00.000Z'),
('13812340002', '34a6041ecf3c2261d65974529251a7fd:bbb7aff0a30f37e78dde4f690db9141c98a11a43d3b2270feddee4e059c5a61c52c8dcdab3c34ebec5c1194bf86e69f841fcb170430d33498106d000faaeba9a', '李小红', 'user', '深圳', '产品经理', '18-28K', '2026-12-10T09:00:00.000Z'),
('13812340003', '34a6041ecf3c2261d65974529251a7fd:bbb7aff0a30f37e78dde4f690db9141c98a11a43d3b2270feddee4e059c5a61c52c8dcdab3c34ebec5c1194bf86e69f841fcb170430d33498106d000faaeba9a', '王小刚', 'user', '北京', 'UI 设计师', '12-20K', '2026-12-10T09:00:00.000Z'),
('13812340004', '34a6041ecf3c2261d65974529251a7fd:bbb7aff0a30f37e78dde4f690db9141c98a11a43d3b2270feddee4e059c5a61c52c8dcdab3c34ebec5c1194bf86e69f841fcb170430d33498106d000faaeba9a', '赵小丽', 'user', '北京', '数据分析师', '15-28K', '2026-12-10T09:00:00.000Z'),
('13812340005', '34a6041ecf3c2261d65974529251a7fd:bbb7aff0a30f37e78dde4f690db9141c98a11a43d3b2270feddee4e059c5a61c52c8dcdab3c34ebec5c1194bf86e69f841fcb170430d33498106d000faaeba9a', '孙小强', 'user', '广州', '游戏运营', '10-16K', '2026-12-10T09:00:00.000Z'),
('13812340006', '34a6041ecf3c2261d65974529251a7fd:bbb7aff0a30f37e78dde4f690db9141c98a11a43d3b2270feddee4e059c5a61c52c8dcdab3c34ebec5c1194bf86e69f841fcb170430d33498106d000faaeba9a', '周小云', 'user', '北京', '算法工程师', '30-60K', '2026-12-10T09:00:00.000Z');
```

### 3.4 ysw_chats（8 条）

```sql
INSERT INTO ysw_chats (id, job_id, job_name, salary, name, role, company_id, company_name, unread, time, last_msg, messages, created_at) VALUES
(1, 1, '高级前端工程师', '25-50K·15薪', '李女士', '招聘经理', 1, '字节跳动', 2, '10:24', '你好，对你的简历很感兴趣，方便聊聊吗？', '[{"from":"hr","text":"你好，对你的简历很感兴趣，方便聊聊吗？","time":"10:24"},{"from":"me","text":"您好，方便，想了解一下团队情况。","time":"10:26"}]', '2026-12-10T09:00:00.000Z'),
(2, 2, 'Java 后端开发工程师', '20-40K·14薪', '王先生', '技术负责人', 2, '阿里巴巴', 0, '昨天', '请发送一份最新的简历，谢谢。', '[{"from":"hr","text":"请发送一份最新的简历，谢谢。","time":"昨天"}]', '2026-12-10T09:00:00.000Z'),
(3, 3, '产品经理（社交方向）', '18-30K·13薪', '陈女士', '产品总监', 3, '腾讯科技', 1, '昨天', '方便约个面试时间吗？', '[{"from":"hr","text":"方便约个面试时间吗？","time":"昨天"}]', '2026-12-10T09:00:00.000Z'),
(4, 4, 'UI 视觉设计师', '12-20K·13薪', '赵女士', '设计主管', 4, '美团', 0, '前天', '作品集已收到，整体不错。', '[{"from":"hr","text":"作品集已收到，整体不错。","time":"前天"}]', '2026-12-10T09:00:00.000Z'),
(5, 5, '数据分析师', '15-28K·14薪', '孙先生', '数据负责人', 5, '京东集团', 3, '前天', '请问你熟悉指标体系搭建吗？', '[{"from":"hr","text":"请问你熟悉指标体系搭建吗？","time":"前天"}]', '2026-12-10T09:00:00.000Z'),
(6, 6, '算法工程师（NLP）', '30-60K·15薪', '周先生', '算法专家', 6, '百度', 0, '3天前', '简历已评估，安排技术面。', '[{"from":"hr","text":"简历已评估，安排技术面。","time":"3天前"}]', '2026-12-10T09:00:00.000Z'),
(7, 7, '游戏运营专员', '10-16K·13薪', '吴女士', '运营经理', 7, '网易', 1, '3天前', '你对二次元用户运营有经验吗？', '[{"from":"hr","text":"你对二次元用户运营有经验吗？","time":"3天前"}]', '2026-12-10T09:00:00.000Z'),
(8, 8, '嵌入式软件工程师', '18-32K·14薪', '郑先生', '研发负责人', 8, '小米集团', 0, '4天前', '方便发一下项目经历吗？', '[{"from":"hr","text":"方便发一下项目经历吗？","time":"4天前"}]', '2026-12-10T09:00:00.000Z');
```

### 3.5 ysw_resumes（8 条）

```sql
INSERT INTO ysw_resumes (name, job, time, status, created_at) VALUES
('张小明', '高级前端工程师', '10分钟前', '待查看', '2026-12-10T09:00:00.000Z'),
('李小红', '产品经理（社交方向）', '30分钟前', '已查看', '2026-12-10T09:00:00.000Z'),
('王小刚', 'UI 视觉设计师', '1小时前', '已查看', '2026-12-10T09:00:00.000Z'),
('赵小丽', '数据分析师', '2小时前', '待查看', '2026-12-10T09:00:00.000Z'),
('孙小强', '游戏运营专员', '3小时前', '已查看', '2026-12-10T09:00:00.000Z'),
('周小云', '算法工程师（NLP）', '5小时前', '待查看', '2026-12-10T09:00:00.000Z'),
('吴小雅', '测试开发工程师', '昨天', '已查看', '2026-12-10T09:00:00.000Z'),
('郑小虎', '嵌入式软件工程师', '昨天', '待查看', '2026-12-10T09:00:00.000Z');
```

### 3.6 ysw_daily_stats（8 条）

```sql
INSERT INTO ysw_daily_stats (day, chat_count) VALUES
('12-03', 12), ('12-04', 18), ('12-05', 25), ('12-06', 20),
('12-07', 33), ('12-08', 28), ('12-09', 15), ('12-10', 22);
```

### 3.7 ysw_tokens（8 条测试令牌）

```sql
INSERT INTO ysw_tokens (token, user_id, role, expires_at) VALUES
('ysw_seed_token_0001', 1, 'admin', 1796885285000),
('ysw_seed_token_0002', 2, 'user', 1796885285000),
('ysw_seed_token_0003', 3, 'user', 1796885285000),
('ysw_seed_token_0004', 4, 'user', 1796885285000),
('ysw_seed_token_0005', 5, 'user', 1796885285000),
('ysw_seed_token_0006', 6, 'user', 1796885285000),
('ysw_seed_token_0007', 7, 'user', 1796885285000),
('ysw_seed_token_0008', 8, 'user', 1796885285000);
```

## 4. 变更记录（2026-12-10，简历编辑页新增字段）

```sql
ALTER TABLE ysw_resumes ADD COLUMN user_id INT DEFAULT 0;
ALTER TABLE ysw_resumes ADD COLUMN phone VARCHAR(20) DEFAULT '';
ALTER TABLE ysw_resumes ADD COLUMN email VARCHAR(80) DEFAULT '';
ALTER TABLE ysw_resumes ADD COLUMN education TEXT;
ALTER TABLE ysw_resumes ADD COLUMN experience TEXT;
ALTER TABLE ysw_resumes ADD COLUMN skills VARCHAR(300) DEFAULT '';
ALTER TABLE ysw_resumes ADD COLUMN summary TEXT;
ALTER TABLE ysw_resumes ADD COLUMN updated_at VARCHAR(40) DEFAULT '';
```

> 说明：以上为等价 SQL。服务启动时 `yswEnsureResumeColumns()` 会查询 information_schema，仅对缺失字段执行 ALTER，可重复执行。

## 5. Supabase 云端库（PostgreSQL，2026-12-13 新增）

> 项目地址：`https://lpgagfskiwuknedcadbn.supabase.co`（project-ref：`lpgagfskiwuknedcadbn`）
> 用途：GitHub Pages 静态站点没有 Node 后端，前端改为直连 Supabase REST 取数。
> 表结构与 3.1 / 3.2 / 3.4 的测试数据完全一致（企业 8 条、职位 9 条、会话 8 条），字段类型改为 PostgreSQL 的 `jsonb` / `timestamptz`。

```sql
create table if not exists public.ysw_companies (
  id bigint generated by default as identity primary key,
  name text not null,
  logo text default '',
  industry text default '',
  scale text default '',
  stage text default '',
  city text default '',
  address text default '',
  intro text default '',
  tags jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.ysw_jobs (
  id bigint generated by default as identity primary key,
  name text not null,
  salary text default '',
  salary_low integer default 0,
  city text default '',
  area text default '',
  exp text default '',
  edu text default '',
  category text default '',
  company_id bigint references public.ysw_companies(id) on delete set null,
  tags jsonb default '[]'::jsonb,
  welfare jsonb default '[]'::jsonb,
  description text default '',
  address text default '',
  hr_name text default '',
  hr_role text default 'HR',
  hr_active text default '在线',
  status integer default 1,
  date text default '',
  created_at timestamptz default now()
);

create table if not exists public.ysw_chats (
  id bigint generated by default as identity primary key,
  job_id bigint references public.ysw_jobs(id) on delete set null,
  job_name text default '',
  salary text default '',
  name text default '',
  role text default 'HR',
  company_id bigint references public.ysw_companies(id) on delete set null,
  company_name text default '',
  unread integer default 0,
  time text default '',
  last_msg text default '',
  messages jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create index if not exists ysw_idx_jobs_company on public.ysw_jobs(company_id);
create index if not exists ysw_idx_jobs_category on public.ysw_jobs(category);
create index if not exists ysw_idx_chats_job on public.ysw_chats(job_id);

-- 行级安全：开启 RLS，仅放行匿名只读，写入只能由 service_role 完成
alter table public.ysw_companies enable row level security;
alter table public.ysw_jobs enable row level security;
alter table public.ysw_chats enable row level security;

create policy "ysw_companies anon read" on public.ysw_companies
  for select to anon, authenticated using (true);
create policy "ysw_jobs anon read" on public.ysw_jobs
  for select to anon, authenticated using (true);
create policy "ysw_chats anon read" on public.ysw_chats
  for select to anon, authenticated using (true);
```

测试数据：企业 8 条、职位 9 条、会话 8 条，内容与 3.1 / 3.2 / 3.4 完全一致，仅 `tags` / `welfare` / `messages` 改为 `'[...]'::jsonb` 写法插入。

> 校验：`select count(*) from public.ysw_companies; -- 8`、`ysw_jobs -- 9`、`ysw_chats -- 8`。
