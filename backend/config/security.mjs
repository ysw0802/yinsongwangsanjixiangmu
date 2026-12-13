/* ============================================================
   密码安全工具：scrypt 加盐哈希 / 校验 / Token 生成
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/** 生成加盐密码哈希，格式：salt:hash（均为 hex） */
export function yswHashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

/** 校验密码 */
export function yswVerifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const target = Buffer.from(hash, 'hex');
  const real = scryptSync(password, salt, 64);
  return target.length === real.length && timingSafeEqual(target, real);
}

/** 生成随机登录令牌 */
export function yswCreateTokenValue() {
  return randomBytes(24).toString('hex');
}
