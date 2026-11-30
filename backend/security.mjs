/* ============================================================
   密码安全工具：scrypt 加盐哈希 / 校验
   项目：高级网页设计I 三级项目 · BOSS直聘移动端
   作者：24001010802 尹松旺
   时间：2026-11-30
   ============================================================ */
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/**
 * 生成加盐密码哈希，格式：salt:hash（均为 hex）
 * @param {string} password 明文密码
 * @returns {string} 数据库存储值
 */
export function yswHashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

/**
 * 校验密码
 * @param {string} password 明文密码
 * @param {string} stored 数据库中的 salt:hash
 * @returns {boolean}
 */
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
