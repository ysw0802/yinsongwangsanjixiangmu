/* ============================================================
   简历编辑页逻辑：读取 / 校验 / 保存 / 预览
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */

const YSW_RESUME_FIELDS = ['name', 'job', 'phone', 'email', 'education', 'experience', 'skills', 'summary'];

function yswResumeEl(id) {
  return document.getElementById('ysw_r_' + id);
}

function yswResumeForm() {
  return {
    name: yswResumeEl('name').value.trim(),
    job: yswResumeEl('job').value.trim(),
    phone: yswResumeEl('phone').value.trim(),
    email: yswResumeEl('email').value.trim(),
    education: yswResumeEl('edu').value.trim(),
    experience: yswResumeEl('exp').value.trim(),
    skills: yswResumeEl('skills').value.trim(),
    summary: yswResumeEl('summary').value.trim()
  };
}

/* ---------- 1. 技能标签实时预览 ---------- */
function yswRenderSkillTags() {
  const box = document.getElementById('ysw_r_skill_tags');
  const list = yswResumeEl('skills').value.split(/[,，、]/).map(s => s.trim()).filter(Boolean);
  box.innerHTML = list.map(s => `<span class="ysw-tag">${yswEsc(s)}</span>`).join('');
}

/* ---------- 2. 回填表单 ---------- */
function yswFillResume(data) {
  const user = yswGetUser() || {};
  const src = data || {
    name: user.nickname || '',
    job: user.job || '',
    phone: user.phone || '',
    email: '',
    education: '',
    experience: '',
    skills: '',
    summary: ''
  };
  yswResumeEl('name').value = src.name || '';
  yswResumeEl('job').value = src.job || '';
  yswResumeEl('phone').value = src.phone || '';
  yswResumeEl('email').value = src.email || '';
  yswResumeEl('edu').value = src.education || '';
  yswResumeEl('exp').value = src.experience || '';
  yswResumeEl('skills').value = src.skills || '';
  yswResumeEl('summary').value = src.summary || '';
  yswRenderSkillTags();
  document.getElementById('ysw_resume_status').textContent = data
    ? '已保存 · ' + (data.updatedAt || '').slice(0, 10)
    : '未保存';
}

/* ---------- 3. 加载已有简历 ---------- */
async function yswLoadResume() {
  if (!yswIsLoggedIn()) {
    yswToast('请先登录后编辑简历');
    location.href = 'login.html?redirect=' + encodeURIComponent('resume.html');
    return;
  }
  try {
    const data = await yswApiRequest('/resume/detail');
    console.log('[简历] 读取成功', data);
    yswFillResume(data);
  } catch (e) {
    console.error('[简历] 读取失败', e);
    yswFillResume(null);
  }
}

/* ---------- 4. 校验与保存 ---------- */
function yswValidateResume(form) {
  if (!form.name) return '请填写姓名';
  if (form.name.length > 20) return '姓名不能超过 20 个字符';
  if (!form.job) return '请填写求职意向';
  if (form.phone && !/^1[3-9]\d{9}$/.test(form.phone)) return '手机号格式不正确';
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return '邮箱格式不正确';
  return '';
}

async function yswSaveResume() {
  const form = yswResumeForm();
  const err = yswValidateResume(form);
  if (err) return yswToast(err);

  const btn = document.getElementById('ysw_save_btn');
  btn.disabled = true;
  btn.textContent = '保存中...';
  try {
    const result = await yswApiRequest('/resume/save', { method: 'PUT', body: form });
    console.log('[简历] 保存成功', result);
    document.getElementById('ysw_resume_status').textContent = '已保存 · ' + new Date().toISOString().slice(0, 10);
    yswToast('简历已保存');
  } catch (e) {
    console.error('[简历] 保存失败', e);
    yswToast(e.message || '保存失败，请稍后再试');
  } finally {
    btn.disabled = false;
    btn.textContent = '保存简历';
  }
}

/* ---------- 5. 预览：写入草稿后跳转独立预览页 ---------- */
function yswPreviewResume() {
  const f = yswResumeForm();
  if (!f.name || !f.job) return yswToast('请先填写姓名和求职意向');
  try { sessionStorage.setItem('ysw_resume_draft', JSON.stringify(f)); } catch (e) { /* 隐私模式降级 */ }
  location.href = 'resume-detail.html';
}

/* ---------- 6. 初始化 ---------- */
document.getElementById('ysw_r_skills').addEventListener('input', yswRenderSkillTags);
document.getElementById('ysw_save_btn').addEventListener('click', yswSaveResume);
document.getElementById('ysw_preview_btn').addEventListener('click', yswPreviewResume);
yswLoadResume();
