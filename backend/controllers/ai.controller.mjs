/* ============================================================
   AI 代理控制器（密钥仅保存在服务端环境变量）
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */
import { yswOk, yswFail } from './common.mjs';

function yswDemoAiReply(message) {
  const text = String(message || '');
  if (/简历|优化|诊断/.test(text)) {
    return '【演示模式】简历诊断建议：\n1. 用「动词 + 对象 + 量化结果」写项目经历，例如“主导首页改版，首屏耗时降低 38%”。\n2. 技术栈只保留与目标岗位强相关的 6–8 项。\n3. 增加一段 3 行以内的个人优势摘要，突出可迁移能力。\n4. 教育经历放在最后，实习/项目放在最前。\n配置大模型密钥后，此处将返回真实 AI 诊断结果。';
  }
  if (/面试|问题|准备/.test(text)) {
    return '【演示模式】面试准备建议：\n1. 准备 2 个 STAR 结构项目案例，覆盖“难点—方案—结果”。\n2. 复习前端高频题：事件循环、闭包、盒模型、HTTP 缓存、Flex/Grid。\n3. 针对岗位 JD 准备 3 个反问，体现你对业务的思考。\n配置大模型密钥后，此处将返回真实 AI 回答。';
  }
  if (/薪资|offer|谈薪/.test(text)) {
    return '【演示模式】谈薪建议：先确认岗位薪资区间与结构（基本工资 / 绩效 / 年终），用市场区间和可量化产出作为依据，给出期望区间而不是单点数字，并保留 10% 谈判空间。配置大模型密钥后，此处将返回真实 AI 回答。';
  }
  return '【演示模式】我是 AI 求职助手，可以帮你做简历诊断、岗位匹配分析、面试问题准备和谈薪建议。当前未配置大模型密钥，正在返回本地演示内容。';
}

async function yswCallLlm(message, scene) {
  const key = process.env.LLM_API_KEY || process.env.DEEPSEEK_API_KEY || process.env.OPENAI_API_KEY || '';
  if (!key) return { mode: 'demo', reply: yswDemoAiReply(message), model: 'local-demo' };

  const base = (process.env.LLM_BASE || 'https://api.deepseek.com').replace(/\/$/, '');
  const model = process.env.LLM_MODEL || 'deepseek-chat';
  const system = scene === 'resume'
    ? '你是资深互联网HR与前端技术面试官，请用中文给出具体、可执行的简历优化建议，分点作答，控制在300字以内。'
    : '你是BOSS直聘的AI求职助手，请用中文、简洁、分点回答求职相关问题，控制在300字以内。';

  const resp = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: message }
      ],
      temperature: 0.7
    }),
    signal: AbortSignal.timeout(20000)
  });
  if (!resp.ok) throw new Error(`大模型接口返回 ${resp.status}`);
  const json = await resp.json();
  const reply = json.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error('大模型未返回内容');
  return { mode: 'live', reply, model };
}

// AI 对话：body.message 必填（为空 4007）、body.scene 选 resume/chat；调用失败时降级为本地演示回复
export async function yswAiChat(req, res) {
  const message = String(req.body.message || '').trim();
  if (!message) return yswFail(res, 4007, '请输入问题内容');
  try {
    const result = await yswCallLlm(message, req.body.scene || 'chat');
    return yswOk(res, result);
  } catch (err) {
    return yswOk(res, { mode: 'demo', reply: yswDemoAiReply(message), model: 'local-demo', error: err.message });
  }
}
