/* ============================================================
   简历预览页逻辑：优先读编辑页草稿，其次读接口，支持打印
   姓名：尹松旺 | 学号：24001010802 | 时间：2026-12-10 |
   大模型：DeepSeek-V4.1-Flash
   ============================================================ */

const YSW_DRAFT_KEY = 'ysw_resume_draft';

function yswReadDraft() {
  try { return JSON.parse(sessionStorage.getItem(YSW_DRAFT_KEY) || 'null'); } catch { return null; }
}

function yswBlock(title, text) {
  if (!text) return '';
  return `
    <section class="ysw-resume-block">
      <h3 class="ysw-resume-block__title">${yswEsc(title)}</h3>
      <div class="ysw-resume-block__body">${yswEsc(text)}</div>
    </section>`;
}

function yswRenderResume(data) {
  const view = document.getElementById('ysw_resume_view');
  if (!data || !data.name) {
    view.innerHTML = `
      <div class="ysw-empty" style="padding:60px 20px">
        <svg class="ysw-icon"><use href="#i-book"></use></svg>
        <div style="margin-top:10px">你还没有创建简历</div>
        <div style="margin-top:6px;font-size:12px;color:var(--ysw-text-light)">完善简历后可在这里预览效果</div>
      </div>`;
    return;
  }

  const skills = String(data.skills || '').split(/[,，、]/).map(s => s.trim()).filter(Boolean);
  const initial = String(data.name).slice(0, 1);

  view.innerHTML = `
    <article class="ysw-resume-card" id="ysw_resume_card">
      <header class="ysw-resume-card__head">
        <div class="ysw-resume-card__avatar">${yswEsc(initial)}</div>
        <div class="ysw-resume-card__meta">
          <h2 class="ysw-resume-card__name">${yswEsc(data.name)}</h2>
          <div class="ysw-resume-card__job">${yswEsc(data.job || '')}</div>
          <div class="ysw-resume-card__contact">
            ${data.phone ? `<span>${yswEsc(data.phone)}</span>` : ''}
            ${data.email ? `<span>${yswEsc(data.email)}</span>` : ''}
          </div>
        </div>
      </header>

      ${skills.length ? `
      <div class="ysw-resume-card__tags">
        ${skills.map(s => `<span class="ysw-tag">${yswEsc(s)}</span>`).join('')}
      </div>` : ''}

      ${yswBlock('教育经历', data.education)}
      ${yswBlock('工作与项目经历', data.experience)}
      ${yswBlock('自我评价', data.summary)}

      <footer class="ysw-resume-card__foot">
        更新时间：${yswEsc((data.updatedAt || '').slice(0, 10) || '——')}
      </footer>
    </article>`;
}

async function yswLoadPreview() {
  const actions = document.getElementById('ysw_preview_actions');
  const draft = yswReadDraft();

  if (draft && draft.name) {
    console.log('[简历预览] 使用编辑页草稿', draft);
    yswRenderResume(draft);
    actions.style.display = 'flex';
    return;
  }

  if (!yswIsLoggedIn()) {
    yswToast('请先登录后查看简历');
    location.href = 'login.html?redirect=' + encodeURIComponent('resume-detail.html');
    return;
  }

  try {
    const data = await yswApiRequest('/resume/detail');
    console.log('[简历预览] 接口数据', data);
    if (data) sessionStorage.removeItem(YSW_DRAFT_KEY);
    yswRenderResume(data);
  } catch (e) {
    console.error('[简历预览] 加载失败', e);
    yswRenderResume(null);
  }
  actions.style.display = 'flex';
}

document.getElementById('ysw_edit_btn').addEventListener('click', () => {
  sessionStorage.removeItem(YSW_DRAFT_KEY);
  location.href = 'resume.html';
});

document.getElementById('ysw_print_btn').addEventListener('click', () => {
  window.print();
});

yswLoadPreview();
