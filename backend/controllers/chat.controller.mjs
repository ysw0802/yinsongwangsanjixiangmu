/* ============================================================
   会话控制器（前台）
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { yswListChats, yswFindChatById } from '../models/chat.model.mjs';
import { yswOk, yswFail, yswMapChat } from './common.mjs';

export async function yswChatList(req, res) {
  const rows = await yswListChats();
  return yswOk(res, { total: rows.length, list: rows.map(yswMapChat) });
}

export async function yswChatDetail(req, res) {
  const id = Number(req.query.id || 0);
  const row = await yswFindChatById(id);
  if (!row) return yswFail(res, 404, '会话不存在', 404);
  return yswOk(res, yswMapChat(row));
}
