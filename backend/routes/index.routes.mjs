/* ============================================================
   路由定义（RESTful，统一 /api 前缀）
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { Router } from 'express';
import { yswRequireAdmin, yswRequireLogin } from '../controllers/common.mjs';
import { yswRegister, yswLogin, yswLogout, yswGetProfile, yswUpdateProfile } from '../controllers/auth.controller.mjs';
import { yswListJobs, yswSearchJobs, yswJobDetail } from '../controllers/job.controller.mjs';
import { yswCompanyList, yswCompanyDetail } from '../controllers/company.controller.mjs';
import { yswChatList, yswChatDetail } from '../controllers/chat.controller.mjs';
import { yswAiChat } from '../controllers/ai.controller.mjs';
import { yswGetResume, yswSaveResume } from '../controllers/resume.controller.mjs';
import {
  yswAdminStats, yswAdminJobList, yswAdminJobCreate, yswAdminJobUpdate, yswAdminJobDelete,
  yswAdminCompanyList, yswAdminCompanyCreate, yswAdminCompanyUpdate, yswAdminCompanyDelete,
  yswAdminUserList, yswAdminUserCreate, yswAdminUserUpdate, yswAdminUserDelete,
  yswAdminResumeList, yswAdminResumeDetail, yswAdminResumeStatus, yswAdminResumeDelete
} from '../controllers/admin.controller.mjs';

const yswRouter = Router();

/* ---------- 认证 ---------- */
// 注册：校验手机号/密码/昵称并查重，创建普通用户后直接签发 token
yswRouter.post('/auth/register', yswRegister);
// 登录：校验密码并签发 7 天 token；expectRole=admin 时仅管理员账号可通过
yswRouter.post('/auth/login', yswLogin);
// 退出登录：删除请求头中的 Bearer token（无需登录也可调用）
yswRouter.post('/auth/logout', yswLogout);
// 当前登录用户资料（需登录，未登录返回 401）
yswRouter.get('/user/profile', yswGetProfile);
// 更新当前登录用户资料（需登录）：昵称/城市/期望职位/期望薪资
yswRouter.put('/user/profile', yswUpdateProfile);

/* ---------- 前台公开 ---------- */
// 职位列表分页（公开）：page/size/keyword/category/companyId/sort
yswRouter.get('/jobs/list', yswListJobs);
// 职位搜索分页（公开）：kw + category，回显 keyword
yswRouter.get('/jobs/search', yswSearchJobs);
// 职位详情（公开）：返回职位、所属公司、相似职位、关联会话 id；id 不存在返回 404
yswRouter.get('/jobs/detail', yswJobDetail);
// 公司列表分页（公开）：industry/keyword，逐条统计在招职位数
yswRouter.get('/companies/list', yswCompanyList);
// 公司详情（公开）：返回公司信息 + 在招职位列表；id 不存在返回 404
yswRouter.get('/companies/detail', yswCompanyDetail);
// 会话列表（公开）：返回全部会话及最后一条消息
yswRouter.get('/chats/list', yswChatList);
// 会话详情（公开）：id 不存在返回 404
yswRouter.get('/chats/detail', yswChatDetail);
// AI 求职助手对话（公开）：body.message + body.scene，未配置密钥时返回本地演示回复
yswRouter.post('/ai/chat', yswAiChat);

/* ---------- 简历（需登录） ---------- */
// 我的简历（需登录）：未填写时返回 data=null
yswRouter.get('/resume/detail', yswRequireLogin, yswGetResume);
// 保存简历（需登录）：有记录则更新、无则新建，校验失败返回 4011~4013
yswRouter.put('/resume/save', yswRequireLogin, yswSaveResume);

/* ---------- 后台管理（管理员鉴权） ---------- */
// 后台-统计概览（管理员）：数量指标 + 职位分类 + 近期沟通趋势 + 最新简历
yswRouter.get('/admin/stats/overview', yswRequireAdmin, yswAdminStats);
// 后台-职位列表（管理员）：含下线职位，支持 keyword 分页
yswRouter.get('/admin/jobs', yswRequireAdmin, yswAdminJobList);
// 后台-新增职位（管理员）：名称/薪资/城市缺失返回 4008
yswRouter.post('/admin/jobs', yswRequireAdmin, yswAdminJobCreate);
// 后台-更新职位（管理员）：:id 不存在返回 404，字段缺失返回 4008
yswRouter.put('/admin/jobs/:id', yswRequireAdmin, yswAdminJobUpdate);
// 后台-删除职位（管理员）：:id 不存在返回 404
yswRouter.delete('/admin/jobs/:id', yswRequireAdmin, yswAdminJobDelete);
// 后台-公司列表（管理员）：支持 keyword 分页，附职位总数
yswRouter.get('/admin/companies', yswRequireAdmin, yswAdminCompanyList);
// 后台-新增公司（管理员）：名称缺失返回 4009
yswRouter.post('/admin/companies', yswRequireAdmin, yswAdminCompanyCreate);
// 后台-更新公司（管理员）：:id 不存在返回 404，名称缺失返回 4009
yswRouter.put('/admin/companies/:id', yswRequireAdmin, yswAdminCompanyUpdate);
// 后台-删除公司（管理员）：:id 不存在返回 404
yswRouter.delete('/admin/companies/:id', yswRequireAdmin, yswAdminCompanyDelete);
// 后台-用户列表（管理员）：支持 keyword 分页
yswRouter.get('/admin/users', yswRequireAdmin, yswAdminUserList);
// 后台-新增用户（管理员）：校验手机号/密码/昵称，失败返回 4001~4004
yswRouter.post('/admin/users', yswRequireAdmin, yswAdminUserCreate);
// 后台-更新用户（管理员）：:id 不存在返回 404，可改角色与密码
yswRouter.put('/admin/users/:id', yswRequireAdmin, yswAdminUserUpdate);
// 后台-删除用户（管理员）：:id 不存在返回 404，删自己返回 4010
yswRouter.delete('/admin/users/:id', yswRequireAdmin, yswAdminUserDelete);
// 后台-简历列表（管理员）：支持 keyword 分页
yswRouter.get('/admin/resumes', yswRequireAdmin, yswAdminResumeList);
// 后台-简历详情（管理员）：query.id 不存在返回 404
yswRouter.get('/admin/resumes/detail', yswRequireAdmin, yswAdminResumeDetail);
// 后台-修改简历状态（管理员）：状态非法返回 4015，:id 不存在返回 404
yswRouter.put('/admin/resumes/:id/status', yswRequireAdmin, yswAdminResumeStatus);
// 后台-删除简历（管理员）：:id 不存在返回 404
yswRouter.delete('/admin/resumes/:id', yswRequireAdmin, yswAdminResumeDelete);

export default yswRouter;
