/* ============================================================
   注册页逻辑：用户名/手机号/密码/确认密码校验、Canvas 验证码、
   调用注册接口并自动登录
   项目：高级网页设计I 三级项目 · 求职直聘
   姓名：尹松旺 | 学号：24001010802
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   ============================================================ */

let yswAgreeFlag = false;
let yswCaptchaCode = '';

/* ---------- 1. Canvas 图形验证码 ---------- */
function yswDrawCaptcha() {
  const canvas = document.getElementById('ysw_captcha_canvas');
  const ctx = canvas.getContext('2d');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  yswCaptchaCode = Array.from({ length: 4 }, () =>
    chars[Math.floor(Math.random() * chars.length)]).join('');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#eef8fc');
  grad.addColorStop(1, '#e6f4fb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = `rgba(${Math.random() * 120 + 60},${Math.random() * 120 + 80},${Math.random() * 120 + 120},0.45)`;
    ctx.beginPath();
    ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
    ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
    ctx.stroke();
  }
  yswCaptchaCode.split('').forEach((ch, i) => {
    ctx.save();
    ctx.translate(14 + i * 21, 24);
    ctx.rotate((Math.random() - 0.5) * 0.45);
    ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = `hsl(${Math.floor(Math.random() * 200)}, 70%, 38%)`;
    ctx.fillText(ch, -8, 0);
    ctx.restore();
  });
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = `rgba(0,169,224,${Math.random() * 0.5 + 0.15})`;
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1.6, 1.6);
  }
}

function yswShowError(msg) {
  document.getElementById('ysw_form_error').textContent = msg;
}

function yswInitAgreement() {
  document.getElementById('ysw_agree_check').addEventListener('click', function (e) {
    e.preventDefault();
    yswAgreeFlag = !yswAgreeFlag;
    this.classList.toggle('ysw-agreement__check--on', yswAgreeFlag);
  });
}

/* ---------- 2. 提交注册 ---------- */
async function yswDoRegister() {
  const nickname = document.getElementById('ysw_nickname_input').value.trim();
  const phone = document.getElementById('ysw_phone_input').value.trim();
  const password = document.getElementById('ysw_password_input').value;
  const confirm = document.getElementById('ysw_confirm_input').value;
  const captcha = document.getElementById('ysw_captcha_input').value.trim();

  if (!nickname) return yswShowError('请输入昵称');
  if (nickname.length > 12) return yswShowError('昵称不能超过12个字符');
  if (!/^1[3-9]\d{9}$/.test(phone)) return yswShowError('请输入正确的11位手机号');
  if (!/^.{6,20}$/.test(password)) return yswShowError('密码长度需为 6-20 位');
  if (password !== confirm) return yswShowError('两次输入的密码不一致');
  if (!captcha || captcha.toUpperCase() !== yswCaptchaCode) {
    yswDrawCaptcha();
    document.getElementById('ysw_captcha_input').value = '';
    return yswShowError('图形验证码错误');
  }
  if (!yswAgreeFlag) return yswShowError('请先阅读并勾选用户协议');

  yswShowError('');
  const btn = document.getElementById('ysw_register_btn');
  btn.disabled = true;
  btn.textContent = '注册中...';

  try {
    const data = await yswApiRequest('/auth/register', {
      method: 'POST',
      body: { nickname, phone, password },
      redirectOn401: false
    });
    yswSetAuth(data.token, data.user);
    yswToast('注册成功，已自动登录');
    setTimeout(() => { location.href = 'my.html'; }, 600);
  } catch (err) {
    yswShowError(err.code ? err.message : '无法连接后端服务，请先运行 npm start');
    yswDrawCaptcha();
    document.getElementById('ysw_captcha_input').value = '';
  } finally {
    btn.disabled = false;
    btn.textContent = '注册并登录';
  }
}

/* ---------- 3. 初始化 ---------- */
document.addEventListener('DOMContentLoaded', () => {
  yswDrawCaptcha();
  document.getElementById('ysw_captcha_canvas').addEventListener('click', yswDrawCaptcha);
  document.getElementById('ysw_register_btn').addEventListener('click', yswDoRegister);
  yswInitAgreement();
  document.addEventListener('keydown', e => { if (e.key === 'Enter') yswDoRegister(); });
});
