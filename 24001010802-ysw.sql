-- 求职直聘 数据库导出
-- 作者：24001010802 尹松旺
-- 导出时间：2026-11-30T06:08:42.727Z
-- 说明：按顺序执行可重建数据库并写入测试数据（tokens 为运行时登录令牌，不导出）
PRAGMA foreign_keys = OFF;

-- ---------- 表：ysw_chats ----------
DROP TABLE IF EXISTS ysw_chats;
CREATE TABLE ysw_chats (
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

INSERT INTO ysw_chats (id, job_id, job_name, salary, name, role, company_id, company_name, unread, time, last_msg, messages, created_at) VALUES (1, 1, '高级前端工程师', '15-25K·14薪', '王女士', 'HR', 1, '蓝芯科技', 2, '10:24', '看到您的简历很匹配我们的岗位，方便聊聊吗？', '[{"from":"hr","text":"您好，我是蓝芯科技HR王女士。看到您的简历很匹配我们的高级前端工程师岗位，方便聊聊吗？","time":"09:58"},{"from":"me","text":"您好，我对这个岗位很感兴趣，可以详细聊聊。","time":"10:02"},{"from":"hr","text":"好的！我们公司在大连高新园区，主要做企业级SaaS产品，团队技术氛围很好。","time":"10:05"},{"from":"hr","text":"看到您的简历很匹配我们的岗位，方便聊聊吗？","time":"10:24"}]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_chats (id, job_id, job_name, salary, name, role, company_id, company_name, unread, time, last_msg, messages, created_at) VALUES (2, 5, '大数据开发工程师', '20-35K', '孙女士', 'HR', 5, '青云数据', 0, '昨天', '面试时间暂定本周四下午，您方便吗？', '[{"from":"hr","text":"您好，我是青云数据的HR，看到您投递了我们的大数据开发工程师岗位。","time":"14:20"},{"from":"me","text":"您好，是的，我投递了该岗位，请问接下来有什么安排？","time":"14:35"},{"from":"hr","text":"我们初步筛选后觉得您很合适，想邀请您参加一轮技术面试。","time":"16:40"},{"from":"hr","text":"面试时间暂定本周四下午，您方便吗？","time":"16:42"}]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_chats (id, job_id, job_name, salary, name, role, company_id, company_name, unread, time, last_msg, messages, created_at) VALUES (3, 2, 'Java开发工程师', '18-30K', '李先生', 'HR', 2, '橙帆网络', 1, '昨天', '简历我们已收到，会在3个工作日内给您反馈~', '[{"from":"me","text":"您好，我对贵司的Java开发工程师岗位很感兴趣，已投递简历，期待您的回复。","time":"11:10"},{"from":"hr","text":"简历我们已收到，会在3个工作日内给您反馈~","time":"15:30"}]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_chats (id, job_id, job_name, salary, name, role, company_id, company_name, unread, time, last_msg, messages, created_at) VALUES (4, 4, 'UI设计师', '10-18K', '陈先生', '设计总监', 4, '幻游互动', 0, '10-12', '期待您的加入，作品集记得发我邮箱哦。', '[{"from":"hr","text":"Hi，我是幻游互动的设计总监陈先生，很喜欢您作品集里的B端项目。","time":"10-12 09:15"},{"from":"me","text":"谢谢认可！我对游戏行业一直很有热情，希望有机会合作。","time":"10-12 09:40"},{"from":"hr","text":"期待您的加入，作品集记得发我邮箱哦。","time":"10-12 10:02"}]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_chats (id, job_id, job_name, salary, name, role, company_id, company_name, unread, time, last_msg, messages, created_at) VALUES (5, 7, '软件测试工程师', '10-16K', '吴女士', 'HR', 7, '绿洲健康', 0, '10-10', '好的，那我先帮您登记面试意向。', '[{"from":"hr","text":"您好，我们在BOSS直聘上看到您的资料，想邀请您了解绿洲健康的测试岗位。","time":"10-10 15:00"},{"from":"me","text":"您好，请问岗位是医疗信息化方向吗？","time":"10-10 15:20"},{"from":"hr","text":"是的，主要负责医院信息系统的测试，团队稳定，双休。","time":"10-10 15:25"},{"from":"me","text":"听起来不错，我考虑一下，明天回复您。","time":"10-10 15:40"},{"from":"hr","text":"好的，那我先帮您登记面试意向。","time":"10-10 16:00"}]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_chats (id, job_id, job_name, salary, name, role, company_id, company_name, unread, time, last_msg, messages, created_at) VALUES (6, 8, '新媒体运营', '8-12K', '郑女士', '运营主管', 8, '晨光教育', 0, '10-08', '也欢迎您关注我们的抖音号了解业务哦～', '[{"from":"hr","text":"您好，晨光教育招新媒体运营，主要负责短视频内容策划，有兴趣了解一下吗？","time":"10-08 10:00"},{"from":"me","text":"您好，请问团队目前的账号粉丝量级大概是多少？","time":"10-08 11:12"},{"from":"hr","text":"主账号80万粉，矩阵合计200万+，增长空间很大。","time":"10-08 11:30"},{"from":"hr","text":"也欢迎您关注我们的抖音号了解业务哦～","time":"10-08 11:31"}]', '2026-11-30T06:07:33.264Z');

-- ---------- 表：ysw_companies ----------
DROP TABLE IF EXISTS ysw_companies;
CREATE TABLE ysw_companies (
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

INSERT INTO ysw_companies (id, name, logo, industry, scale, stage, city, address, intro, tags, created_at) VALUES (1, '蓝芯科技', 'images/company1.jpg', '互联网', '1000-9999人', 'D轮及以上', '大连', '大连市高新园区腾飞软件园3号楼', '蓝芯科技成立于2016年，专注于企业级SaaS服务的研发与创新，为超过8000家企业客户提供数字化解决方案。公司核心团队来自国内外一线互联网企业，已完成多轮融资，业务保持年均50%以上的增长。', '["双休","扁平管理","技术氛围好"]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_companies (id, name, logo, industry, scale, stage, city, address, intro, tags, created_at) VALUES (2, '橙帆网络', 'images/company2.jpg', '电子商务', '500-999人', 'C轮', '北京', '北京市海淀区中关村软件园二期', '橙帆网络是国内领先的电商平台技术服务商，深耕交易系统、供应链与智能推荐领域，服务商家超过50万家。公司秉持技术驱动业务的理念，研发人员占比超过60%。', '["期权激励","技术驱动","免费三餐"]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_companies (id, name, logo, industry, scale, stage, city, address, intro, tags, created_at) VALUES (3, '金盾金融', 'images/company3.jpg', '金融', '1000-9999人', '已上市', '上海', '上海市浦东新区陆家嘴金融中心', '金盾金融是一家综合性金融服务集团，业务覆盖财富管理、消费信贷与金融科技输出，服务用户超3000万。集团高度重视合规与数据安全，连续五年获评行业最佳雇主。', '["上市公司","五星级办公","带薪年假"]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_companies (id, name, logo, industry, scale, stage, city, address, intro, tags, created_at) VALUES (4, '幻游互动', 'images/company4.jpg', '游戏', '100-499人', '不需要融资', '深圳', '深圳市南山区科技园生态园9栋', '幻游互动专注于精品移动游戏研发与发行，旗下多款二次元产品位居畅销榜前列。团队崇尚创作自由与扁平文化，核心成员均拥有十年以上游戏行业经验。', '["自研自发","扁平管理","游戏福利"]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_companies (id, name, logo, industry, scale, stage, city, address, intro, tags, created_at) VALUES (5, '青云数据', 'images/company5.jpg', '数据服务', '500-999人', 'B轮', '杭州', '杭州市西湖区云栖小镇3号楼', '青云数据致力于打造行业领先的数据智能平台，为政企客户提供数据中台、实时计算与AI应用解决方案，已服务金融、政务、零售等行业200余家头部客户。', '["大牛云集","技术前沿","免费班车"]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_companies (id, name, logo, industry, scale, stage, city, address, intro, tags, created_at) VALUES (6, '星链物流', 'images/company6.jpg', '物流', '10000人以上', '已上市', '广州', '广州市天河区智慧城万科云3期', '星链物流是亚洲规模领先的智慧物流企业，运营覆盖全国的仓储运输网络，日均处理包裹量超千万。公司持续加码自动化与无人化技术投入，引领行业数字化升级。', '["平台大","晋升清晰","年度旅游"]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_companies (id, name, logo, industry, scale, stage, city, address, intro, tags, created_at) VALUES (7, '绿洲健康', 'images/company7.jpg', '医疗健康', '100-499人', 'A轮', '成都', '成都市武侯区天府三街新希望大厦', '绿洲健康聚焦互联网医疗与慢病管理服务，构建线上问诊、健康管理与药品配送一体化平台，累计服务患者超500万人，是西南地区增长最快的数字医疗企业之一。', '["成长型团队","双休","期权激励"]', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_companies (id, name, logo, industry, scale, stage, city, address, intro, tags, created_at) VALUES (8, '晨光教育', 'images/company8.jpg', '教育培训', '500-999人', 'D轮及以上', '武汉', '武汉市洪山区光谷软件园E城', '晨光教育专注青少年素质教育与职业教育双赛道，在线课程覆盖全国300余个城市。公司以内容与科技双轮驱动，教研团队硕士占比超过70%。', '["寒暑假福利","教研氛围","节日关怀"]', '2026-11-30T06:07:33.264Z');

-- ---------- 表：ysw_daily_stats ----------
DROP TABLE IF EXISTS ysw_daily_stats;
CREATE TABLE ysw_daily_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL,
      chat_count INTEGER DEFAULT 0
    );

INSERT INTO ysw_daily_stats (id, day, chat_count) VALUES (1, '周一', 120);
INSERT INTO ysw_daily_stats (id, day, chat_count) VALUES (2, '周二', 148);
INSERT INTO ysw_daily_stats (id, day, chat_count) VALUES (3, '周三', 165);
INSERT INTO ysw_daily_stats (id, day, chat_count) VALUES (4, '周四', 210);
INSERT INTO ysw_daily_stats (id, day, chat_count) VALUES (5, '周五', 189);
INSERT INTO ysw_daily_stats (id, day, chat_count) VALUES (6, '周六', 95);
INSERT INTO ysw_daily_stats (id, day, chat_count) VALUES (7, '周日', 78);

-- ---------- 表：ysw_jobs ----------
DROP TABLE IF EXISTS ysw_jobs;
CREATE TABLE ysw_jobs (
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

INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (1, '高级前端工程师', '15-25K·14薪', 15, '大连', '高新园区', '3-5年', '本科', '技术', 1, '["JavaScript","Vue3","小程序","性能优化"]', '["五险一金","年终奖","弹性工作","免费班车"]', '负责公司核心SaaS产品的前端架构设计与开发，参与组件库建设与工程化体系优化；与产品、设计团队协作，高质量还原交互稿；持续优化页面性能与用户体验，保障产品在多端稳定运行。', '大连市高新园区腾飞软件园3号楼', '王女士', 'HR', '在线', 1, '2026-10-12', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (2, 'Java开发工程师', '18-30K', 18, '北京', '海淀区', '3-5年', '本科', '技术', 2, '["Java","SpringCloud","MySQL","Redis"]', '["五险一金","股票期权","年度体检","下午茶"]', '负责电商平台交易链路的服务端设计与开发，参与高并发场景的架构升级；编写高质量、可维护的代码，输出技术方案与文档；配合运维完成线上问题的定位与治理。', '北京市海淀区中关村软件园二期', '李先生', 'HR', '在线', 1, '2026-10-13', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (3, '数据分析师', '12-20K', 12, '上海', '浦东新区', '1-3年', '本科', '技术', 3, '["SQL","Python","Tableau","用户增长"]', '["五险一金","带薪年假","节日福利"]', '负责金融业务线的经营分析体系建设，搭建核心指标看板；基于用户行为数据开展专题分析，为业务决策提供数据支持；推动数据产品的落地与迭代。', '上海市浦东新区陆家嘴金融中心', '赵女士', 'HRBP', '刚刚活跃', 1, '2026-10-11', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (4, 'UI设计师', '10-18K', 10, '深圳', '南山区', '1-3年', '大专', '设计', 4, '["Figma","视觉设计","B端","动效"]', '["五险一金","弹性打卡","游戏周边","项目奖金"]', '负责游戏产品界面视觉设计，输出高质量UI与图标资源；参与设计规范的制定与维护，保证多项目视觉一致性；与开发紧密配合，跟进设计还原度。', '深圳市南山区科技园生态园9栋', '陈先生', '设计总监', '在线', 1, '2026-10-10', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (5, '大数据开发工程师', '20-35K', 20, '杭州', '西湖区', '3-5年', '本科', '技术', 5, '["Flink","Hive","Spark","数据仓库"]', '["五险一金","年终奖丰厚","免费三餐","班车"]', '负责实时计算平台的开发与维护，支撑日均TB级数据处理；参与数据仓库分层设计与模型建设；优化任务性能，保障数据链路稳定性与时效性。', '杭州市西湖区云栖小镇3号楼', '孙女士', 'HR', '在线', 1, '2026-10-13', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (6, '产品经理', '15-25K', 15, '广州', '天河区', '3-5年', '本科', '产品', 6, '["B端产品","需求分析","供应链","PRD"]', '["五险一金","补充医疗","年度调薪","团建基金"]', '负责智慧物流平台的产品规划与需求管理，输出高质量PRD与原型；协调研发、测试、运营资源，推动版本按期高质量交付；基于数据分析持续优化产品核心指标。', '广州市天河区智慧城万科云3期', '周先生', '招聘经理', '刚刚活跃', 1, '2026-10-09', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (7, '软件测试工程师', '10-16K', 10, '成都', '武侯区', '1-3年', '本科', '技术', 7, '["自动化测试","Selenium","接口测试","JMeter"]', '["五险一金","带薪病假","健身房"]', '负责医疗信息化产品的功能与接口测试，编写测试计划与用例；建设自动化回归测试体系，提升版本交付效率；跟踪线上问题，推动质量流程改进。', '成都市武侯区天府三街新希望大厦', '吴女士', 'HR', '在线', 1, '2026-10-08', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (8, '新媒体运营', '8-12K', 8, '武汉', '光谷', '经验不限', '大专', '运营', 8, '["短视频","内容策划","社群运营","数据分析"]', '["五险一金","绩效奖金","寒暑假福利"]', '负责教育品牌短视频账号的内容策划与运营，参与选题、脚本与发布；运营用户社群，策划涨粉活动，提升粉丝活跃与转化；定期复盘数据，迭代内容策略。', '武汉市洪山区光谷软件园E城', '郑女士', '运营主管', '在线', 1, '2026-10-07', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (9, '前端开发实习生', '150-200元/天', 3, '大连', '高新园区', '应届生', '本科', '技术', 1, '["HTML5","CSS3","JavaScript"]', '["导师带教","转正机会","免费班车"]', '参与公司产品Web端的页面开发与维护，完成静态页面还原与交互实现；配合团队完成组件开发与技术文档整理。表现优秀者可转正。', '大连市高新园区腾飞软件园3号楼', '王女士', 'HR', '在线', 1, '2026-10-14', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (10, '算法工程师（推荐方向）', '25-40K', 25, '北京', '海淀区', '3-5年', '硕士', '技术', 2, '["机器学习","深度学习","推荐系统","PyTorch"]', '["五险一金","股票期权","顶配电脑","学术支持"]', '负责电商推荐算法的设计与优化，提升点击率与转化率等核心指标；跟进业界前沿技术，推动模型迭代上线；与工程团队协作完成算法服务的工程化落地。', '北京市海淀区中关村软件园二期', '李先生', 'HR', '在线', 1, '2026-10-14', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (11, '人事专员', '7-10K', 7, '上海', '浦东新区', '1-3年', '本科', '职能', 3, '["招聘","员工关系","社保公积金"]', '["五险一金","带薪年假","节日福利"]', '负责技术岗位的招聘执行，包括简历筛选、面试协调与offer沟通；办理员工入转调离手续，维护人事档案与社保公积金；组织员工活动，营造良好团队氛围。', '上海市浦东新区陆家嘴金融中心', '赵女士', 'HRBP', '刚刚活跃', 1, '2026-10-06', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (12, '游戏原画师', '12-22K', 12, '深圳', '南山区', '1-3年', '不限', '设计', 4, '["原画","角色设计","PS","二次元"]', '["五险一金","项目奖金","游戏周边","画材补贴"]', '负责游戏角色与场景的概念设计，输出高质量原画作品；参与美术风格的探索与统一，配合3D团队完成资源落地；关注行业美术趋势，持续输出创意。', '深圳市南山区科技园生态园9栋', '陈先生', '设计总监', '在线', 1, '2026-10-05', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (13, '行业研究员（金融）', '13-20K', 13, '杭州', '西湖区', '1-3年', '硕士', '产品', 5, '["行业研究","数据建模","报告撰写"]', '["五险一金","年终奖丰厚","免费三餐"]', '负责数据服务行业的研究与分析，输出深度行业报告；构建行业数据模型，跟踪关键企业经营指标；为产品与市场团队提供研究支持。', '杭州市西湖区云栖小镇3号楼', '孙女士', 'HR', '在线', 1, '2026-10-04', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_jobs (id, name, salary, salary_low, city, area, exp, edu, category, company_id, tags, welfare, description, address, hr_name, hr_role, hr_active, status, date, created_at) VALUES (14, '大客户销售代表', '9-18K·13薪', 9, '广州', '天河区', '1-3年', '大专', '销售', 6, '["大客户","B2B销售","方案讲解"]', '["五险一金","高提成","年度旅游"]', '负责区域内物流企业大客户的开发与维护，完成销售目标；挖掘客户需求，提供智慧物流解决方案；维护客户关系，推动续约与增购。', '广州市天河区智慧城万科云3期', '周先生', '招聘经理', '刚刚活跃', 1, '2026-10-03', '2026-11-30T06:07:33.264Z');

-- ---------- 表：ysw_resumes ----------
DROP TABLE IF EXISTS ysw_resumes;
CREATE TABLE ysw_resumes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      job TEXT DEFAULT '',
      time TEXT DEFAULT '',
      status TEXT DEFAULT '待查看',
      created_at TEXT NOT NULL
    );

INSERT INTO ysw_resumes (id, name, job, time, status, created_at) VALUES (1, '杨同学', '前端开发实习生', '2026-10-15 09:42', '待查看', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_resumes (id, name, job, time, status, created_at) VALUES (2, '刘同学', 'Java开发工程师', '2026-10-14 20:15', '已查看', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_resumes (id, name, job, time, status, created_at) VALUES (3, '张同学', 'UI设计师', '2026-10-14 16:08', '待查看', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_resumes (id, name, job, time, status, created_at) VALUES (4, '陈同学', '数据分析师', '2026-10-13 11:30', '已沟通', '2026-11-30T06:07:33.264Z');

-- ---------- 表：ysw_users ----------
DROP TABLE IF EXISTS ysw_users;
CREATE TABLE ysw_users (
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

INSERT INTO ysw_users (id, phone, password, nickname, role, city, job, salary, created_at) VALUES (1, '13800000000', '00ac5b47b7ddf65eb80235e4d41cfa36:059d9142bf2ddaf02310e1d9b386e36c966856c554c549a4475643896a39c0290e4d78393efaa9b4029fe7a6671c1662c57c4141725f23afa27e2a9518890684', '平台管理员', 'admin', '大连', '运营管理', '', '2026-11-30T06:07:33.264Z');
INSERT INTO ysw_users (id, phone, password, nickname, role, city, job, salary, created_at) VALUES (2, '13812340000', '92eaee1a9254c7964f7558adefb3584a:f4270d70e97c8463008f732d04971198c03d56b4d3e3b309f618aa0137a0efff8bf74064b81a81da9ab491337b6e75f56a8279804e00be934c6b7f69c396352e', '杨同学', 'user', '大连', '前端开发工程师', '10-15K', '2026-11-30T06:07:33.264Z');

