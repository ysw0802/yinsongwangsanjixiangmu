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
yswRouter.post('/auth/register', yswRegister);
yswRouter.post('/auth/login', yswLogin);
yswRouter.post('/auth/logout', yswLogout);
yswRouter.get('/user/profile', yswGetProfile);
yswRouter.put('/user/profile', yswUpdateProfile);

/* ---------- 前台公开 ---------- */
yswRouter.get('/jobs/list', yswListJobs);
yswRouter.get('/jobs/search', yswSearchJobs);
yswRouter.get('/jobs/detail', yswJobDetail);
yswRouter.get('/companies/list', yswCompanyList);
yswRouter.get('/companies/detail', yswCompanyDetail);
yswRouter.get('/chats/list', yswChatList);
yswRouter.get('/chats/detail', yswChatDetail);
yswRouter.post('/ai/chat', yswAiChat);

/* ---------- 简历（需登录） ---------- */
yswRouter.get('/resume/detail', yswRequireLogin, yswGetResume);
yswRouter.put('/resume/save', yswRequireLogin, yswSaveResume);

/* ---------- 后台管理（管理员鉴权） ---------- */
yswRouter.get('/admin/stats/overview', yswRequireAdmin, yswAdminStats);
yswRouter.get('/admin/jobs', yswRequireAdmin, yswAdminJobList);
yswRouter.post('/admin/jobs', yswRequireAdmin, yswAdminJobCreate);
yswRouter.put('/admin/jobs/:id', yswRequireAdmin, yswAdminJobUpdate);
yswRouter.delete('/admin/jobs/:id', yswRequireAdmin, yswAdminJobDelete);
yswRouter.get('/admin/companies', yswRequireAdmin, yswAdminCompanyList);
yswRouter.post('/admin/companies', yswRequireAdmin, yswAdminCompanyCreate);
yswRouter.put('/admin/companies/:id', yswRequireAdmin, yswAdminCompanyUpdate);
yswRouter.delete('/admin/companies/:id', yswRequireAdmin, yswAdminCompanyDelete);
yswRouter.get('/admin/users', yswRequireAdmin, yswAdminUserList);
yswRouter.post('/admin/users', yswRequireAdmin, yswAdminUserCreate);
yswRouter.put('/admin/users/:id', yswRequireAdmin, yswAdminUserUpdate);
yswRouter.delete('/admin/users/:id', yswRequireAdmin, yswAdminUserDelete);
yswRouter.get('/admin/resumes', yswRequireAdmin, yswAdminResumeList);
yswRouter.get('/admin/resumes/detail', yswRequireAdmin, yswAdminResumeDetail);
yswRouter.put('/admin/resumes/:id/status', yswRequireAdmin, yswAdminResumeStatus);
yswRouter.delete('/admin/resumes/:id', yswRequireAdmin, yswAdminResumeDelete);

export default yswRouter;
