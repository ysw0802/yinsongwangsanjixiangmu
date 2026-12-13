/* ============================================================
   AI 求职助手：Canvas 粒子动画、LLM 接口调用、消息渲染、
   输入校验与本地历史记录
   项目：高级网页设计I 三级项目 · 求职直聘
   姓名：尹松旺 | 学号：24001010802
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   ============================================================ */

let yswAiBusy = false;
const YSW_AI_HISTORY_KEY = 'ysw_ai_history';

/* ---------- 1. Canvas 粒子背景动画（requestAnimationFrame） ---------- */
function yswInitAiCanvas() {
  const canvas = document.getElementById('ysw_ai_canvas');
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const dots = Array.from({ length: 28 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 1.8 + 0.6,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35
  }));

  function draw() {
    ctx.clearRect(0, 0, w, h);
    dots.forEach((d) => {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.fill();
    });
    // 邻近点连线
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dx = dots[i].x - dots[j].x;
        const dy = dots[i].y - dots[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 58) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255,255,255,${0.28 * (1 - dist / 58)})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
}

/* ---------- 2. 消息渲染与历史记录 ---------- */
function yswAiBubble(role, text) {
  const body = document.getElementById('ysw_ai_body');
  const div = document.createElement('div');
  div.className = `ysw-ai-msg ysw-ai-msg--${role === 'me' ? 'me' : 'ai'}`;
  div.innerHTML = role === 'me'
    ? `<div class="ysw-ai-msg__bubble">${yswEsc(text)}</div>`
    : `<span class="ysw-ai-msg__avatar">AI</span><div class="ysw-ai-msg__bubble">${yswEsc(text).replace(/\n/g, '<br>')}</div>`;
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
}

function yswAiTyping(on) {
  const body = document.getElementById('ysw_ai_body');
  const old = document.getElementById('ysw_ai_typing');
  if (!on) { if (old) old.remove(); return; }
  if (old) return;
  const div = document.createElement('div');
  div.className = 'ysw-ai-msg ysw-ai-msg--ai';
  div.id = 'ysw_ai_typing';
  div.innerHTML = `<span class="ysw-ai-msg__avatar">AI</span>
    <div class="ysw-ai-msg__bubble ysw-ai-typing"><i></i><i></i><i></i></div>`;
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
}

function yswAiSaveHistory(question, answer) {
  const list = yswStore(YSW_AI_HISTORY_KEY) || [];
  list.push({ q: question, a: answer, time: new Date().toISOString() });
  yswStore(YSW_AI_HISTORY_KEY, list.slice(-20));
}

/* ---------- 3. 发送问题并调用后端 AI 接口 ---------- */
async function yswAiAsk(question) {
  const text = String(question || '').trim();
  if (!text) return yswToast('请输入问题内容');
  if (yswAiBusy) return;
  if (text.length > 300) return yswToast('问题不能超过 300 字');

  yswAiBusy = true;
  document.getElementById('ysw_ai_input').value = '';
  yswAiBubble('me', text);
  yswAiTyping(true);

  try {
    const data = await yswApiRequest('/ai/chat', {
      method: 'POST',
      body: { message: text, scene: 'chat' },
      redirectOn401: false
    });
    yswAiTyping(false);
    yswAiBubble('ai', data.reply);
    document.getElementById('ysw_ai_mode').textContent = data.mode === 'live' ? '在线' : '演示';
    yswAiSaveHistory(text, data.reply);
  } catch (err) {
    yswAiTyping(false);
    yswAiBubble('ai', `抱歉，AI 服务暂时不可用：${err.message || '请稍后再试'}。你可以先运行 npm start 启动后端服务。`);
  } finally {
    yswAiBusy = false;
  }
}

/* ---------- 4. 初始化 ---------- */
document.addEventListener('DOMContentLoaded', () => {
  yswInitAiCanvas();
  document.getElementById('ysw_ai_send').addEventListener('click', () => {
    yswAiAsk(document.getElementById('ysw_ai_input').value);
  });
  document.getElementById('ysw_ai_input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') yswAiAsk(e.target.value);
  });
  document.getElementById('ysw_ai_chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-q]');
    if (btn) yswAiAsk(btn.dataset.q);
  });
});
