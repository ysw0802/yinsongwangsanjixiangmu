/* ============================================================
   认证与用户资料控制器
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import {
  yswFindUserByPhone, yswFindUserById, yswCreateUser, yswUpdateUserProfile,
  yswInsertToken, yswDeleteToken
} from '../models/user.model.mjs';
import { yswHashPassword, yswVerifyPassword, yswCreateTokenValue } from '../config/security.mjs';
import { yswOk, yswFail, yswMapUser, yswGetSession } from './common.mjs';

const YSW_TOKEN_TTL = 7 * 24 * 60 * 60 * 1000;

async function yswIssueToken(user) {
  const token = yswCreateTokenValue();
  await yswInsertToken(token, user.id, user.role, Date.now() + YSW_TOKEN_TTL);
  return token;
}

// 注册：body.phone/password/nickname；手机号格式 4001、密码长度 4002、昵称 4003、重复注册 4004；成功返回 token + user
export async function yswRegister(req, res) {
  const phone = String(req.body.phone || '').trim();
  const password = String(req.body.password || '');
  const nickname = String(req.body.nickname || '').trim();
  if (!/^1[3-9]\d{9}$/.test(phone)) return yswFail(res, 4001, '手机号格式不正确');
  if (!/^.{6,20}$/.test(password)) return yswFail(res, 4002, '密码长度需为 6-20 位');
  if (!nickname || nickname.length > 12) return yswFail(res, 4003, '昵称需为 1-12 个字符');
  if (await yswFindUserByPhone(phone)) return yswFail(res, 4004, '该手机号已注册');

  const id = await yswCreateUser({
    phone, password: yswHashPassword(password), nickname,
    role: 'user', createdAt: new Date().toISOString()
  });
  const user = await yswFindUserById(id);
  return yswOk(res, { token: await yswIssueToken(user), user: yswMapUser(user) }, '注册成功');
}

// 登录：body.phone/password 校验并签发 7 天 token；账号或密码错误 4005，expectRole=admin 但非管理员 4014（403）
export async function yswLogin(req, res) {
  const phone = String(req.body.phone || '').trim();
  const password = String(req.body.password || '');
  const user = await yswFindUserByPhone(phone);
  if (!user || !yswVerifyPassword(password, user.password)) {
    return yswFail(res, 4005, '手机号或密码错误', 400);
  }
  /* 管理员入口：普通账号禁止以管理员身份登录 */
  if (req.body.expectRole === 'admin' && user.role !== 'admin') {
    return yswFail(res, 4014, '该账号无管理员权限，请使用用户登录入口', 403);
  }
  return yswOk(res, { token: await yswIssueToken(user), user: yswMapUser(user) }, '登录成功');
}

// 退出登录：读取 Authorization: Bearer xxx 并删除该 token 记录，始终返回成功
export async function yswLogout(req, res) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) await yswDeleteToken(header.slice(7));
  return yswOk(res, null, '已退出登录');
}

// 当前登录用户资料：依赖请求头 token，未登录或过期返回 401；成功返回脱敏 user
export async function yswGetProfile(req, res) {
  const user = await yswGetSession(req);
  if (!user) return yswFail(res, 401, '未登录', 401);
  return yswOk(res, yswMapUser(user));
}

// 更新资料：body.nickname/city/job/salary 未传则保留原值；未登录 401、昵称为空 4006；成功返回最新 user
export async function yswUpdateProfile(req, res) {
  const user = await yswGetSession(req);
  if (!user) return yswFail(res, 401, '未登录', 401);
  const nickname = String(req.body.nickname ?? user.nickname).trim().slice(0, 12);
  const city = String(req.body.city ?? user.city ?? '').trim();
  const job = String(req.body.job ?? user.job ?? '').trim();
  const salary = String(req.body.salary ?? user.salary ?? '').trim();
  if (!nickname) return yswFail(res, 4006, '昵称不能为空');
  await yswUpdateUserProfile(user.id, { nickname, city, job, salary });
  const fresh = await yswFindUserById(user.id);
  return yswOk(res, yswMapUser(fresh), '资料已更新');
}
