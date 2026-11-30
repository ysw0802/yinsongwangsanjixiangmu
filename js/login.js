/* ============================================================
   登录页逻辑：Canvas 图形验证码、表单校验、真实登录接口、
   token 登录态保持、登录后回跳
   项目：高级网页设计I 三级项目 · 求职直聘
   作者：24001010802 尹松旺
   时间：2026-11-30
   ============================================================ */

let yswAgreeFlag = false;
let yswCaptchaCode = '';

/* ---------- 1. Canvas 图形验证码（本地绘制，无网络图片） ---------- */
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

  // 干扰线
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = `rgba(${Math.random() * 120 + 60},${Math.random() * 120 + 80},${Math.random() * 120 + 120},0.45)`;
    ctx.beginPath();
    ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
    ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
    ctx.stroke();
  }
  // 字符
  yswCaptchaCode.split('').forEach((ch, i) => {
    ctx.save();
    ctx.translate(14 + i * 21, 24);
    ctx.rotate((Math.random() - 0.5) * 0.45);
    ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = `hsl(${Math.floor(Math.random() * 200)}, 70%, 38%)`;
    ctx.fillText(ch, -8, 0);
    ctx.restore();
  });
  // 干扰点
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = `rgba(0,169,224,${Math.random() * 0.5 + 0.15})`;
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1.6, 1.6);
  }
}

/* ---------- 2. 表单错误提示 ---------- */
function yswShowError(msg) {
  document.getElementById('ysw_form_error').textContent = msg;
}

/* ---------- 3. 协议勾选 ---------- */
function yswInitAgreement() {
  document.getElementById('ysw_agree_check').addEventListener('click', function (e) {
    e.preventDefault();
    yswAgreeFlag = !yswAgreeFlag;
    this.classList.toggle('ysw-agreement__check--on', yswAgreeFlag);
  });
}

/** 登录成功后的统一跳转 */
function yswAfterLogin() {
  const redirect = yswQuery('redirect');
  location.href = redirect ? decodeURIComponent(redirect) : 'my.html';
}

/* ---------- 4. 登录校验与请求 ---------- */
async function yswDoLogin() {
  const phone = document.getElementById('ysw_phone_input').value.trim();
  const password = document.getElementById('ysw_password_input').value;
  const captcha = document.getElementById('ysw_captcha_input').value.trim();

  if (!/^1[3-9]\d{9}$/.test(phone)) return yswShowError('请输入正确的11位手机号');
  if (!/^.{6,20}$/.test(password)) return yswShowError('密码长度需为 6-20 位');
  if (!captcha) return yswShowError('请输入图形验证码');
  if (captcha.toUpperCase() !== yswCaptchaCode) {
    yswDrawCaptcha();
    document.getElementById('ysw_captcha_input').value = '';
    return yswShowError('验证码错误，请重新输入');
  }
  if (!yswAgreeFlag) return yswShowError('请先阅读并勾选用户协议');

  yswShowError('');
  const btn = document.getElementById('ysw_login_btn');
  btn.disabled = true;
  btn.textContent = '登录中...';

  try {
    const data = await yswApiRequest('/auth/login', {
      method: 'POST',
      body: { phone, password },
      redirectOn401: false
    });
    yswSetAuth(data.token, data.user);
    yswToast(`欢迎回来，${data.user.nickname}`);
    setTimeout(yswAfterLogin, 500);
  } catch (err) {
    if (err.code) {
      yswShowError(err.message);
      yswDrawCaptcha();
      document.getElementById('ysw_captcha_input').value = '';
    } else {
      // 后端未启动时的离线演示登录
      const demo = (phone === '13812340000' && password === '123456')
        || (phone === '13800000000' && password === 'admin123');
      if (demo) {
        const user = phone === '13800000000'
          ? { id: 1, phone, nickname: '平台管理员', role: 'admin', city: '大连', job: '运营管理', salary: '' }
          : { id: 2, phone, nickname: '杨同学', role: 'user', city: '大连', job: '前端开发工程师', salary: '10-15K' };
        yswSetAuth('offline-demo-token', user);
        yswToast('离线演示登录成功');
        setTimeout(yswAfterLogin, 500);
      } else {
        yswShowError('无法连接后端服务，请先运行 npm start');
      }
    }
  } finally {
    btn.disabled = false;
    btn.textContent = '登录';
  }
}

/* ---------- 5. 页面初始化 ---------- */
document.addEventListener('DOMContentLoaded', () => {
  yswDrawCaptcha();
  document.getElementById('ysw_captcha_canvas').addEventListener('click', yswDrawCaptcha);
  document.getElementById('ysw_login_btn').addEventListener('click', yswDoLogin);
  yswInitAgreement();

  document.addEventListener('keydown', e => { if (e.key === 'Enter') yswDoLogin(); });

  // 已登录用户免登
  if (yswIsLoggedIn()) yswAfterLogin();
});
