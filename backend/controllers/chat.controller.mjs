/* ============================================================
   会话控制器（前台）
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { yswListChats, yswFindChatById } from '../models/chat.model.mjs';
import { yswOk, yswFail, yswMapChat } from './common.mjs';

// 会话列表：无入参，返回全部会话（total + list，含最后一条消息与消息数组）
export async function yswChatList(req, res) {
  const rows = await yswListChats();
  return yswOk(res, { total: rows.length, list: rows.map(yswMapChat) });
}

// 会话详情：query.id 查单条会话；查不到返回 404
export async function yswChatDetail(req, res) {
  const id = Number(req.query.id || 0);
  const row = await yswFindChatById(id);
  if (!row) return yswFail(res, 404, '会话不存在', 404);
  return yswOk(res, yswMapChat(row));
}
